import React, { useEffect, useRef } from 'react';

interface AccessibilityAnnouncerProps {
  message: string;
  priority?: 'polite' | 'assertive';
  clearOnUnmount?: boolean;
}

export const AccessibilityAnnouncer: React.FC<AccessibilityAnnouncerProps> = ({
  message,
  priority = 'polite',
  clearOnUnmount = true
}) => {
  const announcerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (announcerRef.current && message) {
      // Clear previous message first to ensure screen readers announce the new one
      announcerRef.current.textContent = '';
      
      // Use a small delay to ensure the clearing is processed
      setTimeout(() => {
        if (announcerRef.current) {
          announcerRef.current.textContent = message;
        }
      }, 10);
    }
  }, [message]);

  useEffect(() => {
    return () => {
      if (clearOnUnmount && announcerRef.current) {
        announcerRef.current.textContent = '';
      }
    };
  }, [clearOnUnmount]);

  return (
    <div
      ref={announcerRef}
      aria-live={priority}
      aria-atomic="true"
      style={{
        position: 'absolute',
        left: '-10000px',
        width: '1px',
        height: '1px',
        overflow: 'hidden'
      }}
    />
  );
};

// Hook for managing accessibility announcements
export const useAccessibilityAnnouncer = () => {
  const [announcement, setAnnouncement] = React.useState('');
  const [priority, setPriority] = React.useState<'polite' | 'assertive'>('polite');

  const announce = React.useCallback((message: string, announcementPriority: 'polite' | 'assertive' = 'polite') => {
    setPriority(announcementPriority);
    setAnnouncement(message);
    
    // Clear the announcement after a delay to allow for re-announcements
    setTimeout(() => {
      setAnnouncement('');
    }, 1000);
  }, []);

  const announceError = React.useCallback((message: string) => {
    announce(`Error: ${message}`, 'assertive');
  }, [announce]);

  const announceSuccess = React.useCallback((message: string) => {
    announce(`Success: ${message}`, 'polite');
  }, [announce]);

  const announceInfo = React.useCallback((message: string) => {
    announce(message, 'polite');
  }, [announce]);

  return {
    announcement,
    priority,
    announce,
    announceError,
    announceSuccess,
    announceInfo,
    AccessibilityAnnouncer: () => (
      <AccessibilityAnnouncer message={announcement} priority={priority} />
    )
  };
};

// Status announcer for form validation
interface FormStatusAnnouncerProps {
  errors: Record<string, string | null>;
  isSubmitting?: boolean;
  isSubmitted?: boolean;
  submitSuccess?: boolean;
  submitError?: string;
}

export const FormStatusAnnouncer: React.FC<FormStatusAnnouncerProps> = ({
  errors,
  isSubmitting = false,
  isSubmitted = false,
  submitSuccess = false,
  submitError
}) => {
  const [statusMessage, setStatusMessage] = React.useState('');
  const prevErrorsRef = useRef<Record<string, string | null>>({});

  useEffect(() => {
    const errorCount = Object.values(errors).filter(error => error !== null).length;
    const prevErrorCount = Object.values(prevErrorsRef.current).filter(error => error !== null).length;
    
    // Announce validation errors when they change
    if (errorCount > 0 && errorCount !== prevErrorCount) {
      if (errorCount === 1) {
        const errorField = Object.keys(errors).find(key => errors[key] !== null);
        const errorMessage = errors[errorField!];
        setStatusMessage(`Validation error: ${errorMessage}`);
      } else {
        setStatusMessage(`${errorCount} validation errors found. Please review the form.`);
      }
    } else if (errorCount === 0 && prevErrorCount > 0) {
      setStatusMessage('All validation errors resolved.');
    }
    
    prevErrorsRef.current = { ...errors };
  }, [errors]);

  useEffect(() => {
    if (isSubmitting) {
      setStatusMessage('Submitting form...');
    } else if (isSubmitted) {
      if (submitSuccess) {
        setStatusMessage('Form submitted successfully.');
      } else if (submitError) {
        setStatusMessage(`Form submission failed: ${submitError}`);
      }
    }
  }, [isSubmitting, isSubmitted, submitSuccess, submitError]);

  return (
    <AccessibilityAnnouncer 
      message={statusMessage} 
      priority={submitError || Object.values(errors).some(error => error !== null) ? 'assertive' : 'polite'} 
    />
  );
};

// Loading state announcer
interface LoadingAnnouncerProps {
  isLoading: boolean;
  loadingMessage?: string;
  completedMessage?: string;
  errorMessage?: string;
}

export const LoadingAnnouncer: React.FC<LoadingAnnouncerProps> = ({
  isLoading,
  loadingMessage = 'Loading...',
  completedMessage = 'Loading completed.',
  errorMessage
}) => {
  const [announcement, setAnnouncement] = React.useState('');
  const prevLoadingRef = useRef(false);

  useEffect(() => {
    if (isLoading && !prevLoadingRef.current) {
      setAnnouncement(loadingMessage);
    } else if (!isLoading && prevLoadingRef.current) {
      if (errorMessage) {
        setAnnouncement(`Loading failed: ${errorMessage}`);
      } else {
        setAnnouncement(completedMessage);
      }
    }
    
    prevLoadingRef.current = isLoading;
  }, [isLoading, loadingMessage, completedMessage, errorMessage]);

  return (
    <AccessibilityAnnouncer 
      message={announcement} 
      priority={errorMessage ? 'assertive' : 'polite'} 
    />
  );
};

// Navigation announcer for single-page applications
export const useNavigationAnnouncer = () => {
  const [pageTitle, setPageTitle] = React.useState('');

  const announcePage = React.useCallback((title: string) => {
    setPageTitle(`Navigated to ${title}`);
    
    // Update document title for screen readers
    document.title = title;
    
    // Clear announcement after delay
    setTimeout(() => {
      setPageTitle('');
    }, 1000);
  }, []);

  return {
    announcePage,
    NavigationAnnouncer: () => (
      <AccessibilityAnnouncer message={pageTitle} priority="polite" />
    )
  };
};

// Search results announcer
interface SearchAnnouncerProps {
  query: string;
  resultCount: number;
  isSearching: boolean;
  hasError: boolean;
}

export const SearchAnnouncer: React.FC<SearchAnnouncerProps> = ({
  query,
  resultCount,
  isSearching,
  hasError
}) => {
  const [announcement, setAnnouncement] = React.useState('');
  const prevSearchingRef = useRef(false);

  useEffect(() => {
    if (isSearching && !prevSearchingRef.current) {
      setAnnouncement(`Searching for ${query}...`);
    } else if (!isSearching && prevSearchingRef.current) {
      if (hasError) {
        setAnnouncement('Search failed. Please try again.');
      } else if (resultCount === 0) {
        setAnnouncement(`No results found for ${query}.`);
      } else if (resultCount === 1) {
        setAnnouncement(`1 result found for ${query}.`);
      } else {
        setAnnouncement(`${resultCount} results found for ${query}.`);
      }
    }
    
    prevSearchingRef.current = isSearching;
  }, [isSearching, query, resultCount, hasError]);

  return (
    <AccessibilityAnnouncer 
      message={announcement} 
      priority={hasError ? 'assertive' : 'polite'} 
    />
  );
};