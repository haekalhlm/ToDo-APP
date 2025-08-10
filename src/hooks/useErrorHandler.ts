'use client';

import { useCallback } from 'react';
import { useToastContext } from '@/components/ToastProvider';
import { ApiError } from '@/lib/api';

interface ErrorHandlerOptions {
  showToast?: boolean;
  logError?: boolean;
  fallbackMessage?: string;
  onError?: (error: Error) => void;
}

interface RetryOptions {
  maxRetries?: number;
  baseDelay?: number;
  exponentialBackoff?: boolean;
}

export function useErrorHandler() {
  const { addToast } = useToastContext();

  const handleError = useCallback((
    error: unknown,
    options: ErrorHandlerOptions = {}
  ) => {
    const {
      showToast = true,
      logError = true,
      fallbackMessage = 'An unexpected error occurred',
      onError
    } = options;

    let errorMessage = fallbackMessage;
    let errorTitle = 'Error';

    // Parse different error types
    if (error instanceof ApiError) {
      errorMessage = error.message;
      
      // Customize error titles based on status codes
      if (error.status === 400) {
        errorTitle = 'Invalid Request';
      } else if (error.status === 401) {
        errorTitle = 'Unauthorized';
      } else if (error.status === 403) {
        errorTitle = 'Forbidden';
      } else if (error.status === 404) {
        errorTitle = 'Not Found';
      } else if (error.status === 429) {
        errorTitle = 'Too Many Requests';
        errorMessage = 'Please wait a moment before trying again.';
      } else if (error.status && error.status >= 500) {
        errorTitle = 'Server Error';
        errorMessage = 'The server is experiencing issues. Please try again later.';
      } else if (error.message.includes('Network') || error.message.includes('fetch')) {
        errorTitle = 'Connection Error';
        errorMessage = 'Please check your internet connection and try again.';
      }
    } else if (error instanceof Error) {
      errorMessage = error.message;
      
      // Handle specific error types
      if (error.message.includes('fetch')) {
        errorTitle = 'Network Error';
        errorMessage = 'Unable to connect to the server. Please check your connection.';
      } else if (error.message.includes('timeout')) {
        errorTitle = 'Request Timeout';
        errorMessage = 'The request took too long. Please try again.';
      }
    } else if (typeof error === 'string') {
      errorMessage = error;
    }

    // Log error for debugging
    if (logError) {
      console.error('Error handled:', {
        error,
        message: errorMessage,
        title: errorTitle,
        timestamp: new Date().toISOString(),
      });
    }

    // Show toast notification
    if (showToast) {
      addToast({
        type: 'error',
        title: errorTitle,
        message: errorMessage,
      });
    }

    // Call custom error handler
    if (onError && error instanceof Error) {
      onError(error);
    }

    return {
      message: errorMessage,
      title: errorTitle,
    };
  }, [addToast]);

  const withErrorHandling = useCallback(<T extends any[], R>(
    fn: (...args: T) => Promise<R>,
    options: ErrorHandlerOptions = {}
  ) => {
    return async (...args: T): Promise<R | null> => {
      try {
        return await fn(...args);
      } catch (error) {
        handleError(error, options);
        return null;
      }
    };
  }, [handleError]);

  const retryWithBackoff = useCallback(async <T>(
    operation: () => Promise<T>,
    options: RetryOptions = {}
  ): Promise<T> => {
    const {
      maxRetries = 3,
      baseDelay = 1000,
      exponentialBackoff = true
    } = options;

    let lastError: Error;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        
        // Don't retry on certain error types
        if (error instanceof ApiError) {
          // Don't retry client errors (4xx) except for 429 (rate limit)
          if (error.status && error.status >= 400 && error.status < 500 && error.status !== 429) {
            throw error;
          }
        }
        
        if (attempt === maxRetries) {
          break;
        }
        
        // Calculate delay with optional exponential backoff
        let delay = baseDelay;
        if (exponentialBackoff) {
          delay = baseDelay * Math.pow(2, attempt);
        }
        
        // Add jitter to prevent thundering herd
        delay += Math.random() * 1000;
        
        console.log(`Retry attempt ${attempt + 1}/${maxRetries + 1} after ${delay}ms`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    throw lastError!;
  }, []);

  const isRetryableError = useCallback((error: unknown): boolean => {
    if (error instanceof ApiError) {
      // Retry on server errors (5xx) and rate limiting (429)
      return (error.status && error.status >= 500) || error.status === 429;
    }
    
    if (error instanceof Error) {
      // Retry on network errors
      return error.message.includes('fetch') || 
             error.message.includes('Network') || 
             error.message.includes('timeout');
    }
    
    return false;
  }, []);

  const getErrorSeverity = useCallback((error: unknown): 'low' | 'medium' | 'high' | 'critical' => {
    if (error instanceof ApiError) {
      if (error.status === 401 || error.status === 403) {
        return 'high'; // Authentication/authorization issues
      }
      if (error.status && error.status >= 500) {
        return 'critical'; // Server errors
      }
      if (error.status === 400 || error.status === 404) {
        return 'medium'; // Client errors
      }
      if (error.status === 429) {
        return 'low'; // Rate limiting
      }
    }
    
    if (error instanceof Error && error.message.includes('Network')) {
      return 'medium'; // Network issues
    }
    
    return 'low';
  }, []);

  return {
    handleError,
    withErrorHandling,
    retryWithBackoff,
    isRetryableError,
    getErrorSeverity,
  };
}

export default useErrorHandler;