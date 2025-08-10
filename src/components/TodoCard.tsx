'use client';
import React, { memo } from 'react';
import { useState, useCallback } from 'react';
import { Todo } from '@/types/todo';
import Badge from './ui/Badge';
import Button from './ui/Button';
import Modal from './ui/Modal';
import { Edit, Trash2 } from 'lucide-react';

/**
 * Props interface for TodoCard component
 * @interface TodoCardProps
 * @property {Todo} todo - The todo item to display
 * @property {function} onEdit - Callback function when edit button is clicked
 * @property {function} onDelete - Callback function when delete is confirmed
 * @property {boolean} isDeleting - Optional loading state for delete operation
 */
interface TodoCardProps {
  todo: Todo;
  onEdit: (todo: Todo) => void;
  onDelete: (id: string) => void;
  isDeleting?: boolean;
}

/**
 * TodoCard Component - Displays a single todo item with edit/delete functionality
 * 
 * Features:
 * - Responsive design with mobile-first approach
 * - Keyboard navigation support (Enter to edit, Delete key to delete)
 * - Accessible with proper ARIA labels and roles
 * - Delete confirmation modal for safety
 * - Optimized with React.memo for performance
 * - Visual feedback with hover and focus states
 * 
 * @param {TodoCardProps} props - Component props
 * @returns {JSX.Element} Rendered TodoCard component
 */
const TodoCardComponent = ({ todo, onEdit, onDelete, isDeleting = false }: TodoCardProps) => {
  // State for controlling delete confirmation modal visibility
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  /**
   * Handle edit action - triggers the onEdit callback with current todo
   * Wrapped in useCallback for performance optimization
   */
  const handleEdit = useCallback(() => {
    onEdit(todo);
  }, [onEdit, todo]);

  /**
   * Handle delete button click - shows confirmation modal
   * Wrapped in useCallback for performance optimization
   */
  const handleDeleteClick = useCallback(() => {
    setShowDeleteModal(true);
  }, []);

  /**
   * Handle delete confirmation - triggers actual delete and closes modal
   * Wrapped in useCallback for performance optimization
   */
  const handleDeleteConfirm = useCallback(() => {
    onDelete(todo.id);
    setShowDeleteModal(false);
  }, [onDelete, todo.id]);

  /**
   * Handle delete cancellation - closes modal without deleting
   * Wrapped in useCallback for performance optimization
   */
  const handleDeleteCancel = useCallback(() => {
    setShowDeleteModal(false);
  }, []);

  /**
   * Handle keyboard navigation for accessibility
   * - Enter/Space: Edit todo
   * - Delete/Backspace: Delete todo
   * Wrapped in useCallback for performance optimization
   */
  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleEdit();
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      handleDeleteClick();
    }
  }, [handleEdit, handleDeleteClick]);

  /**
   * Format date for display using Intl.DateTimeFormat
   * Provides consistent, localized date formatting
   * Wrapped in useCallback for performance optimization
   */
  const formatDate = useCallback((date: Date | string) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date));
  }, []);

  return (
    <>
      {/* Main todo card container with accessibility and interaction support */}
      <div 
        className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-all duration-200 cardHover focus-ring cursor-pointer"
        tabIndex={0}
        role="article"
        aria-label={`Todo: ${todo.title}. Status: ${todo.status}. Press Enter to edit, Delete key to delete.`}
        onKeyDown={handleKeyDown}
        onClick={handleEdit}
      >
        {/* Header section with title and status badge */}
        <div className="flex items-start justify-between mb-3">
          {/* Todo title with responsive text wrapping */}
          <h3 className="text-lg font-semibold text-gray-900 flex-1 mr-3 break-words">
            {todo.title}
          </h3>
          {/* Status badge component */}
          <Badge status={todo.status} />
        </div>

        {/* Description section - only shown if description exists */}
        {todo.description && (
          <p className="text-gray-600 mb-4 break-words leading-relaxed">
            {todo.description}
          </p>
        )}

        {/* Metadata section with creation and update timestamps */}
        <div className="text-sm text-gray-500 mb-4 space-y-1">
          <div>Created: {formatDate(todo.createdAt)}</div>
          {/* Only show updated date if it's different from created date */}
          {new Date(todo.updatedAt).getTime() !== new Date(todo.createdAt).getTime() && (
            <div>Updated: {formatDate(todo.updatedAt)}</div>
          )}
        </div>

        {/* Action buttons section with edit and delete */}
        <div className="flex gap-2 pt-3 border-t border-gray-100">
          {/* Edit button with icon and responsive text */}
          <Button
            variant="secondary"
            size="sm"
            onClick={(e) => {
              e.stopPropagation(); // Prevent card click event
              handleEdit();
            }}
            className="flex items-center gap-2 flex-1 sm:flex-none button-press"
            disabled={isDeleting}
            aria-label={`Edit todo: ${todo.title}`}
          >
            <Edit className="w-4 h-4" aria-hidden="true" />
            <span className="sm:inline">Edit</span>
          </Button>
          
          {/* Delete button with icon, loading state, and responsive text */}
          <Button
            variant="danger"
            size="sm"
            onClick={(e) => {
              e.stopPropagation(); // Prevent card click event
              handleDeleteClick();
            }}
            className="flex items-center gap-2 flex-1 sm:flex-none button-press"
            disabled={isDeleting}
            loading={isDeleting}
            aria-label={`Delete todo: ${todo.title}`}
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span className="sm:inline">Delete</span>
          </Button>
        </div>
      </div>

      {/* Delete confirmation modal for safety */}
      <Modal
        isOpen={showDeleteModal}
        onClose={handleDeleteCancel}
        title="Delete Todo"
        size="sm"
        closeOnEscape={true}
        closeOnBackdrop={true}
      >
        <div className="space-y-4">
          {/* Confirmation message with todo title */}
          <p className="text-gray-600" id="delete-description">
            Are you sure you want to delete <strong>"{todo.title}"</strong>? This action cannot be undone.
          </p>
          
          {/* Modal action buttons */}
          <div className="flex gap-3 justify-end">
            <Button
              variant="secondary"
              onClick={handleDeleteCancel}
              className="button-press"
              aria-describedby="delete-description"
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDeleteConfirm}
              className="button-press"
              aria-describedby="delete-description"
              autoFocus
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

/**
 * Memoized TodoCard component with custom comparison function
 * 
 * Performance optimization that prevents unnecessary re-renders by comparing:
 * - Todo properties (id, title, description, status, updatedAt)
 * - Component props (isDeleting, onEdit, onDelete)
 * 
 * This ensures the component only re-renders when actual data changes,
 * improving performance in lists with many todo items.
 */
export const TodoCard = memo(TodoCardComponent, (prevProps, nextProps) => {
  return (
    prevProps.todo.id === nextProps.todo.id &&
    prevProps.todo.title === nextProps.todo.title &&
    prevProps.todo.description === nextProps.todo.description &&
    prevProps.todo.status === nextProps.todo.status &&
    new Date(prevProps.todo.updatedAt).getTime() === new Date(nextProps.todo.updatedAt).getTime() &&
    prevProps.isDeleting === nextProps.isDeleting &&
    prevProps.onEdit === nextProps.onEdit &&
    prevProps.onDelete === nextProps.onDelete
  );
});