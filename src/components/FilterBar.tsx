'use client';

import React from 'react';
import { TodoStatus } from '@prisma/client';
import Button from './ui/Button';
import Badge from './ui/Badge';

interface FilterBarProps {
  activeFilter: TodoStatus | 'all';
  onFilterChange: (filter: TodoStatus | 'all') => void;
  className?: string;
}

const FilterBar: React.FC<FilterBarProps> = ({
  activeFilter,
  onFilterChange,
  className = ""
}) => {
  const filters = [
    { key: 'all' as const, label: 'All', count: null },
    { key: 'todo' as TodoStatus, label: 'To Do', count: null },
    { key: 'in_progress' as TodoStatus, label: 'In Progress', count: null },
    { key: 'done' as TodoStatus, label: 'Done', count: null },
  ];

  const handleClearFilters = () => {
    onFilterChange('all');
  };

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span className="text-sm font-medium text-gray-700 mr-2">Filter by status:</span>
      
      <div className="flex flex-wrap gap-2">
        {filters.map((filter) => (
          <Button
            key={filter.key}
            variant={activeFilter === filter.key ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => onFilterChange(filter.key)}
            className={`
              transition-all duration-200
              ${activeFilter === filter.key 
                ? 'ring-2 ring-blue-500 ring-offset-1' 
                : 'hover:bg-gray-100'
              }
            `}
            aria-pressed={activeFilter === filter.key}
          >
            {filter.key === 'all' ? (
              filter.label
            ) : (
              <div className="flex items-center gap-2">
                <Badge status={filter.key} size="sm" />
                <span className="hidden sm:inline">{filter.label}</span>
              </div>
            )}
          </Button>
        ))}
      </div>

      {activeFilter !== 'all' && (
        <Button
          variant="secondary"
          size="sm"
          onClick={handleClearFilters}
          className="ml-2 text-gray-600 hover:text-gray-800"
          aria-label="Clear all filters"
        >
          Clear filters
        </Button>
      )}
    </div>
  );
};

export default FilterBar;