import React, { useState, useEffect } from 'react';
import './SuccessFeedback.css';

interface SuccessFeedbackProps {
  message: string;
  description?: string;
  duration?: number;
  onClose?: () => void;
  showIcon?: boolean;
  className?: string;
  persistent?: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const SuccessFeedback: React.FC<SuccessFeedbackProps> = ({
  message,
  description,
  duration = 4000,
  onClose,
  showIcon = true,
  className = '',
  persistent = false,
  action
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (!persistent && duration > 0) {
      const timer = setTimeout(() => {
        handleClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [duration, persistent]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      setIsVisible(false);
      onClose?.();
    }, 300);
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div
      className={`success-feedback ${isExiting ? 'success-feedback--exiting' : ''} ${className}`}
      role="alert"
      aria-live="polite"
    >
      {showIcon && (
        <div className="success-feedback__icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22,4 12,14.01 9,11.01"/>
          </svg>
        </div>
      )}
      
      <div className="success-feedback__content">
        <div className="success-feedback__message">{message}</div>
        {description && (
          <div className="success-feedback__description">{description}</div>
        )}
        
        {action && (
          <button
            className="success-feedback__action"
            onClick={action.onClick}
          >
            {action.label}
          </button>
        )}
      </div>

      {!persistent && (
        <button
          className="success-feedback__close"
          onClick={handleClose}
          aria-label="Close success message"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      )}
    </div>
  );
};

// Inline success message for forms
interface InlineSuccessProps {
  message: string;
  className?: string;
}

export const InlineSuccess: React.FC<InlineSuccessProps> = ({
  message,
  className = ''
}) => {
  return (
    <div className={`inline-success ${className}`} role="status" aria-live="polite">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
        <polyline points="22,4 12,14.01 9,11.01"/>
      </svg>
      {message}
    </div>
  );
};

// Success banner for page-level feedback
interface SuccessBannerProps {
  title: string;
  message: string;
  onClose?: () => void;
  className?: string;
  actions?: Array<{
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary';
  }>;
}

export const SuccessBanner: React.FC<SuccessBannerProps> = ({
  title,
  message,
  onClose,
  className = '',
  actions = []
}) => {
  return (
    <div className={`success-banner ${className}`} role="alert" aria-live="polite">
      <div className="success-banner__icon">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
          <polyline points="22,4 12,14.01 9,11.01"/>
        </svg>
      </div>
      
      <div className="success-banner__content">
        <div className="success-banner__title">{title}</div>
        <div className="success-banner__message">{message}</div>
        
        {actions.length > 0 && (
          <div className="success-banner__actions">
            {actions.map((action, index) => (
              <button
                key={index}
                className={`success-banner__action success-banner__action--${action.variant || 'primary'}`}
                onClick={action.onClick}
              >
                {action.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {onClose && (
        <button
          className="success-banner__close"
          onClick={onClose}
          aria-label="Close success banner"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      )}
    </div>
  );
};

// Loading state with success transition
interface LoadingSuccessProps {
  isLoading: boolean;
  isSuccess: boolean;
  loadingMessage?: string;
  successMessage?: string;
  className?: string;
}

export const LoadingSuccess: React.FC<LoadingSuccessProps> = ({
  isLoading,
  isSuccess,
  loadingMessage = 'Processing...',
  successMessage = 'Success!',
  className = ''
}) => {
  if (!isLoading && !isSuccess) {
    return null;
  }

  return (
    <div className={`loading-success ${className}`}>
      {isLoading && (
        <div className="loading-success__loading">
          <div className="loading-success__spinner">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M21 12a9 9 0 11-6.219-8.56"/>
            </svg>
          </div>
          <span>{loadingMessage}</span>
        </div>
      )}
      
      {isSuccess && (
        <div className="loading-success__success">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22,4 12,14.01 9,11.01"/>
          </svg>
          <span>{successMessage}</span>
        </div>
      )}
    </div>
  );
};

// Hook for managing success states
export const useSuccessState = (duration: number = 3000) => {
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const showSuccess = (message: string, customDuration?: number) => {
    setSuccessMessage(message);
    setIsSuccess(true);
    
    const timeout = customDuration || duration;
    if (timeout > 0) {
      setTimeout(() => {
        setIsSuccess(false);
        setSuccessMessage('');
      }, timeout);
    }
  };

  const hideSuccess = () => {
    setIsSuccess(false);
    setSuccessMessage('');
  };

  return {
    isSuccess,
    successMessage,
    showSuccess,
    hideSuccess
  };
};