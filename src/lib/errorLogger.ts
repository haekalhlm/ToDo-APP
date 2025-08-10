import { ApiError } from './api';

export interface ErrorLog {
  id: string;
  timestamp: string;
  level: 'error' | 'warn' | 'info';
  message: string;
  stack?: string;
  context?: Record<string, any>;
  userAgent?: string;
  url?: string;
  userId?: string;
  sessionId?: string;
}

export interface ErrorContext {
  component?: string;
  action?: string;
  userId?: string;
  sessionId?: string;
  additionalData?: Record<string, any>;
}

class ErrorLogger {
  private logs: ErrorLog[] = [];
  private maxLogs = 100; // Keep last 100 logs in memory
  private sessionId: string;

  constructor() {
    this.sessionId = this.generateSessionId();
    
    // Listen for unhandled errors
    if (typeof window !== 'undefined') {
      window.addEventListener('error', this.handleGlobalError);
      window.addEventListener('unhandledrejection', this.handleUnhandledRejection);
    }
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateLogId(): string {
    return `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private handleGlobalError = (event: ErrorEvent) => {
    this.logError(event.error || new Error(event.message), {
      component: 'Global',
      action: 'unhandled_error',
      additionalData: {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
      },
    });
  };

  private handleUnhandledRejection = (event: PromiseRejectionEvent) => {
    this.logError(
      event.reason instanceof Error ? event.reason : new Error(String(event.reason)),
      {
        component: 'Global',
        action: 'unhandled_promise_rejection',
      }
    );
  };

  public logError(error: Error | string, context: ErrorContext = {}): void {
    const errorObj = typeof error === 'string' ? new Error(error) : error;
    
    const log: ErrorLog = {
      id: this.generateLogId(),
      timestamp: new Date().toISOString(),
      level: 'error',
      message: errorObj.message,
      stack: errorObj.stack,
      context: {
        component: context.component,
        action: context.action,
        ...context.additionalData,
      },
      userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : undefined,
      url: typeof window !== 'undefined' ? window.location.href : undefined,
      userId: context.userId,
      sessionId: this.sessionId,
    };

    // Add to memory logs
    this.logs.push(log);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // Console log in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Error logged:', log);
    }

    // Send to external logging service in production
    if (process.env.NODE_ENV === 'production') {
      this.sendToLoggingService(log);
    }
  }

  public logWarning(message: string, context: ErrorContext = {}): void {
    const log: ErrorLog = {
      id: this.generateLogId(),
      timestamp: new Date().toISOString(),
      level: 'warn',
      message,
      context: {
        component: context.component,
        action: context.action,
        ...context.additionalData,
      },
      userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : undefined,
      url: typeof window !== 'undefined' ? window.location.href : undefined,
      userId: context.userId,
      sessionId: this.sessionId,
    };

    this.logs.push(log);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    if (process.env.NODE_ENV === 'development') {
      console.warn('Warning logged:', log);
    }
  }

  public logInfo(message: string, context: ErrorContext = {}): void {
    const log: ErrorLog = {
      id: this.generateLogId(),
      timestamp: new Date().toISOString(),
      level: 'info',
      message,
      context: {
        component: context.component,
        action: context.action,
        ...context.additionalData,
      },
      userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : undefined,
      url: typeof window !== 'undefined' ? window.location.href : undefined,
      userId: context.userId,
      sessionId: this.sessionId,
    };

    this.logs.push(log);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    if (process.env.NODE_ENV === 'development') {
      console.info('Info logged:', log);
    }
  }

  public logApiError(error: ApiError, context: ErrorContext = {}): void {
    this.logError(error, {
      ...context,
      additionalData: {
        ...context.additionalData,
        status: error.status,
        apiError: true,
      },
    });
  }

  public getLogs(level?: 'error' | 'warn' | 'info'): ErrorLog[] {
    if (level) {
      return this.logs.filter(log => log.level === level);
    }
    return [...this.logs];
  }

  public getErrorStats(): {
    total: number;
    errors: number;
    warnings: number;
    info: number;
    lastError?: ErrorLog;
  } {
    const errors = this.logs.filter(log => log.level === 'error');
    const warnings = this.logs.filter(log => log.level === 'warn');
    const info = this.logs.filter(log => log.level === 'info');

    return {
      total: this.logs.length,
      errors: errors.length,
      warnings: warnings.length,
      info: info.length,
      lastError: errors[errors.length - 1],
    };
  }

  public clearLogs(): void {
    this.logs = [];
  }

  public exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  private async sendToLoggingService(log: ErrorLog): Promise<void> {
    try {
      // In a real application, you would send this to your logging service
      // For example: Sentry, LogRocket, DataDog, etc.
      
      // Example implementation:
      // await fetch('/api/logs', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(log),
      // });
      
      console.log('Log would be sent to external service:', log);
    } catch (error) {
      console.error('Failed to send log to external service:', error);
    }
  }

  public destroy(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('error', this.handleGlobalError);
      window.removeEventListener('unhandledrejection', this.handleUnhandledRejection);
    }
  }
}

// Create singleton instance
export const errorLogger = new ErrorLogger();

// Utility functions for common error logging patterns
export const logError = (error: Error | string, context?: ErrorContext) => {
  errorLogger.logError(error, context);
};

export const logWarning = (message: string, context?: ErrorContext) => {
  errorLogger.logWarning(message, context);
};

export const logInfo = (message: string, context?: ErrorContext) => {
  errorLogger.logInfo(message, context);
};

export const logApiError = (error: ApiError, context?: ErrorContext) => {
  errorLogger.logApiError(error, context);
};

export default errorLogger;