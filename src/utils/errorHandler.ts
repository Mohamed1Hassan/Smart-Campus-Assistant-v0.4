/**
 * Centralized Error Handling Utilities
 * Provides consistent error handling across the application
 */

import { ApiError } from '../services/api';

// Error types
export enum ErrorType {
  NETWORK = 'NETWORK_ERROR',
  VALIDATION = 'VALIDATION_ERROR',
  AUTHENTICATION = 'AUTHENTICATION_ERROR',
  AUTHORIZATION = 'AUTHORIZATION_ERROR',
  NOT_FOUND = 'NOT_FOUND_ERROR',
  SERVER = 'SERVER_ERROR',
  CLIENT = 'CLIENT_ERROR',
  UNKNOWN = 'UNKNOWN_ERROR'
}

// Error severity levels
export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

// Custom error class
export class AppError extends Error {
  public readonly type: ErrorType;
  public readonly severity: ErrorSeverity;
  public readonly code: string;
  public readonly timestamp: string;
  public readonly context?: Record<string, any>;
  public readonly userMessage: string;
  public readonly technicalMessage: string;
  public readonly retryable: boolean;

  constructor(
    type: ErrorType,
    severity: ErrorSeverity,
    code: string,
    userMessage: string,
    technicalMessage: string,
    retryable: boolean = false,
    context?: Record<string, any>
  ) {
    super(technicalMessage);
    this.name = 'AppError';
    this.type = type;
    this.severity = severity;
    this.code = code;
    this.timestamp = new Date().toISOString();
    this.context = context;
    this.userMessage = userMessage;
    this.technicalMessage = technicalMessage;
    this.retryable = retryable;
  }
}

// Error handler interface
export interface ErrorHandler {
  handle(error: Error, context?: Record<string, any>): void;
}

// Console error handler
export class ConsoleErrorHandler implements ErrorHandler {
  handle(error: Error, context?: Record<string, any>): void {
    const errorInfo = {
      message: error.message,
      stack: error.stack,
      context,
      timestamp: new Date().toISOString()
    };

    if (error instanceof AppError) {
      console.error(`[${error.severity.toUpperCase()}] ${error.type}:`, errorInfo);
    } else {
      console.error('Unknown Error:', errorInfo);
    }
  }
}

// Toast error handler
export class ToastErrorHandler implements ErrorHandler {
  private showToast: (message: string, type: 'error' | 'warning' | 'info') => void;

  constructor(showToast: (message: string, type: 'error' | 'warning' | 'info') => void) {
    this.showToast = showToast;
  }

  handle(error: Error, context?: Record<string, any>): void {
    let message: string;
    let type: 'error' | 'warning' | 'info' = 'error';

    if (error instanceof AppError) {
      message = error.userMessage;
      type = error.severity === ErrorSeverity.LOW ? 'info' : 
             error.severity === ErrorSeverity.MEDIUM ? 'warning' : 'error';
    } else {
      message = 'An unexpected error occurred. Please try again.';
    }

    this.showToast(message, type);
  }
}

// Analytics error handler
export class AnalyticsErrorHandler implements ErrorHandler {
  private trackError: (error: Error, context?: Record<string, any>) => void;

  constructor(trackError: (error: Error, context?: Record<string, any>) => void) {
    this.trackError = trackError;
  }

  handle(error: Error, context?: Record<string, any>): void {
    this.trackError(error, context);
  }
}

// Central error manager
export class ErrorManager {
  private handlers: ErrorHandler[] = [];
  private isInitialized = false;

  constructor() {
    this.addHandler(new ConsoleErrorHandler());
  }

  addHandler(handler: ErrorHandler): void {
    this.handlers.push(handler);
  }

  removeHandler(handler: ErrorHandler): void {
    const index = this.handlers.indexOf(handler);
    if (index > -1) {
      this.handlers.splice(index, 1);
    }
  }

  handle(error: Error, context?: Record<string, any>): void {
    // Normalize error to AppError if it's not already
    const normalizedError = this.normalizeError(error);
    
    // Call all registered handlers
    this.handlers.forEach(handler => {
      try {
        handler.handle(normalizedError, context);
      } catch (handlerError) {
        console.error('Error in error handler:', handlerError);
      }
    });
  }

