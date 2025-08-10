'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import Button from './ui/Button';
import { ApiError } from '@/lib/api';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onRetry?: () => void;
}

interface State {
  hasError: boolean;
  error?: Error;
  isRetrying: boolean;
}

class NetworkErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, isRetrying: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, isRetrying: false };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('NetworkErrorBoundary caught an error:', error, errorInfo);
    
    // Log network errors for monitoring
    if (error instanceof ApiError || error.message.includes('fetch')) {
      console.error('Network error details:', {
        message: error.message,
        status: error instanceof ApiError ? error.status : undefined,
        timestamp: new Date().toISOString(),
        errorInfo,
      });
    }
  }

  handleRetry = async () => {
    this.setState({ isRetrying: true });
    
    try {
      // Call parent retry function if provided
      if (this.props.onRetry) {
        await this.props.onRetry();
      }
      
      // Reset error state
      this.setState({ hasError: false, error: undefined, isRetrying: false });
    } catch (error) {
      console.error('Retry failed:', error);
      this.setState({ isRetrying: false });
    }
  };

  handleReset = () => {
    this.setState({ hasError: false, error: undefined, isRetrying: false });
  };

  isNetworkError = (error: Error): boolean => {
    return (
      error instanceof ApiError ||
      error.message.includes('fetch') ||
      error.message.includes('Network') ||
      error.message.includes('internet connection')
    );
  };

  getErrorMessage = (error: Error): string => {
    if (error instanceof ApiError) {
      if (error.status === 0 || error.message.includes('Network')) {
        return 'Unable to connect to the server. Please check your internet connection.';
      }
      if (error.status && error.status >= 500) {
        return 'Server is temporarily unavailable. Please try again later.';
      }
      return error.message;
    }
    
    if (error.message.includes('fetch')) {
      return 'Network connection failed. Please check your internet connection.';
    }
    
    return error.message;
  };

  render() {
    if (this.state.hasError && this.state.error) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const isNetworkError = this.isNetworkError(this.state.error);
      const errorMessage = this.getErrorMessage(this.state.error);

      return (
        <div className="min-h-[400px] flex items-center justify-center bg-gray-50 rounded-lg">
          <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
            <div className={`mb-4 ${isNetworkError ? 'text-orange-500' : 'text-red-500'}`}>
              {isNetworkError ? (
                <svg
                  className="w-16 h-16 mx-auto"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0"
                  />
                </svg>
              ) : (
                <svg
                  className="w-16 h-16 mx-auto"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                  />
                </svg>
              )}
            </div>
            
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              {isNetworkError ? 'Connection Problem' : 'Something went wrong'}
            </h2>
            
            <p className="text-gray-600 mb-6">
              {errorMessage}
            </p>

            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div className="bg-gray-100 rounded-lg p-4 mb-6 text-left">
                <h3 className="text-sm font-medium text-gray-900 mb-2">
                  Error Details (Development):
                </h3>
                <pre className="text-xs text-gray-700 overflow-auto">
                  {this.state.error.message}
                  {this.state.error instanceof ApiError && this.state.error.status && (
                    `\nStatus: ${this.state.error.status}`
                  )}
                </pre>
              </div>
            )}

            <div className="space-y-3">
              {isNetworkError && (
                <Button
                  variant="primary"
                  onClick={this.handleRetry}
                  loading={this.state.isRetrying}
                  disabled={this.state.isRetrying}
                  className="w-full"
                >
                  {this.state.isRetrying ? 'Retrying...' : 'Retry Connection'}
                </Button>
              )}
              
              <Button
                variant={isNetworkError ? 'secondary' : 'primary'}
                onClick={this.handleReset}
                disabled={this.state.isRetrying}
                className="w-full"
              >
                Try Again
              </Button>
              
              <Button
                variant="secondary"
                onClick={() => window.location.reload()}
                disabled={this.state.isRetrying}
                className="w-full"
              >
                Refresh Page
              </Button>
            </div>

            {isNetworkError && (
              <div className="mt-6 text-sm text-gray-500">
                <p>Tips to resolve connection issues:</p>
                <ul className="text-left mt-2 space-y-1">
                  <li>• Check your internet connection</li>
                  <li>• Try refreshing the page</li>
                  <li>• Check if the server is running</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default NetworkErrorBoundary;