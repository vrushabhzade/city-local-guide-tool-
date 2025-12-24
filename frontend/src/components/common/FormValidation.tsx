import React, { useState, useCallback } from 'react';
import './FormValidation.css';

export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => string | null;
}

export interface FieldValidation {
  value: any;
  error: string | null;
  touched: boolean;
  isValid: boolean;
}

export interface FormValidationState {
  [fieldName: string]: FieldValidation;
}

// Input component with validation
interface ValidatedInputProps {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'number' | 'tel' | 'search';
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  rules?: ValidationRule;
  disabled?: boolean;
  className?: string;
  autoComplete?: string;
  'aria-describedby'?: string;
}

export const ValidatedInput: React.FC<ValidatedInputProps> = ({
  name,
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  onBlur,
  rules = {},
  disabled = false,
  className = '',
  autoComplete,
  'aria-describedby': ariaDescribedBy
}) => {
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const validateField = useCallback((fieldValue: string): string | null => {
    if (rules.required && (!fieldValue || fieldValue.trim() === '')) {
      return `${label} is required`;
    }

    if (fieldValue && rules.minLength && fieldValue.length < rules.minLength) {
      return `${label} must be at least ${rules.minLength} characters`;
    }

    if (fieldValue && rules.maxLength && fieldValue.length > rules.maxLength) {
      return `${label} must be no more than ${rules.maxLength} characters`;
    }

    if (fieldValue && rules.pattern && !rules.pattern.test(fieldValue)) {
      return `${label} format is invalid`;
    }

    if (rules.custom) {
      return rules.custom(fieldValue);
    }

    return null;
  }, [rules, label]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
    
    if (touched) {
      setError(validateField(newValue));
    }
  };

  const handleBlur = () => {
    setTouched(true);
    setError(validateField(value));
    onBlur?.();
  };

  const inputId = `input-${name}`;
  const errorId = `error-${name}`;
  const hasError = touched && error;

  return (
    <div className={`validated-input ${hasError ? 'validated-input--error' : ''} ${className}`}>
      <label htmlFor={inputId} className="validated-input__label">
        {label}
        {rules.required && <span className="validated-input__required" aria-label="required">*</span>}
      </label>
      
      <input
        id={inputId}
        name={name}
        type={type}
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete={autoComplete}
        className={`validated-input__field ${hasError ? 'validated-input__field--error' : ''}`}
        aria-invalid={hasError ? 'true' : 'false'}
        aria-describedby={hasError ? errorId : ariaDescribedBy}
      />
      
      {hasError && (
        <div
          id={errorId}
          className="validated-input__error"
          role="alert"
          aria-live="polite"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10"/>
            <line x1="15" y1="9" x2="9" y2="15"/>
            <line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
          {error}
        </div>
      )}
    </div>
  );
};

// Textarea component with validation
interface ValidatedTextareaProps {
  name: string;
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  rules?: ValidationRule;
  disabled?: boolean;
  className?: string;
  rows?: number;
}

export const ValidatedTextarea: React.FC<ValidatedTextareaProps> = ({
  name,
  label,
  placeholder,
  value,
  onChange,
  onBlur,
  rules = {},
  disabled = false,
  className = '',
  rows = 3
}) => {
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const validateField = useCallback((fieldValue: string): string | null => {
    if (rules.required && (!fieldValue || fieldValue.trim() === '')) {
      return `${label} is required`;
    }

    if (fieldValue && rules.minLength && fieldValue.length < rules.minLength) {
      return `${label} must be at least ${rules.minLength} characters`;
    }

    if (fieldValue && rules.maxLength && fieldValue.length > rules.maxLength) {
      return `${label} must be no more than ${rules.maxLength} characters`;
    }

    if (rules.custom) {
      return rules.custom(fieldValue);
    }

    return null;
  }, [rules, label]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
    
    if (touched) {
      setError(validateField(newValue));
    }
  };

  const handleBlur = () => {
    setTouched(true);
    setError(validateField(value));
    onBlur?.();
  };

  const textareaId = `textarea-${name}`;
  const errorId = `error-${name}`;
  const hasError = touched && error;

  return (
    <div className={`validated-textarea ${hasError ? 'validated-textarea--error' : ''} ${className}`}>
      <label htmlFor={textareaId} className="validated-textarea__label">
        {label}
        {rules.required && <span className="validated-textarea__required" aria-label="required">*</span>}
      </label>
      
      <textarea
        id={textareaId}
        name={name}
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        disabled={disabled}
        rows={rows}
        className={`validated-textarea__field ${hasError ? 'validated-textarea__field--error' : ''}`}
        aria-invalid={hasError ? 'true' : 'false'}
        aria-describedby={hasError ? errorId : undefined}
      />
      
      {rules.maxLength && (
        <div className="validated-textarea__counter">
          {value.length}/{rules.maxLength}
        </div>
      )}
      
      {hasError && (
        <div
          id={errorId}
          className="validated-textarea__error"
          role="alert"
          aria-live="polite"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10"/>
            <line x1="15" y1="9" x2="9" y2="15"/>
            <line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
          {error}
        </div>
      )}
    </div>
  );
};