  private normalizeError(error: Error): AppError {
    if (error instanceof AppError) {
      return error;
    }

    // Convert common error types to AppError
    if (error.name === 'NetworkError' || error.message.includes('fetch')) {
      return new AppError(
        ErrorType.NETWORK,
        ErrorSeverity.MEDIUM,
        'NETWORK_ERROR',
        'Network connection failed. Please check your internet connection.',
        error.message,
        true
      );
    }

    if (error.name === 'ValidationError') {
      return new AppError(
        ErrorType.VALIDATION,
        ErrorSeverity.LOW,
        'VALIDATION_ERROR',
        'Please check your input and try again.',
        error.message,
        false
      );
    }

    if (error.name === 'AuthenticationError') {
      return new AppError(
        ErrorType.AUTHENTICATION,
        ErrorSeverity.HIGH,
        'AUTHENTICATION_ERROR',
        'Your session has expired. Please log in again.',
        error.message,
        false
      );
    }

    if (error.name === 'AuthorizationError') {
      return new AppError(
        ErrorType.AUTHORIZATION,
        ErrorSeverity.HIGH,
        'AUTHORIZATION_ERROR',
        'You do not have permission to perform this action.',
        error.message,
        false
      );
    }

    // Default to unknown error
    return new AppError(
      ErrorType.UNKNOWN,
      ErrorSeverity.MEDIUM,
      'UNKNOWN_ERROR',
      'An unexpected error occurred. Please try again.',
      error.message,
      false
    );
  }
}

// Global error manager instance
export const errorManager = new ErrorManager();

// Error factory functions
export const createNetworkError = (message: string, context?: Record<string, any>): AppError => {
  return new AppError(
    ErrorType.NETWORK,
    ErrorSeverity.MEDIUM,
    'NETWORK_ERROR',
    'Network connection failed. Please check your internet connection.',
    message,
    true,
    context
  );
};

export const createValidationError = (message: string, context?: Record<string, any>): AppError => {
  return new AppError(
    ErrorType.VALIDATION,
    ErrorSeverity.LOW,
    'VALIDATION_ERROR',
    'Please check your input and try again.',
    message,
    false,
    context
  );
};

export const createAuthenticationError = (message: string, context?: Record<string, any>): AppError => {
  return new AppError(
    ErrorType.AUTHENTICATION,
    ErrorSeverity.HIGH,
    'AUTHENTICATION_ERROR',
    'Your session has expired. Please log in again.',
    message,
    false,
    context
  );
};

export const createAuthorizationError = (message: string, context?: Record<string, any>): AppError => {
  return new AppError(
    ErrorType.AUTHORIZATION,
    ErrorSeverity.HIGH,
    'AUTHORIZATION_ERROR',
    'You do not have permission to perform this action.',
    message,
    false,
    context
  );
};

export const createNotFoundError = (message: string, context?: Record<string, any>): AppError => {
  return new AppError(
    ErrorType.NOT_FOUND,
    ErrorSeverity.MEDIUM,
    'NOT_FOUND_ERROR',
    'The requested resource was not found.',
    message,
    false,
    context
  );
};

export const createServerError = (message: string, context?: Record<string, any>): AppError => {
  return new AppError(
    ErrorType.SERVER,
    ErrorSeverity.HIGH,
    'SERVER_ERROR',
    'A server error occurred. Please try again later.',
    message,
    true,
    context
  );
};

// API error converter
export const convertApiError = (apiError: ApiError): AppError => {
  const context = {
    code: apiError.code,
    timestamp: apiError.timestamp,
    details: apiError.details
  };

  switch (apiError.code) {
    case 'NETWORK_ERROR':
      return createNetworkError(apiError.message, context);
    case 'VALIDATION_ERROR':
      return createValidationError(apiError.message, context);
    case 'AUTHENTICATION_ERROR':
      return createAuthenticationError(apiError.message, context);
    case 'AUTHORIZATION_ERROR':
      return createAuthorizationError(apiError.message, context);
    case 'NOT_FOUND_ERROR':
      return createNotFoundError(apiError.message, context);
    case 'SERVER_ERROR':
      return createServerError(apiError.message, context);
    default:
      return new AppError(
        ErrorType.UNKNOWN,
        ErrorSeverity.MEDIUM,
        apiError.code || 'UNKNOWN_ERROR',
        'An unexpected error occurred. Please try again.',
        apiError.message,
        false,
        context
      );
  }
};

// Error boundary helper
export const getErrorBoundaryFallback = (error: Error, retry: () => void) => {
  const appError = error instanceof AppError ? error : errorManager.normalizeError(error);
  
  return {
    title: 'Something went wrong',
    message: appError.userMessage,
    retryable: appError.retryable,
    retry
  };
};

// Retry utility
export const withRetry = async <T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> => {
  let lastError: Error;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;
      
      if (attempt === maxRetries) {
        break;
      }
      
      // Only retry if error is retryable
      if (error instanceof AppError && !error.retryable) {
        break;
      }
      
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay * attempt));
    }
  }
  
  throw lastError!;
};

// Error reporting utility
export const reportError = (error: Error, context?: Record<string, any>): void => {
  errorManager.handle(error, context);
};

// Global error handlers
export const setupGlobalErrorHandlers = (): void => {
  // Handle unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    const error = event.reason instanceof Error ? event.reason : new Error(String(event.reason));
    errorManager.handle(error, { type: 'unhandledrejection' });
  });

  // Handle global errors
  window.addEventListener('error', (event) => {
    const error = event.error || new Error(event.message);
    errorManager.handle(error, {
      type: 'global',
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno
    });
  });
};

// Initialize global error handling
setupGlobalErrorHandlers();

export default errorManager;
