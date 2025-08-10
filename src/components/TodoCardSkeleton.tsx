import React from 'react';

interface TodoCardSkeletonProps {
  count?: number;
}

const TodoCardSkeleton: React.FC<TodoCardSkeletonProps> = ({ count = 6 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm animate-pulse"
        >
          {/* Status badge skeleton */}
          <div className="flex items-center justify-between mb-4">
            <div className="h-6 w-20 bg-gray-200 rounded-full"></div>
            <div className="flex space-x-2">
              <div className="h-8 w-8 bg-gray-200 rounded"></div>
              <div className="h-8 w-8 bg-gray-200 rounded"></div>
            </div>
          </div>

          {/* Title skeleton */}
          <div className="mb-3">
            <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
          </div>

          {/* Description skeleton */}
          <div className="mb-4">
            <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>

          {/* Date skeleton */}
          <div className="flex items-center justify-between text-sm">
            <div className="h-4 w-24 bg-gray-200 rounded"></div>
            <div className="h-4 w-20 bg-gray-200 rounded"></div>
          </div>
        </div>
      ))}
    </>
  );
};

export default TodoCardSkeleton;