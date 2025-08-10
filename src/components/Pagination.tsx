'use client';

import React, { memo, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from './ui/Button';

/**
 * Props interface for Pagination component
 */
interface PaginationProps {
  /** Current active page number (1-based) */
  currentPage: number;
  /** Total number of pages available */
  totalPages: number;
  /** Callback function when page changes */
  onPageChange: (page: number) => void;
  /** Total number of items (optional, for display) */
  totalItems?: number;
  /** Number of items per page (default: 10) */
  itemsPerPage?: number;
  /** Additional CSS classes for styling */
  className?: string;
}

/**
 * Pagination Component - Provides navigation between pages of content
 * 
 * Features:
 * - Smart page number display with ellipsis for large page counts
 * - Previous/Next navigation buttons
 * - Item range display (e.g., "Showing 1 to 10 of 25 results")
 * - Responsive design with mobile-first approach
 * - Accessible with proper ARIA labels and current page indication
 * - Keyboard navigation support
 * - Optimized with React.memo and useCallback for performance
 * - Auto-hide when only one page exists
 * 
 * @param {PaginationProps} props - Component props
 * @returns {JSX.Element | null} Rendered Pagination component or null if not needed
 */
const PaginationComponent = ({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  itemsPerPage = 10,
  className = ""
}: PaginationProps) => {
  // Don't render pagination if there's only one page or no pages
  if (totalPages <= 1) {
    return null;
  }

  // Check if we're on first or last page for button states
  const isFirstPage = currentPage === 1;
  const isLastPage = currentPage === totalPages;

  /**
   * Generate smart page numbers to display with ellipsis
   * Shows: [1] ... [current-1] [current] [current+1] ... [last]
   * @returns {Array<number | string>} Array of page numbers and ellipsis
   */
  const getPageNumbers = useCallback(() => {
    const pages: (number | string)[] = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      // Show all pages if total is small
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show first page
      pages.push(1);

      // Add ellipsis if there's a gap
      if (currentPage > 3) {
        pages.push('...');
      }

      // Show pages around current page
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) {
        if (i !== 1 && i !== totalPages) {
          pages.push(i);
        }
      }

      // Add ellipsis if there's a gap before last page
      if (currentPage < totalPages - 2) {
        pages.push('...');
      }

      // Show last page
      if (totalPages > 1) {
        pages.push(totalPages);
      }
    }

    return pages;
  }, [currentPage, totalPages]);

  const pageNumbers = getPageNumbers();

  /**
   * Handles navigation to previous page
   */
  const handlePrevious = useCallback(() => {
    if (!isFirstPage) {
      onPageChange(currentPage - 1);
    }
  }, [isFirstPage, onPageChange, currentPage]);

  /**
   * Handles navigation to next page
   */
  const handleNext = useCallback(() => {
    if (!isLastPage) {
      onPageChange(currentPage + 1);
    }
  }, [isLastPage, onPageChange, currentPage]);

  /**
   * Handles clicking on a specific page number
   * @param {number | string} page - Page number or ellipsis string
   */
  const handlePageClick = useCallback((page: number | string) => {
    if (typeof page === 'number' && page !== currentPage) {
      onPageChange(page);
    }
  }, [onPageChange, currentPage]);

  // Calculate item range for current page display
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems || 0);

  return (
    <div className={`flex flex-col sm:flex-row items-center justify-between gap-4 ${className}`}>
      {/* Items info - shows current range of displayed items */}
      {totalItems !== undefined && (
        <div className="text-sm text-gray-700 order-2 sm:order-1">
          Showing <span className="font-medium">{startItem}</span> to{' '}
          <span className="font-medium">{endItem}</span> of{' '}
          <span className="font-medium">{totalItems}</span> results
        </div>
      )}

      {/* Pagination controls */}
      <div className="flex items-center gap-1 order-1 sm:order-2">
        {/* Previous button */}
        <Button
          variant="secondary"
          size="sm"
          onClick={handlePrevious}
          disabled={isFirstPage}
          className="flex items-center gap-1 px-2 py-1"
          aria-label="Go to previous page"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Previous</span>
        </Button>

        {/* Page numbers with smart ellipsis display */}
        <div className="flex items-center gap-1 mx-2">
          {pageNumbers.map((page, index) => (
            <React.Fragment key={index}>
              {page === '...' ? (
                // Ellipsis indicator for skipped pages
                <span className="px-2 py-1 text-gray-500">...</span>
              ) : (
                // Individual page button
                <Button
                  variant={currentPage === page ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => handlePageClick(page)}
                  className={`
                    min-w-[2rem] px-2 py-1 text-sm
                    ${currentPage === page 
                      ? 'ring-2 ring-blue-500 ring-offset-1' 
                      : 'hover:bg-gray-100'
                    }
                  `}
                  aria-label={`Go to page ${page}`}
                  // Accessibility: Mark current page for screen readers
                  aria-current={currentPage === page ? 'page' : undefined}
                >
                  {page}
                </Button>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Next button */}
        <Button
          variant="secondary"
          size="sm"
          onClick={handleNext}
          disabled={isLastPage}
          className="flex items-center gap-1 px-2 py-1"
          aria-label="Go to next page"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

// Export memoized component for performance optimization
export default memo(PaginationComponent);