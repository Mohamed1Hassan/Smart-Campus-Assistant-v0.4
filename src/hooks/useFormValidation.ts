/**
 * React Hook for Form Validation
 * Provides real-time validation and sanitization for forms
 */

import { useState, useCallback, useMemo } from 'react';
import { ValidationSchema, ValidationResult, validateObject, sanitizeString } from '../utils/validation';

export interface FormValidationState {
  values: Record<string, any>;
  errors: Record<string, string[]>;
  touched: Record<string, boolean>;
  isValid: boolean;
  isSubmitting: boolean;
}

export interface FormValidationActions {
  setValue: (field: string, value: any) => void;
  setValues: (values: Record<string, any>) => void;
  setError: (field: string, error: string) => void;
  setErrors: (errors: Record<string, string[]>) => void;
  setTouched: (field: string, touched: boolean) => void;
  setTouchedAll: (touched: boolean) => void;
  validate: () => boolean;
  validateField: (field: string) => boolean;
  reset: () => void;
  handleSubmit: (onSubmit: (values: Record<string, any>) => void | Promise<void>) => (e?: React.FormEvent) => Promise<void>;
  handleBlur: (field: string) => () => void;
  handleChange: (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
}

export interface UseFormValidationOptions {
  initialValues?: Record<string, any>;
  validationSchema?: ValidationSchema;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  sanitizeOnChange?: boolean;
}

export const useFormValidation = (options: UseFormValidationOptions = {}): FormValidationState & FormValidationActions => {
  const {
    initialValues = {},
    validationSchema = {},
    validateOnChange = true,
    validateOnBlur = true,
    sanitizeOnChange = true
  } = options;

  const [values, setValuesState] = useState<Record<string, any>>(initialValues);
  const [errors, setErrorsState] = useState<Record<string, string[]>>({});
  const [touched, setTouchedState] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validate a single field
  const validateField = useCallback((field: string): boolean => {
    if (!validationSchema[field]) return true;

    const fieldSchema = { [field]: validationSchema[field] };
    const fieldData = { [field]: values[field] };
    const result = validateObject(fieldData, fieldSchema);

    setErrorsState(prev => ({
      ...prev,
      [field]: result.errors
    }));

    return result.isValid;
  }, [values, validationSchema]);

  // Validate all fields
  const validate = useCallback((): boolean => {
    const result = validateObject(values, validationSchema);
    
    const fieldErrors: Record<string, string[]> = {};
    result.errors.forEach(error => {
      const [field, message] = error.split(': ');
      if (!fieldErrors[field]) fieldErrors[field] = [];
      fieldErrors[field].push(message);
    });

    setErrorsState(fieldErrors);
    return result.isValid;
  }, [values, validationSchema]);

  // Set a single value
  const setValue = useCallback((field: string, value: any) => {
    let sanitizedValue = value;
    
    // Sanitize if enabled and value is a string
    if (sanitizeOnChange && typeof value === 'string') {
      sanitizedValue = sanitizeString(value);
    }

    setValuesState(prev => ({
      ...prev,
      [field]: sanitizedValue
    }));

    // Validate on change if enabled
    if (validateOnChange && validationSchema[field]) {
      setTimeout(() => validateField(field), 0);
    }
  }, [validateOnChange, sanitizeOnChange, validationSchema, validateField]);

  // Set multiple values
  const setValues = useCallback((newValues: Record<string, any>) => {
    let sanitizedValues = { ...newValues };
    
    // Sanitize string values if enabled
    if (sanitizeOnChange) {
      Object.keys(sanitizedValues).forEach(key => {
        if (typeof sanitizedValues[key] === 'string') {
          sanitizedValues[key] = sanitizeString(sanitizedValues[key]);
        }
      });
    }

    setValuesState(sanitizedValues);

    // Validate all fields if enabled
    if (validateOnChange) {
      setTimeout(() => validate(), 0);
    }
  }, [validateOnChange, sanitizeOnChange, validate]);

  // Set a single error
  const setError = useCallback((field: string, error: string) => {
    setErrorsState(prev => ({
      ...prev,
      [field]: [error]
    }));
  }, []);

  // Set multiple errors
  const setErrors = useCallback((newErrors: Record<string, string[]>) => {
    setErrorsState(newErrors);
  }, []);

  // Set touched state for a field
  const setTouched = useCallback((field: string, touchedValue: boolean) => {
    setTouchedState(prev => ({
      ...prev,
      [field]: touchedValue
    }));

    // Validate on blur if enabled
    if (validateOnBlur && touchedValue && validationSchema[field]) {
      setTimeout(() => validateField(field), 0);
    }
  }, [validateOnBlur, validationSchema, validateField]);

  // Set touched state for all fields
  const setTouchedAll = useCallback((touchedValue: boolean) => {
    const allFields = Object.keys(validationSchema);
    const touchedState: Record<string, boolean> = {};
    allFields.forEach(field => {
      touchedState[field] = touchedValue;
    });
    setTouchedState(touchedState);
  }, [validationSchema]);

  // Reset form to initial state
  const reset = useCallback(() => {
    setValuesState(initialValues);
    setErrorsState({});
    setTouchedState({});
    setIsSubmitting(false);
  }, [initialValues]);

  // Handle form submission
  const handleSubmit = useCallback((onSubmit: (values: Record<string, any>) => void | Promise<void>) => {
    return async (e?: React.FormEvent) => {
      if (e) {
        e.preventDefault();
      }

      setIsSubmitting(true);
      setTouchedAll(true);

      const isValid = validate();
      
      if (isValid) {
        try {
          await onSubmit(values);
        } catch (error) {
          console.error('Form submission error:', error);
        }
      }

      setIsSubmitting(false);
    };
  }, [values, validate, setTouchedAll]);

  // Handle field blur
  const handleBlur = useCallback((field: string) => {
    return () => {
      setTouched(field, true);
    };
  }, [setTouched]);

  // Handle field change
  const handleChange = useCallback((field: string) => {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const value = e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value;
      setValue(field, value);
    };
  }, [setValue]);

