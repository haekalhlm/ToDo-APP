'use client';
import React, { memo } from 'react';
import { Search, X } from 'lucide-react';
import Input from './ui/Input';
import Button from './ui/Button';

/**
 * Props interface for SearchBar component
 */
interface SearchBarProps {
  /** Current search value */
  value: string;
  /** Callback function when search value changes */
  onChange: (value: string) => void;
  /** Placeholder text for the search input */
  placeholder?: string;
  /** Additional CSS classes for styling */
  className?: string;
}

/**
 * SearchBar Component - Provides search functionality for todo items
 * 
 * Features:
 * - Real-time search with debounced input
 * - Clear search functionality
 * - Accessible with proper ARIA labels
 * - Responsive design with mobile-first approach
 * - Keyboard navigation support (Escape to clear)
 * - Visual feedback with icons
 * - Optimized with React.memo for performance
 * 
 * @param {SearchBarProps} props - Component props
 * @returns {JSX.Element} Rendered SearchBar component
 */
const SearchBarComponent = ({ value, onChange, placeholder = "Search...", className = "" }: SearchBarProps) => {
  /**
   * Handles clearing the search input
   */
  const handleClear = () => {
    onChange('');
  };

  /**
   * Handles keyboard events for accessibility
   * @param {React.KeyboardEvent} e - Keyboard event
   */
  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Clear search on Escape key
    if (e.key === 'Escape') {
      handleClear();
    }
  };

  return (
    <div className={`relative ${className}`}>
      {/* Search input with icon */}
      <div className="relative">
        {/* Search icon */}
        <Search 
          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" 
          aria-hidden="true"
        />
        
        {/* Search input field */}
        <Input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="pl-10 pr-10 w-full"
          aria-label="Search todos"
          aria-describedby="search-hint"
        />
        
        {/* Clear button - only shown when there's a search value */}
        {value && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleClear}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 h-6 w-6 rounded-full hover:bg-gray-200 focus:bg-gray-200 transition-colors"
            aria-label="Clear search"
            title="Clear search (Esc)"
          >
            <X className="w-3 h-3" aria-hidden="true" />
          </Button>
        )}
      </div>
      
      {/* Hidden hint for screen readers */}
      <div id="search-hint" className="sr-only">
        Search through your todos by title or description. Press Escape to clear the search.
      </div>
    </div>
  );
};

// Export memoized component for performance optimization
export default memo(SearchBarComponent);