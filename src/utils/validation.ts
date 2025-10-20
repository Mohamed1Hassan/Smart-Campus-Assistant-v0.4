import { body, validationResult, ValidationChain } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import DOMPurify from 'dompurify';
import { createValidationError } from './errorHandler';

/**
 * Validation utility functions for user management
 */

// Custom validation result handler
export const handleValidationErrors = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(error => ({
        field: error.type === 'field' ? error.path : 'unknown',
        message: error.msg,
        value: error.type === 'field' ? error.value : undefined
      }))
    });
  }
  next();
};

// Profile update validation
export const validateProfileUpdate: ValidationChain[] = [
  body('firstName')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('First name can only contain letters and spaces'),
  
  body('lastName')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Last name can only contain letters and spaces'),
  
  body('email')
    .optional()
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  
  body('universityId')
    .optional()
    .isLength({ min: 3, max: 20 })
    .withMessage('University ID must be between 3 and 20 characters')
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage('University ID can only contain letters, numbers, hyphens, and underscores'),
  
  body('phone')
    .optional()
    .isMobilePhone('any')
    .withMessage('Please provide a valid phone number'),
  
  body('bio')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Bio must not exceed 500 characters'),
  
  body('department')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('Department must be between 2 and 100 characters'),
  
  body('year')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Year must be a number between 1 and 10'),
  
  body('major')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('Major must be between 2 and 100 characters')
];

// Password change validation
export const validatePasswordChange: ValidationChain[] = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  
  body('newPassword')
    .isLength({ min: 8, max: 128 })
    .withMessage('New password must be between 8 and 128 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('New password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
  
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Password confirmation does not match new password');
      }
      return true;
    })
];

// Avatar upload validation
export const validateAvatarUpload = (req: Request, res: Response, next: NextFunction) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Avatar file is required'
    });
  }

  // Check file type
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  if (!allowedTypes.includes(req.file.mimetype)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed'
    });
  }

  // Check file size (5MB limit)
  const maxSize = 5 * 1024 * 1024; // 5MB in bytes
  if (req.file.size > maxSize) {
    return res.status(400).json({
      success: false,
      message: 'File size too large. Maximum size is 5MB'
    });
  }

  next();
};

// User ID validation
export const validateUserId = (req: Request, res: Response, next: NextFunction) => {
  const { userId } = req.params;
  
  if (!userId) {
    return res.status(400).json({
      success: false,
      message: 'User ID is required'
    });
  }

  // Check if userId is a valid format (assuming string IDs)
  if (typeof userId !== 'string' || userId.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid user ID format'
    });
  }

  next();
};

// Role validation
export const validateRole = (req: Request, res: Response, next: NextFunction) => {
  const { role } = req.body;
  
  if (role && !['STUDENT', 'PROFESSOR', 'ADMIN'].includes(role)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid role. Must be STUDENT, PROFESSOR, or ADMIN'
    });
  }

  next();
};

// Search query validation
export const validateSearchQuery: ValidationChain[] = [
  body('query')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search query must be between 1 and 100 characters')
    .matches(/^[a-zA-Z0-9\s@._-]+$/)
    .withMessage('Search query contains invalid characters'),
  
  body('role')
    .optional()
    .isIn(['STUDENT', 'PROFESSOR', 'ADMIN'])
    .withMessage('Invalid role filter'),
  
  body('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  body('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
];

// Bulk operations validation
export const validateBulkOperation: ValidationChain[] = [
  body('userIds')
    .isArray({ min: 1 })
    .withMessage('User IDs array is required and must not be empty'),
  
  body('userIds.*')
    .isString()
    .withMessage('Each user ID must be a string')
    .isLength({ min: 1 })
    .withMessage('User ID cannot be empty'),
  
  body('action')
    .isIn(['activate', 'deactivate', 'delete'])
    .withMessage('Action must be activate, deactivate, or delete')
];

// Export validation middleware
export const validationMiddleware = {
  handleValidationErrors,
  validateProfileUpdate,
  validatePasswordChange,
  validateAvatarUpload,
  validateUserId,
  validateRole,
  validateSearchQuery,
  validateBulkOperation
};

// Enhanced validation utilities
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  sanitizedValue?: any;
}

export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean | string;
  sanitize?: boolean;
  type?: 'string' | 'number' | 'email' | 'url' | 'phone' | 'date' | 'boolean';
}

export interface ValidationSchema {
  [key: string]: ValidationRule;
}

// Enhanced email validation
export const validateEmailEnhanced = (email: string): boolean => {
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  return emailRegex.test(email);
};

