'use client';
import React from 'react';
import { useState } from 'react';
import { TodoStatus } from '@prisma/client';
import Badge from './ui/Badge';
import Button from './ui/Button';
import Modal from './ui/Modal';
import { Edit, Trash2 } from 'lucide-react';

interface Todo {
  id: string;
  title: string;
  description: string | null;
  status: TodoStatus;
  createdAt: Date;
  updatedAt: Date;
}

interface TodoCardProps {
  todo: Todo;
  onEdit: (todo: Todo) => void;
  onDelete: (id: string) => void;
  isDeleting?: boolean;
}

export function TodoCard({ todo, onEdit, onDelete, isDeleting = false }: TodoCardProps) {
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleEdit = () => {
    onEdit(todo);
  };

  const handleDeleteClick = () => {
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = () => {
    onDelete(todo.id);
    setShowDeleteModal(false);
  };

  const handleDeleteCancel = () => {
    setShowDeleteModal(false);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date));
  };

  return (
    <>
      <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow duration-200">
        {/* Header with title and status */}
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-900 flex-1 mr-3 break-words">
            {todo.title}
          </h3>
          <Badge status={todo.status} />
        </div>

        {/* Description */}
        {todo.description && (
          <p className="text-gray-600 mb-4 break-words leading-relaxed">
            {todo.description}
          </p>
        )}

        {/* Metadata */}
        <div className="text-sm text-gray-500 mb-4 space-y-1">
          <div>Created: {formatDate(todo.createdAt)}</div>
          {todo.updatedAt.getTime() !== todo.createdAt.getTime() && (
            <div>Updated: {formatDate(todo.updatedAt)}</div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 pt-3 border-t border-gray-100">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleEdit}
            className="flex items-center gap-2 flex-1 sm:flex-none"
            disabled={isDeleting}
          >
            <Edit className="w-4 h-4" />
            <span className="sm:inline">Edit</span>
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={handleDeleteClick}
            className="flex items-center gap-2 flex-1 sm:flex-none"
            disabled={isDeleting}
            loading={isDeleting}
          >
            <Trash2 className="w-4 h-4" />
            <span className="sm:inline">Delete</span>
          </Button>
        </div>
      </div>

      {/* Delete confirmation modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={handleDeleteCancel}
        title="Delete Todo"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Are you sure you want to delete "{todo.title}"? This action cannot be undone.
          </p>
          <div className="flex gap-3 justify-end">
            <Button
              variant="secondary"
              onClick={handleDeleteCancel}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDeleteConfirm}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}