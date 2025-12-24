// Error types and interfaces
export interface ApiError {
  error: string;
  message: string;
  code?: string;
  timestamp?: string;
  path?: string;
  method?: string;
  stack?: string;
}

export interface ErrorState {
  hasError: boolean;
  error: ApiError | null;
  isRetrying: boolean;
  retryCount: number;
  lastRetryAt?: Date;
}

export class AppError extends Error {
  public readonly code?: string;
  public readonly statusCode?: number;
  public readonly isRetryable: boolean;

  constructor(
    message: string, 
    code?: string, 
    statusCode?: number, 
    isRetryable: boolean = false
  ) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
    this.isRetryable = isRetryable;
  }
}

// Error classification
export const ErrorTypes = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  API_ERROR: 'API_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  UNAUTHORIZED: 'UNAUTHORIZED',
  RATE_LIMIT: 'RATE_LIMIT_EXCEEDED',
  SERVER_ERROR: 'SERVER_ERROR',
  OFFLINE: 'OFFLINE',
  TIMEOUT: 'TIMEOUT'
} as const;

// User-friendly error messages
export const ErrorMessages = {
  [ErrorTypes.NETWORK_ERROR]: 'Unable to connect to the server. Please check your internet connection.',
  [ErrorTypes.API_ERROR]: 'Something went wrong. Please try again.',
  [ErrorTypes.VALIDATION_ERROR]: 'Please check your input and try again.',
  [ErrorTypes.NOT_FOUND]: 'The requested information could not be found.',
  [ErrorTypes.UNAUTHORIZED]: 'You are not authorized to access this resource.',
  [ErrorTypes.RATE_LIMIT]: 'Too many requests. Please wait a moment before trying again.',
  [ErrorTypes.SERVER_ERROR]: 'Server is experiencing issues. Please try again later.',
  [ErrorTypes.OFFLINE]: 'You appear to be offline. Some features may not be available.',
  [ErrorTypes.TIMEOUT]: 'Request timed out. Please try again.'
};

// Error classification function
export const classifyError = (error: any): { type: string; message: string; isRetryable: boolean } => {
  // Network errors
  if (!navigator.onLine) {
    return {
      type: ErrorTypes.OFFLINE,
      message: ErrorMessages[ErrorTypes.OFFLINE],
      isRetryable: true
    };
  }

  // Fetch/Network errors
  if (error.name === 'TypeError' && error.message.includes('fetch')) {
    return {
      type: ErrorTypes.NETWORK_ERROR,
      message: ErrorMessages[ErrorTypes.NETWORK_ERROR],
      isRetryable: true
    };
  }

  // Timeout errors
  if (error.name === 'AbortError' || error.code === 'TIMEOUT') {
    return {
      type: ErrorTypes.TIMEOUT,
      message: ErrorMessages[ErrorTypes.TIMEOUT],
      isRetryable: true
    };
  }

  // HTTP status code errors
  if (error.status || error.statusCode) {
    const status = error.status || error.statusCode;
    
    switch (status) {
      case 400:
        return {
          type: ErrorTypes.VALIDATION_ERROR,
          message: error.message || ErrorMessages[ErrorTypes.VALIDATION_ERROR],
          isRetryable: false
        };
      case 401:
        return {
          type: ErrorTypes.UNAUTHORIZED,
          message: ErrorMessages[ErrorTypes.UNAUTHORIZED],
          isRetryable: false
        };
      case 404:
        return {
          type: ErrorTypes.NOT_FOUND,
          message: error.message || ErrorMessages[ErrorTypes.NOT_FOUND],
          isRetryable: false
        };
      case 429:
        return {
          type: ErrorTypes.RATE_LIMIT,
          message: ErrorMessages[ErrorTypes.RATE_LIMIT],
          isRetryable: true
        };
      case 500:
      case 502:
      case 503:
      case 504:
        return {
          type: ErrorTypes.SERVER_ERROR,
          message: ErrorMessages[ErrorTypes.SERVER_ERROR],
          isRetryable: true
        };
      default:
        return {
          type: ErrorTypes.API_ERROR,
          message: error.message || ErrorMessages[ErrorTypes.API_ERROR],
          isRetryable: status >= 500
        };
    }
  }

  // API error responses
  if (error.code) {
    const errorType = Object.values(ErrorTypes).includes(error.code as any) 
      ? error.code 
      : ErrorTypes.API_ERROR;
    
    return {
      type: errorType,
      message: error.message || ErrorMessages[errorType as keyof typeof ErrorMessages] || ErrorMessages[ErrorTypes.API_ERROR],
      isRetryable: ['NETWORK_ERROR', 'SERVER_ERROR', 'TIMEOUT', 'RATE_LIMIT_EXCEEDED'].includes(errorType)
    };
  }

  // Default error
  return {
    type: ErrorTypes.API_ERROR,
    message: error.message || ErrorMessages[ErrorTypes.API_ERROR],
    isRetryable: false
  };
};