// Select component with validation
interface ValidatedSelectProps {
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  options: { value: string; label: string; disabled?: boolean }[];
  rules?: ValidationRule;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
}

export const ValidatedSelect: React.FC<ValidatedSelectProps> = ({
  name,
  label,
  value,
  onChange,
  onBlur,
  options,
  rules = {},
  disabled = false,
  className = '',
  placeholder = 'Select an option'
}) => {
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const validateField = useCallback((fieldValue: string): string | null => {
    if (rules.required && (!fieldValue || fieldValue === '')) {
      return `${label} is required`;
    }

    if (rules.custom) {
      return rules.custom(fieldValue);
    }

    return null;
  }, [rules, label]);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
    
    if (touched) {
      setError(validateField(newValue));
    }
  };

  const handleBlur = () => {
    setTouched(true);
    setError(validateField(value));
    onBlur?.();
  };

  const selectId = `select-${name}`;
  const errorId = `error-${name}`;
  const hasError = touched && error;

  return (
    <div className={`validated-select ${hasError ? 'validated-select--error' : ''} ${className}`}>
      <label htmlFor={selectId} className="validated-select__label">
        {label}
        {rules.required && <span className="validated-select__required" aria-label="required">*</span>}
      </label>
      
      <select
        id={selectId}
        name={name}
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        disabled={disabled}
        className={`validated-select__field ${hasError ? 'validated-select__field--error' : ''}`}
        aria-invalid={hasError ? 'true' : 'false'}
        aria-describedby={hasError ? errorId : undefined}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}
      </select>
      
      {hasError && (
        <div
          id={errorId}
          className="validated-select__error"
          role="alert"
          aria-live="polite"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10"/>
            <line x1="15" y1="9" x2="9" y2="15"/>
            <line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
          {error}
        </div>
      )}
    </div>
  );
};

// Form validation hook
export const useFormValidation = (initialValues: Record<string, any> = {}) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const setValue = useCallback((name: string, value: any) => {
    setValues(prev => ({ ...prev, [name]: value }));
  }, []);

  const setError = useCallback((name: string, error: string | null) => {
    setErrors(prev => ({ ...prev, [name]: error }));
  }, []);

  const setFieldTouched = useCallback((name: string, isTouched: boolean = true) => {
    setTouched(prev => ({ ...prev, [name]: isTouched }));
  }, []);

  const validateField = useCallback((name: string, value: any, rules: ValidationRule): string | null => {
    if (rules.required && (!value || (typeof value === 'string' && value.trim() === ''))) {
      return `${name} is required`;
    }

    if (value && rules.minLength && value.length < rules.minLength) {
      return `${name} must be at least ${rules.minLength} characters`;
    }

    if (value && rules.maxLength && value.length > rules.maxLength) {
      return `${name} must be no more than ${rules.maxLength} characters`;
    }

    if (value && rules.pattern && !rules.pattern.test(value)) {
      return `${name} format is invalid`;
    }

    if (rules.custom) {
      return rules.custom(value);
    }

    return null;
  }, []);

  const validateForm = useCallback((validationRules: Record<string, ValidationRule>): boolean => {
    const newErrors: Record<string, string | null> = {};
    let isValid = true;

    Object.entries(validationRules).forEach(([fieldName, rules]) => {
      const error = validateField(fieldName, values[fieldName], rules);
      newErrors[fieldName] = error;
      if (error) isValid = false;
    });

    setErrors(newErrors);
    return isValid;
  }, [values, validateField]);

  const reset = useCallback((newValues: Record<string, any> = {}) => {
    setValues(newValues);
    setErrors({});
    setTouched({});
  }, []);

  const isFormValid = Object.values(errors).every(error => !error);
  const hasErrors = Object.values(errors).some(error => error !== null);

  return {
    values,
    errors,
    touched,
    setValue,
    setError,
    setFieldTouched,
    validateField,
    validateForm,
    reset,
    isFormValid,
    hasErrors
  };
};