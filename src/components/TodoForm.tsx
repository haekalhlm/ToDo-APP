'use client';

import React from 'react';
import { useState, useEffect } from 'react';
import { TodoStatus } from '@prisma/client';
import Button from './ui/Button';
import Input from './ui/Input';
import Modal from './ui/Modal';

/**
 * Todo interface matching the database schema
 * @interface Todo
 */
interface Todo {
  id: string;
  title: string;
  description: string | null;
  status: TodoStatus;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Form data structure for todo creation/editing
 * @interface TodoFormData
 */
interface TodoFormData {
  title: string;
  description: string;
  status: TodoStatus;
}

/**
 * Props interface for TodoForm component
 * @interface TodoFormProps
 * @property {boolean} isOpen - Controls modal visibility
 * @property {function} onClose - Callback when modal is closed
 * @property {function} onSubmit - Callback when form is submitted with valid data
 * @property {Todo} todo - Optional todo item for editing (null for creation)
 * @property {boolean} isLoading - Loading state for form submission
 */
interface TodoFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: TodoFormData) => Promise<void>;
  todo?: Todo | null;
  isLoading?: boolean;
}

/**
 * Form validation errors structure
 * @interface FormErrors
 */
interface FormErrors {
  title?: string;
  description?: string;
  status?: string;
}

/**
 * TodoForm Component - Modal form for creating and editing todos
 * 
 * Features:
 * - Create new todos or edit existing ones
 * - Real-time validation with error messages
 * - Keyboard shortcuts (Ctrl/Cmd + Enter to submit)
 * - Accessibility support with proper ARIA labels
 * - Character count for description field
 * - Responsive design with mobile-friendly layout
 * - Loading states and disabled states during submission
 * 
 * @param {TodoFormProps} props - Component props
 * @returns {JSX.Element} Rendered TodoForm component
 */
