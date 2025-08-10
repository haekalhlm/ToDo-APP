'use client';

import React, { memo } from 'react';
import { TodoStatus } from '@prisma/client';
import Button from './ui/Button';

/**
 * Props interface for FilterBar component
 */
interface FilterBarProps {
  /** Currently active filter (todo status or 'all') */
  activeFilter: TodoStatus | 'all';
  /** Callback function when filter changes */
  onFilterChange: (filter: TodoStatus | 'all') => void;
  /** Additional CSS classes for styling */
  className?: string;
}

/**
 * FilterBar Component - Provides status-based filtering for todo items
 * 
 * Features:
 * - Responsive design with mobile-first approach
 * - Accessible with proper ARIA labels and roles
 * - Visual feedback for active filters
 * - Clear filters functionality
 * - Keyboard navigation support
 * - Optimized with React.memo for performance
 * 
 * @param {FilterBarProps} props - Component props
 * @returns {JSX.Element} Rendered FilterBar component
 */
const FilterBarComponent = ({ activeFilter, onFilterChange, className = "" }: FilterBarProps) => {
  // Define available filter options with their display labels
  const filters = [
    { key: 'all' as const, label: 'All', count: null },
    { key: 'todo' as TodoStatus, label: 'To Do', count: null },
    { key: 'in_progress' as TodoStatus, label: 'In Progress', count: null },
    { key: 'done' as TodoStatus, label: 'Done', count: null },
  ];

  /**
   * Handles clearing all filters by setting to 'all'
   */
  const handleClearFilters = () => {
    onFilterChange('all');
  };

  return (
    <div className={`space-y-3 sm:space-y-0 sm:flex sm:flex-wrap sm:items-center sm:gap-2 ${className}`}>
      {/* Filter label for accessibility */}
      <span className="text-sm font-medium text-gray-700 sm:mr-2" id="filter-label">
        Filter by status:
      </span>
      
      {/* Filter buttons group */}
      <div 
        className="flex flex-wrap gap-2" 
        role="group" 
        aria-labelledby="filter-label"
        aria-describedby="filter-hint"
      >
        {filters.map((filter) => (
          <Button
            key={filter.key}
            variant={activeFilter === filter.key ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => onFilterChange(filter.key)}
            className={`
              transition-all duration-200 button-press focus-ring
              ${activeFilter === filter.key 
                ? 'ring-2 ring-blue-500 ring-offset-1 transform scale-105' 
                : 'hover:bg-gray-100 hover:scale-105'
              }
            `}
            // Accessibility: Indicate pressed state for screen readers
            aria-pressed={activeFilter === filter.key}
            aria-label={`Filter by ${filter.label} status${activeFilter === filter.key ? ' (currently active)' : ''}`}
          >
            {filter.label}
          </Button>
        ))}
      </div>

      {/* Clear filters button - only shown when a specific filter is active */}
      {activeFilter !== 'all' && (
        <Button
          variant="secondary"
          size="sm"
          onClick={handleClearFilters}
          className="sm:ml-2 text-gray-600 hover:text-gray-800 button-press focus-ring transition-all duration-200"
          aria-label="Clear all filters"
        >
          Clear filters
        </Button>
      )}
      
      {/* Hidden hint for screen readers */}
      <div id="filter-hint" className="sr-only">
        Use these buttons to filter todos by their completion status
      </div>
    </div>
  );
};

// Export memoized component for performance optimization
export default memo(FilterBarComponent);