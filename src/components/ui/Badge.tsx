import React, { memo } from 'react';
import { clsx } from 'clsx';
import { TodoStatus } from '@prisma/client';

interface BadgeProps {
  status: TodoStatus;
  size?: 'sm' | 'md';
}

const BadgeComponent = ({ status, size = 'md' }: BadgeProps) => {
  const baseClasses = 'inline-flex items-center font-medium rounded-full';
  
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm'
  };

  const statusClasses = {
    todo: 'bg-gray-100 text-gray-800',
    in_progress: 'bg-yellow-100 text-yellow-800',
    done: 'bg-green-100 text-green-800'
  };

  const statusLabels = {
    todo: 'To Do',
    in_progress: 'In Progress',
    done: 'Done'
  };

  return (
    <span
      className={clsx(
        baseClasses,
        sizeClasses[size],
        statusClasses[status]
      )}
    >
      {statusLabels[status]}
    </span>
  );
};

export default memo(BadgeComponent);