// Enhanced password validation with detailed feedback
export const validatePasswordEnhanced = (password: string): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Enhanced phone number validation
export const validatePhoneNumberEnhanced = (phone: string): boolean => {
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length >= 7 && cleaned.length <= 15;
};

// Enhanced URL validation
export const validateURLEnhanced = (url: string): boolean => {
  try {
    const urlObj = new URL(url);
    return ['http:', 'https:'].includes(urlObj.protocol);
  } catch {
    return false;
  }
};

// Date validation
export const validateDate = (date: string | Date): boolean => {
  const dateObj = new Date(date);
  return dateObj instanceof Date && !isNaN(dateObj.getTime());
};

// Number validation
export const validateNumber = (value: any, min?: number, max?: number): boolean => {
  const num = Number(value);
  if (isNaN(num)) return false;
  if (min !== undefined && num < min) return false;
  if (max !== undefined && num > max) return false;
  return true;
};

// String sanitization
export const sanitizeString = (input: string): string => {
  if (typeof input !== 'string') return '';
  
  let sanitized = input.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
  sanitized = sanitized.trim();
  sanitized = sanitized.replace(/\s+/g, ' ');
  
  return sanitized;
};

// HTML sanitization using DOMPurify
export const sanitizeHTML = (html: string): string => {
  if (typeof html !== 'string') return '';
  
  const config = {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br'],
    ALLOWED_ATTR: [],
    KEEP_CONTENT: true
  };
  
  return DOMPurify.sanitize(html, config);
};