export function TodoForm({ isOpen, onClose, onSubmit, todo, isLoading = false }: TodoFormProps) {
  // Form data state with default values
  const [formData, setFormData] = useState<TodoFormData>({
    title: '',
    description: '',
    status: TodoStatus.todo,
  });
  
  // Validation errors state
  const [errors, setErrors] = useState<FormErrors>({});
  
  // Track which fields have been touched for validation display
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Determine if we're in edit mode based on todo prop
  const isEditMode = !!todo;

  /**
   * Reset form when modal opens/closes or todo changes
   * This effect handles both creation (empty form) and editing (pre-filled form)
   */
  useEffect(() => {
    if (isOpen) {
      if (todo) {
        // Pre-fill form for editing
        setFormData({
          title: todo.title,
          description: todo.description || '',
          status: todo.status,
        });
      } else {
        // Reset form for creation
        setFormData({
          title: '',
          description: '',
          status: TodoStatus.todo,
        });
      }
      // Clear validation state
      setErrors({});
      setTouched({});
    }
  }, [isOpen, todo]);

  /**
   * Validate individual form fields
   * @param {string} name - Field name to validate
   * @param {string} value - Field value to validate
   * @returns {string | undefined} Error message or undefined if valid
   */
  const validateField = (name: string, value: string): string | undefined => {
    switch (name) {
      case 'title':
        if (!value.trim()) {
          return 'Title is required';
        }
        if (value.trim().length < 3) {
          return 'Title must be at least 3 characters long';
        }
        if (value.length > 100) {
          return 'Title must be 100 characters or less';
        }
        // Security: Check for potentially harmful characters
        if (value.includes('<') || value.includes('>')) {
          return 'Title cannot contain < or > characters';
        }
        break;
      case 'description':
        if (value.length > 500) {
          return 'Description must be 500 characters or less';
        }
        // Security: Basic XSS prevention
        if (value.includes('<script') || value.includes('</script')) {
          return 'Description contains invalid content';
        }
        break;
      default:
        break;
    }
    return undefined;
  };

  /**
   * Validate entire form and return validation status
   * @returns {boolean} True if form is valid, false otherwise
   */
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    
    // Validate title field
    const titleError = validateField('title', formData.title);
    if (titleError) newErrors.title = titleError;

    // Validate description field
    const descriptionError = validateField('description', formData.description);
    if (descriptionError) newErrors.description = descriptionError;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Handle input field changes with real-time error clearing
   * @param {string} name - Field name
   * @param {string} value - New field value
   */
  const handleInputChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing to provide immediate feedback
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  /**
   * Handle input field blur events for validation
   * @param {string} name - Field name that lost focus
   */
  const handleInputBlur = (name: string) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    
    // Validate field on blur for immediate feedback
    const error = validateField(name, formData[name as keyof TodoFormData] as string);
    if (error) {
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  /**
   * Handle form submission with validation
   * @param {React.FormEvent} e - Form submit event
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Mark all fields as touched to show validation errors
    setTouched({
      title: true,
      description: true,
      status: true,
    });

    // Validate form before submission
    if (!validateForm()) {
      return;
    }

    try {
      await onSubmit(formData);
      onClose(); // Close modal on successful submission
    } catch (error) {
      // Error handling is delegated to the parent component
      console.error('Form submission error:', error);
    }
  };

  /**
   * Handle keyboard shortcuts for better UX
   * @param {React.KeyboardEvent} e - Keyboard event
   */
  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Ctrl/Cmd + Enter to submit form quickly
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  /**
   * Handle modal close with loading state check
   * Prevents closing during form submission
   */
  const handleClose = () => {
    if (!isLoading) {
      onClose();
    }
  };

  // Status options for the select dropdown
  const statusOptions = [
    { value: TodoStatus.todo, label: 'To Do' },
    { value: TodoStatus.in_progress, label: 'In Progress' },
    { value: TodoStatus.done, label: 'Done' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditMode ? 'Edit Todo' : 'Create New Todo'}
      size="md"
      closeOnEscape={true}
      closeOnBackdrop={true}
    >
      <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="space-y-4" noValidate>
        {/* Screen reader instructions for keyboard shortcuts */}
        <div className="sr-only">
          <p>Use Ctrl+Enter or Cmd+Enter to quickly submit the form</p>
        </div>
        
        {/* Title field with validation */}
        <Input
          label="Title"
          value={formData.title}
          onChange={(e) => handleInputChange('title', e.target.value)}
          onBlur={() => handleInputBlur('title')}
          placeholder="Enter todo title..."
          error={touched.title ? errors.title : undefined}
          disabled={isLoading}
          required
        />

        {/* Description field with character count and validation */}
        <div className="space-y-1">
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            id="description"
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            onBlur={() => handleInputBlur('description')}
            placeholder="Enter todo description (optional)..."
            rows={4}
            disabled={isLoading}
            aria-describedby="description-help description-count"
            className={`block w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 text-gray-900 focus-ring resize-none transition-colors ${
              touched.description && errors.description
                ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                : 'border-gray-300'
            } ${isLoading ? 'bg-gray-50 cursor-not-allowed' : ''}`}
          />
          {/* Validation error message */}
          {touched.description && errors.description && (
            <p className="text-sm text-red-600" role="alert" aria-live="polite">
              {errors.description}
            </p>
          )}
          {/* Character count indicator */}
          <p id="description-count" className="text-sm text-gray-500" aria-live="polite">
            {formData.description.length}/500 characters
          </p>
          {/* Screen reader help text */}
          <p id="description-help" className="sr-only">
            Optional description for your todo item, maximum 500 characters
          </p>
        </div>

        {/* Status selection field */}
        <div className="space-y-1">
          <label htmlFor="status" className="block text-sm font-medium text-gray-700">
            Status
          </label>
          <select
            id="status"
            value={formData.status}
            onChange={(e) => handleInputChange('status', e.target.value)}
            disabled={isLoading}
            aria-describedby="status-help"
            className={`block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-gray-900 focus-ring transition-colors ${
              isLoading ? 'bg-gray-50 cursor-not-allowed' : ''
            }`}
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {/* Screen reader help text */}
          <p id="status-help" className="sr-only">
            Select the current status of your todo item
          </p>
        </div>

        {/* Form action buttons and keyboard shortcut hint */}
        <div className="space-y-3 pt-4 border-t border-gray-200">
          <div className="flex gap-3 justify-end">
            {/* Cancel button */}
            <Button
              type="button"
              variant="secondary"
              onClick={handleClose}
              disabled={isLoading}
              className="button-press"
            >
              Cancel
            </Button>
            {/* Submit button with dynamic text and loading state */}
            <Button
              type="submit"
              variant="primary"
              loading={isLoading}
              disabled={isLoading}
              className="button-press"
            >
              {isEditMode ? 'Update Todo' : 'Create Todo'}
            </Button>
          </div>
          {/* Keyboard shortcut hint */}
          <p className="text-xs text-gray-500 text-center">
            Press <kbd className="px-1 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs">Ctrl+Enter</kbd> or <kbd className="px-1 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs">⌘+Enter</kbd> to submit quickly
          </p>
        </div>
      </form>
    </Modal>
  );
}