  // Computed values
  const isValid = useMemo(() => {
    return Object.keys(errors).length === 0 || Object.values(errors).every(fieldErrors => fieldErrors.length === 0);
  }, [errors]);

  return {
    // State
    values,
    errors,
    touched,
    isValid,
    isSubmitting,
    
    // Actions
    setValue,
    setValues,
    setError,
    setErrors,
    setTouched,
    setTouchedAll,
    validate,
    validateField,
    reset,
    handleSubmit,
    handleBlur,
    handleChange
  };
};

// Hook for real-time validation feedback
export const useValidationFeedback = (field: string, errors: string[], touched: boolean) => {
  const hasError = errors.length > 0 && touched;
  const errorMessage = hasError ? errors[0] : '';
  
  return {
    hasError,
    errorMessage,
    isValid: !hasError && touched,
    isInvalid: hasError && touched
  };
};

// Hook for form field validation
export const useFieldValidation = (
  field: string,
  value: any,
  validationSchema: ValidationSchema,
  options: { validateOnChange?: boolean; validateOnBlur?: boolean } = {}
) => {
  const { validateOnChange = true, validateOnBlur = true } = options;
  const [touched, setTouched] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const validate = useCallback(() => {
    if (!validationSchema[field]) return true;

    const fieldSchema = { [field]: validationSchema[field] };
    const fieldData = { [field]: value };
    const result = validateObject(fieldData, fieldSchema);
    
    setErrors(result.errors);
    return result.isValid;
  }, [field, value, validationSchema]);

  const handleChange = useCallback((newValue: any) => {
    if (validateOnChange) {
      setTimeout(() => validate(), 0);
    }
  }, [validateOnChange, validate]);

  const handleBlur = useCallback(() => {
    setTouched(true);
    if (validateOnBlur) {
      setTimeout(() => validate(), 0);
    }
  }, [validateOnBlur, validate]);

  return {
    errors,
    touched,
    hasError: errors.length > 0 && touched,
    isValid: errors.length === 0 && touched,
    validate,
    handleChange,
    handleBlur,
    setTouched
  };
};

export default useFormValidation;