// SQL injection prevention
export const sanitizeSQL = (input: string): string => {
  if (typeof input !== 'string') return '';
  
  return input
    .replace(/('|(\\')|(;)|(\-\-)|(\/\*)|(\*\/)|(\|)|(\*)|(%)|(\+)|(\=)|(\<)|(\>)|(\[)|(\])|(\{)|(\})|(\()|(\))|(\^)|(\$)|(\!)|(\@)|(\#)|(\~)|(\`)/g, '')
    .trim();
};

// XSS prevention
export const sanitizeXSS = (input: string): string => {
  if (typeof input !== 'string') return '';
  
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .replace(/&/g, '&amp;');
};

// File upload validation
export const validateFile = (
  file: File,
  options: {
    maxSize?: number;
    allowedTypes?: string[];
    allowedExtensions?: string[];
  } = {}
): ValidationResult => {
  const errors: string[] = [];
  
  if (options.maxSize && file.size > options.maxSize) {
    errors.push(`File size must be less than ${options.maxSize / 1024 / 1024}MB`);
  }
  
  if (options.allowedTypes && !options.allowedTypes.includes(file.type)) {
    errors.push(`File type ${file.type} is not allowed`);
  }
  
  if (options.allowedExtensions) {
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!extension || !options.allowedExtensions.includes(extension)) {
      errors.push(`File extension .${extension} is not allowed`);
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    sanitizedValue: file
  };
};

// Generic validator function
export const validateField = (value: any, rules: ValidationRule): ValidationResult => {
  const errors: string[] = [];
  let sanitizedValue = value;
  
  if (rules.type) {
    switch (rules.type) {
      case 'string':
        if (typeof value !== 'string') {
          errors.push('Value must be a string');
        }
        break;
      case 'number':
        if (!validateNumber(value)) {
          errors.push('Value must be a valid number');
        } else {
          sanitizedValue = Number(value);
        }
        break;
      case 'email':
        if (typeof value !== 'string' || !validateEmailEnhanced(value)) {
          errors.push('Value must be a valid email address');
        }
        break;
      case 'url':
        if (typeof value !== 'string' || !validateURLEnhanced(value)) {
          errors.push('Value must be a valid URL');
        }
        break;
      case 'phone':
        if (typeof value !== 'string' || !validatePhoneNumberEnhanced(value)) {
          errors.push('Value must be a valid phone number');
        }
        break;
      case 'date':
        if (!validateDate(value)) {
          errors.push('Value must be a valid date');
        }
        break;
      case 'boolean':
        if (typeof value !== 'boolean') {
          errors.push('Value must be a boolean');
        }
        break;
    }
  }
  
  if (rules.required && (value === null || value === undefined || value === '')) {
    errors.push('This field is required');
  }
  
  if (typeof value === 'string') {
    if (rules.minLength && value.length < rules.minLength) {
      errors.push(`Minimum length is ${rules.minLength} characters`);
    }
    if (rules.maxLength && value.length > rules.maxLength) {
      errors.push(`Maximum length is ${rules.maxLength} characters`);
    }
  }
  
  if (rules.pattern && typeof value === 'string' && !rules.pattern.test(value)) {
    errors.push('Value does not match required pattern');
  }
  
  if (rules.custom) {
    const customResult = rules.custom(value);
    if (customResult !== true) {
      errors.push(typeof customResult === 'string' ? customResult : 'Custom validation failed');
    }
  }
  
  if (rules.sanitize && typeof value === 'string') {
    sanitizedValue = sanitizeString(value);
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    sanitizedValue
  };
};

// Validate object against schema
export const validateObject = (data: any, schema: ValidationSchema): ValidationResult => {
  const errors: string[] = [];
  const sanitizedData: any = {};
  
  for (const [field, rules] of Object.entries(schema)) {
    const result = validateField(data[field], rules);
    
    if (!result.isValid) {
      errors.push(...result.errors.map(error => `${field}: ${error}`));
    }
    
    sanitizedData[field] = result.sanitizedValue !== undefined ? result.sanitizedValue : data[field];
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    sanitizedValue: sanitizedData
  };
};

// Common validation schemas
export const commonSchemas = {
  email: {
    type: 'email' as const,
    required: true,
    sanitize: true
  },
  
  password: {
    type: 'string' as const,
    required: true,
    minLength: 8,
    custom: (value: string) => {
      const result = validatePasswordEnhanced(value);
      return result.isValid || result.errors[0];
    }
  },
  
  name: {
    type: 'string' as const,
    required: true,
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-Z\s'-]+$/,
    sanitize: true
  },
  
  phone: {
    type: 'phone' as const,
    required: false,
    sanitize: true
  },
  
  url: {
    type: 'url' as const,
    required: false,
    sanitize: true
  },
  
  date: {
    type: 'date' as const,
    required: true
  },
  
  number: {
    type: 'number' as const,
    required: true,
    custom: (value: any) => validateNumber(value, 0)
  }
};

// User registration schema
export const userRegistrationSchema: ValidationSchema = {
  email: commonSchemas.email,
  password: commonSchemas.password,
  firstName: commonSchemas.name,
  lastName: commonSchemas.name,
  role: {
    type: 'string' as const,
    required: true,
    pattern: /^(student|professor|admin)$/
  }
};

// User profile update schema
export const userProfileSchema: ValidationSchema = {
  firstName: commonSchemas.name,
  lastName: commonSchemas.name,
  email: commonSchemas.email,
  phone: commonSchemas.phone,
  bio: {
    type: 'string' as const,
    required: false,
    maxLength: 500,
    sanitize: true
  },
  universityId: {
    type: 'string' as const,
    required: false,
    maxLength: 20,
    sanitize: true
  }
};

// Course schema
export const courseSchema: ValidationSchema = {
  courseCode: {
    type: 'string' as const,
    required: true,
    minLength: 3,
    maxLength: 10,
    pattern: /^[A-Z0-9]+$/,
    sanitize: true
  },
  courseName: {
    type: 'string' as const,
    required: true,
    minLength: 5,
    maxLength: 100,
    sanitize: true
  },
  description: {
    type: 'string' as const,
    required: false,
    maxLength: 1000,
    sanitize: true
  },
  credits: {
    type: 'number' as const,
    required: true,
    custom: (value: any) => validateNumber(value, 1, 6)
  }
};

// Attendance schema
export const attendanceSchema: ValidationSchema = {
  sessionId: {
    type: 'string' as const,
    required: true,
    sanitize: true
  },
  status: {
    type: 'string' as const,
    required: true,
    pattern: /^(PRESENT|ABSENT|LATE|EXCUSED)$/
  }
};

// Chatbot message schema
export const chatbotMessageSchema: ValidationSchema = {
  message: {
    type: 'string' as const,
    required: true,
    minLength: 1,
    maxLength: 1000,
    sanitize: true
  },
  sessionId: {
    type: 'number' as const,
    required: false
  },
  language: {
    type: 'string' as const,
    required: false,
    pattern: /^[a-z]{2}(-[A-Z]{2})?$/
  }
};

// Validation middleware for Express
export const createValidationMiddleware = (schema: ValidationSchema) => {
  return (req: any, res: any, next: any) => {
    const result = validateObject(req.body, schema);
    
    if (!result.isValid) {
      const error = createValidationError('Validation failed', { errors: result.errors });
      return next(error);
    }
    
    req.body = result.sanitizedValue;
    next();
  };
};

// Real-time validation for forms
export const createFormValidator = (schema: ValidationSchema) => {
  return (data: any) => {
    const result = validateObject(data, schema);
    return {
      isValid: result.isValid,
      errors: result.errors.reduce((acc, error) => {
        const [field, message] = error.split(': ');
        if (!acc[field]) acc[field] = [];
        acc[field].push(message);
        return acc;
      }, {} as Record<string, string[]>),
      sanitizedData: result.sanitizedValue
    };
  };
};

export default validationMiddleware;
