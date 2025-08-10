import { TodoStatus } from '@prisma/client';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings?: string[];
}

export interface ValidationRule<T = any> {
  name: string;
  validator: (value: T) => boolean;
  message: string;
  severity?: 'error' | 'warning';
}

// Common validation rules
export const validationRules = {
  required: <T>(fieldName: string): ValidationRule<T> => ({
    name: 'required',
    validator: (value: T) => {
      if (typeof value === 'string') {
        return value.trim().length > 0;
      }
      return value !== null && value !== undefined;
    },
    message: `${fieldName} is required`,
  }),

  minLength: (min: number, fieldName: string): ValidationRule<string> => ({
    name: 'minLength',
    validator: (value: string) => value.trim().length >= min,
    message: `${fieldName} must be at least ${min} characters long`,
  }),

  maxLength: (max: number, fieldName: string): ValidationRule<string> => ({
    name: 'maxLength',
    validator: (value: string) => value.length <= max,
    message: `${fieldName} must be ${max} characters or less`,
  }),

  noHtml: (fieldName: string): ValidationRule<string> => ({
    name: 'noHtml',
    validator: (value: string) => !/<[^>]*>/g.test(value),
    message: `${fieldName} cannot contain HTML tags`,
  }),

  noScript: (fieldName: string): ValidationRule<string> => ({
    name: 'noScript',
    validator: (value: string) => 
      !value.toLowerCase().includes('<script') && 
      !value.toLowerCase().includes('</script') &&
      !value.toLowerCase().includes('javascript:') &&
      !value.toLowerCase().includes('onclick=') &&
      !value.toLowerCase().includes('onerror='),
    message: `${fieldName} contains potentially unsafe content`,
  }),

  validStatus: (): ValidationRule<TodoStatus> => ({
    name: 'validStatus',
    validator: (value: TodoStatus) => 
      Object.values(TodoStatus).includes(value),
    message: 'Invalid status value',
  }),

  noSpecialChars: (fieldName: string): ValidationRule<string> => ({
    name: 'noSpecialChars',
    validator: (value: string) => !/[<>]/.test(value),
    message: `${fieldName} cannot contain < or > characters`,
  }),

  wordCount: (max: number, fieldName: string): ValidationRule<string> => ({
    name: 'wordCount',
    validator: (value: string) => {
      const words = value.trim().split(/\s+/).filter(word => word.length > 0);
      return words.length <= max;
    },
    message: `${fieldName} must be ${max} words or less`,
    severity: 'warning' as const,
  }),

  profanityCheck: (fieldName: string): ValidationRule<string> => ({
    name: 'profanityCheck',
    validator: (value: string) => {
      // Basic profanity check - in a real app, use a proper library
      const profanityWords = ['spam', 'test123']; // Add actual words as needed
      const lowerValue = value.toLowerCase();
      return !profanityWords.some(word => lowerValue.includes(word));
    },
    message: `${fieldName} contains inappropriate content`,
    severity: 'warning' as const,
  }),
};

// Validator class for complex validation scenarios
export class Validator<T = any> {
  private rules: ValidationRule<T>[] = [];

  addRule(rule: ValidationRule<T>): this {
    this.rules.push(rule);
    return this;
  }

  addRules(rules: ValidationRule<T>[]): this {
    this.rules.push(...rules);
    return this;
  }

  validate(value: T): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    for (const rule of this.rules) {
      try {
        if (!rule.validator(value)) {
          if (rule.severity === 'warning') {
            warnings.push(rule.message);
          } else {
            errors.push(rule.message);
          }
        }
      } catch (error) {
        console.error(`Validation rule "${rule.name}" failed:`, error);
        errors.push(`Validation error in ${rule.name}`);
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings: warnings.length > 0 ? warnings : undefined,
    };
  }

  static create<T>(): Validator<T> {
    return new Validator<T>();
  }
}

// Pre-configured validators for common use cases
export const todoValidators = {
  title: Validator.create<string>()
    .addRules([
      validationRules.required('Title'),
      validationRules.minLength(3, 'Title'),
      validationRules.maxLength(100, 'Title'),
      validationRules.noSpecialChars('Title'),
      validationRules.noScript('Title'),
      validationRules.wordCount(20, 'Title'),
    ]),

  description: Validator.create<string>()
    .addRules([
      validationRules.maxLength(500, 'Description'),
      validationRules.noScript('Description'),
      validationRules.wordCount(100, 'Description'),
      validationRules.profanityCheck('Description'),
    ]),

  status: Validator.create<TodoStatus>()
    .addRule(validationRules.validStatus()),
};

// Utility functions for common validation patterns
export function validateTodoData(data: {
  title: string;
  description?: string;
  status: TodoStatus;
}): {
  isValid: boolean;
  errors: Record<string, string[]>;
  warnings: Record<string, string[]>;
} {
  const titleResult = todoValidators.title.validate(data.title);
  const descriptionResult = data.description 
    ? todoValidators.description.validate(data.description)
    : { isValid: true, errors: [], warnings: [] };
  const statusResult = todoValidators.status.validate(data.status);

  const errors: Record<string, string[]> = {};
  const warnings: Record<string, string[]> = {};

  if (!titleResult.isValid) {
    errors.title = titleResult.errors;
  }
  if (titleResult.warnings?.length) {
    warnings.title = titleResult.warnings;
  }

  if (!descriptionResult.isValid) {
    errors.description = descriptionResult.errors;
  }
  if (descriptionResult.warnings?.length) {
    warnings.description = descriptionResult.warnings;
  }

  if (!statusResult.isValid) {
    errors.status = statusResult.errors;
  }
  if (statusResult.warnings?.length) {
    warnings.status = statusResult.warnings;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    warnings,
  };
}

// Sanitization functions
export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove < and > characters
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, ''); // Remove event handlers
}

export function sanitizeTodoData(data: {
  title: string;
  description?: string;
  status: TodoStatus;
}): typeof data {
  return {
    title: sanitizeInput(data.title),
    description: data.description ? sanitizeInput(data.description) : data.description,
    status: data.status,
  };
}

// Real-time validation hook helper
export function createRealTimeValidator<T>(
  validator: Validator<T>,
  debounceMs: number = 300
) {
  let timeoutId: NodeJS.Timeout;

  return (value: T, callback: (result: ValidationResult) => void) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      const result = validator.validate(value);
      callback(result);
    }, debounceMs);
  };
}

export default {
  Validator,
  validationRules,
  todoValidators,
  validateTodoData,
  sanitizeInput,
  sanitizeTodoData,
  createRealTimeValidator,
};