'use client';

import React from 'react';
import { useState, useEffect } from 'react';
import { TodoStatus } from '@prisma/client';
import Button from './ui/Button';
import Input from './ui/Input';
import Modal from './ui/Modal';

interface Todo {
  id: string;
  title: string;
  description: string | null;
  status: TodoStatus;
  createdAt: Date;
  updatedAt: Date;
}

interface TodoFormData {
  title: string;
  description: string;
  status: TodoStatus;
}

interface TodoFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: TodoFormData) => Promise<void>;
  todo?: Todo | null;
  isLoading?: boolean;
}

interface FormErrors {
  title?: string;
  description?: string;
  status?: string;
}

export function TodoForm({ isOpen, onClose, onSubmit, todo, isLoading = false }: TodoFormProps) {
  const [formData, setFormData] = useState<TodoFormData>({
    title: '',
    description: '',
    status: TodoStatus.todo,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const isEditMode = !!todo;

  // Reset form when modal opens/closes or todo changes
  useEffect(() => {
    if (isOpen) {
      if (todo) {
        setFormData({
          title: todo.title,
          description: todo.description || '',
          status: todo.status,
        });
      } else {
        setFormData({
          title: '',
          description: '',
          status: TodoStatus.todo,
        });
      }
      setErrors({});
      setTouched({});
    }
  }, [isOpen, todo]);

  const validateField = (name: string, value: string): string | undefined => {
    switch (name) {
      case 'title':
        if (!value.trim()) {
          return 'Title is required';
        }
        if (value.length > 100) {
          return 'Title must be 100 characters or less';
        }
        break;
      case 'description':
        if (value.length > 500) {
          return 'Description must be 500 characters or less';
        }
        break;
      default:
        break;
    }
    return undefined;
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    
    // Validate title
    const titleError = validateField('title', formData.title);
    if (titleError) newErrors.title = titleError;

    // Validate description
    const descriptionError = validateField('description', formData.description);
    if (descriptionError) newErrors.description = descriptionError;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleInputBlur = (name: string) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    
    // Validate field on blur
    const error = validateField(name, formData[name as keyof TodoFormData] as string);
    if (error) {
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Mark all fields as touched
    setTouched({
      title: true,
      description: true,
      status: true,
    });

    if (!validateForm()) {
      return;
    }

    try {
      await onSubmit(formData);
      onClose();
    } catch (error) {
      // Error handling is done by the parent component
      console.error('Form submission error:', error);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      onClose();
    }
  };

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
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title field */}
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

        {/* Description field */}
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
            className={`block w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none ${
              touched.description && errors.description
                ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                : 'border-gray-300'
            } ${isLoading ? 'bg-gray-50 cursor-not-allowed' : ''}`}
          />
          {touched.description && errors.description && (
            <p className="text-sm text-red-600">{errors.description}</p>
          )}
          <p className="text-sm text-gray-500">
            {formData.description.length}/500 characters
          </p>
        </div>

        {/* Status field */}
        <div className="space-y-1">
          <label htmlFor="status" className="block text-sm font-medium text-gray-700">
            Status
          </label>
          <select
            id="status"
            value={formData.status}
            onChange={(e) => handleInputChange('status', e.target.value)}
            disabled={isLoading}
            className={`block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              isLoading ? 'bg-gray-50 cursor-not-allowed' : ''
            }`}
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Form actions */}
        <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={isLoading}
            disabled={isLoading}
          >
            {isEditMode ? 'Update Todo' : 'Create Todo'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}