// Retry logic
export const createRetryFunction = (
  originalFunction: () => Promise<any>,
  maxRetries: number = 3,
  baseDelay: number = 1000
) => {
  return async (retryCount: number = 0): Promise<any> => {
    try {
      return await originalFunction();
    } catch (error) {
      const { isRetryable } = classifyError(error);
      
      if (!isRetryable || retryCount >= maxRetries) {
        throw error;
      }
      
      // Exponential backoff
      const delay = baseDelay * Math.pow(2, retryCount);
      await new Promise(resolve => setTimeout(resolve, delay));
      
      return createRetryFunction(originalFunction, maxRetries, baseDelay)(retryCount + 1);
    }
  };
};

// Error logging
export const logError = (error: any, context?: string): void => {
  const errorInfo = {
    message: error.message,
    stack: error.stack,
    context,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
    url: window.location.href
  };
  
  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.error('Error logged:', errorInfo);
  }
  
  // In production, you might want to send to an error tracking service
  // Example: Sentry, LogRocket, etc.
};

// Offline detection
export const isOnline = (): boolean => {
  return navigator.onLine;
};

export const createOfflineHandler = (callback: (isOnline: boolean) => void) => {
  const handleOnline = () => callback(true);
  const handleOffline = () => callback(false);
  
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);
  
  // Return cleanup function
  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
};

// Input validation helpers
export const validateInput = {
  required: (value: any, fieldName: string): string | null => {
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      return `${fieldName} is required`;
    }
    return null;
  },
  
  minLength: (value: string, min: number, fieldName: string): string | null => {
    if (value && value.length < min) {
      return `${fieldName} must be at least ${min} characters long`;
    }
    return null;
  },
  
  maxLength: (value: string, max: number, fieldName: string): string | null => {
    if (value && value.length > max) {
      return `${fieldName} must be no more than ${max} characters long`;
    }
    return null;
  },
  
  coordinates: (lat: number, lng: number): string | null => {
    if (isNaN(lat) || isNaN(lng)) {
      return 'Invalid coordinates format';
    }
    if (lat < -90 || lat > 90) {
      return 'Latitude must be between -90 and 90';
    }
    if (lng < -180 || lng > 180) {
      return 'Longitude must be between -180 and 180';
    }
    return null;
  },
  
  cityName: (name: string): string | null => {
    if (!name || name.trim() === '') {
      return 'City name is required';
    }
    if (name.length < 2) {
      return 'City name must be at least 2 characters long';
    }
    if (!/^[a-zA-Z\s\-']+$/.test(name)) {
      return 'City name contains invalid characters';
    }
    return null;
  }
};

// Success message helpers
export const SuccessMessages = {
  SEARCH_COMPLETED: 'Search completed successfully',
  DATA_LOADED: 'Information loaded successfully',
  TRANSLATION_COMPLETED: 'Translation completed',
  ROUTE_CALCULATED: 'Route calculated successfully',
  FAVORITE_ADDED: 'Added to favorites',
  FAVORITE_REMOVED: 'Removed from favorites'
};

export const createSuccessMessage = (type: keyof typeof SuccessMessages, customMessage?: string): string => {
  return customMessage || SuccessMessages[type];
};