'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Modal from '@/components/ui/Modal';
import { TodoCard } from '@/components/TodoCard';
import { TodoForm } from '@/components/TodoForm';
import TodoCardSkeleton from '@/components/TodoCardSkeleton';
import SearchBar from '@/components/SearchBar';
import FilterBar from '@/components/FilterBar';
import Pagination from '@/components/Pagination';
import { useToastContext } from '@/components/ToastProvider';
import useDebounce from '@/hooks/useDebounce';
import useTodos from '@/hooks/useTodos';
import { TodoStatus } from '@prisma/client';
import { Plus } from 'lucide-react';

// Type for status filter that includes 'all' option
type StatusFilter = TodoStatus | 'all';

interface Todo {
  id: string;
  title: string;
  description: string | null;
  status: TodoStatus;
  createdAt: Date;
  updatedAt: Date;
}

export default function Home() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [isTodoFormOpen, setIsTodoFormOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingTodoId, setDeletingTodoId] = useState<string | null>(null);



  // URL state management for search, filter, and pagination
  const searchQuery = searchParams.get('search') || '';
  const statusFilter: StatusFilter = (searchParams.get('status') as StatusFilter) || 'all';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);
  const itemsPerPage = 10; // 10 todos per page as per PRD
  
  // Debounce search query
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  
  const { addToast } = useToastContext();

  // Function to update URL parameters
  const updateUrlParams = useCallback((updates: { search?: string; status?: string; page?: number }) => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (updates.search !== undefined) {
      if (updates.search) {
        params.set('search', updates.search);
      } else {
        params.delete('search');
      }
    }
    
    if (updates.status !== undefined) {
      if (updates.status && updates.status !== 'all') {
        params.set('status', updates.status);
      } else {
        params.delete('status');
      }
    }
    
    if (updates.page !== undefined) {
      if (updates.page > 1) {
        params.set('page', updates.page.toString());
      } else {
        params.delete('page');
      }
    }
    
    const newUrl = params.toString() ? `?${params.toString()}` : '/';
    router.replace(newUrl, { scroll: false });
  }, [searchParams, router]);

  // Main todos hook for the application
  const {
    todos,
    loading,
    error,
    pagination,
    filters,
    fetchTodos,
    createTodo,
    updateTodo,
    deleteTodo,
    setPage,
    setFilters,
    clearError,
  } = useTodos({
    initialPage: currentPage,
    initialLimit: itemsPerPage,
    initialFilters: { 
      status: statusFilter === 'all' ? undefined : statusFilter, 
      search: debouncedSearchQuery 
    }
  });

  // Sync URL state with useTodos hook
  useEffect(() => {
    setFilters({
      status: statusFilter === 'all' ? undefined : statusFilter,
      search: debouncedSearchQuery
    });
  }, [debouncedSearchQuery, statusFilter, setFilters]);

  // Sync pagination with URL state
  useEffect(() => {
    setPage(currentPage);
  }, [currentPage, setPage]);

  // Reset to first page when search or filter changes (via URL update)
  useEffect(() => {
    if (currentPage > 1) {
      updateUrlParams({ page: 1 });
    }
  }, [debouncedSearchQuery, statusFilter]);

  // Todo handlers
  const handleCreateTodo = useCallback(() => {
    setEditingTodo(null);
    setIsTodoFormOpen(true);
  }, []);

  const handleEditTodo = useCallback((todo: Todo) => {
    setEditingTodo(todo);
    setIsTodoFormOpen(true);
  }, []);

  const handleDeleteTodo = useCallback(async (id: string) => {
    setDeletingTodoId(id);
    
    try {
      await deleteTodo(id);
      addToast({
        type: 'success',
        title: 'Todo Deleted',
        message: 'Todo has been successfully deleted.',
      });
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: 'Failed to delete todo. Please try again.',
      });
    } finally {
      setDeletingTodoId(null);
    }
  }, [deleteTodo, addToast]);

  const handleTodoSubmit = useCallback(async (data: { title: string; description: string; status: TodoStatus }) => {
    setIsSubmitting(true);
    
    try {
      if (editingTodo) {
        // Update existing todo
        await updateTodo(editingTodo.id, data);
        addToast({
          type: 'success',
          title: 'Todo Updated',
          message: 'Todo has been successfully updated.',
        });
      } else {
        // Create new todo
        await createTodo(data);
        addToast({
          type: 'success',
          title: 'Todo Created',
          message: 'New todo has been successfully created.',
        });
      }
      setIsTodoFormOpen(false);
      setEditingTodo(null);
    } catch (error) {
      addToast({
        type: 'error',
        title: editingTodo ? 'Update Failed' : 'Creation Failed',
        message: `Failed to ${editingTodo ? 'update' : 'create'} todo. Please try again.`,
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [editingTodo, updateTodo, createTodo, addToast]);

  const handleTodoFormClose = useCallback(() => {
    setIsTodoFormOpen(false);
    setEditingTodo(null);
  }, []);

  // Search and Filter handlers with URL state
  const handleSearchChange = useCallback((query: string) => {
    updateUrlParams({ search: query, page: 1 });
  }, [updateUrlParams]);

  const handleFilterChange = useCallback((filter: StatusFilter) => {
    updateUrlParams({ status: filter, page: 1 });
  }, [updateUrlParams]);

  const handlePageChange = useCallback((page: number) => {
    updateUrlParams({ page });
  }, [updateUrlParams]);

  // Show loading state if initial load
  if (loading && (!todos || todos.length === 0)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">Loading todos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Skip to main content link for accessibility */}
      <a 
        href="#main-content" 
        className="skip-link"
      >
        Skip to main content
      </a>

      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex-1 min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 truncate">
                Todo Application
              </h1>
              <p className="text-xs sm:text-sm text-gray-600 hidden sm:block">
                Manage your tasks efficiently
              </p>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <Button 
                variant="primary" 
                size="sm"
                onClick={handleCreateTodo}
                disabled={loading}
                className="button-press"
              >
                <Plus className="w-4 h-4 sm:mr-2" aria-hidden="true" />
                <span className="hidden sm:inline">Create Todo</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filter Bar */}
        <div className="bg-white rounded-lg shadow-sm border p-4 sm:p-6 mb-6 sm:mb-8 fadeIn">
          <div className="space-y-4 sm:space-y-6">
            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-gray-900 sm:hidden">Search & Filter</h2>
              <SearchBar
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search todos by title or description..."
                className="w-full"
              />
            </div>
            <FilterBar
              activeFilter={statusFilter}
              onFilterChange={handleFilterChange}
            />
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-8">
            <div className="flex items-start justify-between">
              <div className="flex items-start">
                <div className="text-red-600 mt-0.5">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">
                    Failed to load todos
                  </h3>
                  <p className="text-sm text-red-700 mt-1">
                    {error}
                  </p>
                  <p className="text-xs text-red-600 mt-2">
                    Please check your internet connection and try again.
                  </p>
                </div>
              </div>
              <div className="flex space-x-2">
                <Button 
                  variant="secondary" 
                  size="sm" 
                  onClick={() => {
                    clearError();
                    fetchTodos();
                  }}
                  disabled={loading}
                >
                  {loading ? 'Retrying...' : 'Retry'}
                </Button>
                <Button 
                  variant="secondary" 
                  size="sm" 
                  onClick={() => window.location.reload()}
                >
                  Refresh Page
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Todo List */}
        <div className="bg-white rounded-lg shadow-sm border">
          {/* List Header */}
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Your Todos
              </h2>
              <div className="text-sm text-gray-500">
                {pagination?.total || 0} total todos
              </div>
            </div>
          </div>

          {/* Todo Cards */}
          <div className="p-6">
            {/* Loading state for initial load */}
            {loading && (!todos || todos.length === 0) && !error ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <TodoCardSkeleton count={6} />
              </div>
            ) : (
              <>
                {/* Loading indicator for updates */}
                {loading && todos && todos.length > 0 && (
                  <div className="flex items-center justify-center py-4 mb-4 bg-blue-50 rounded-lg border border-blue-200">
                    <LoadingSpinner size="sm" />
                    <span className="ml-2 text-blue-700 font-medium">Updating todos...</span>
                  </div>
                )}
                
                {/* Todo Cards Grid */}
                {todos && todos.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {todos.map((todo) => (
                      <TodoCard
                        key={todo.id}
                        todo={todo}
                        onEdit={handleEditTodo}
                        onDelete={handleDeleteTodo}
                        isDeleting={deletingTodoId === todo.id}
                      />
                    ))}
                  </div>
                ) : !loading && !error ? (
                  /* Empty State */
                  <div className="text-center py-12">
                    <div className="text-gray-400 mb-4">
                      <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No todos found
                    </h3>
                    <p className="text-gray-500 mb-6">
                      {searchQuery || statusFilter !== 'all' 
                        ? 'Try adjusting your search or filter criteria.'
                        : 'Get started by creating your first todo.'
                      }
                    </p>
                    <div className="space-y-3">
                      <Button 
                        variant="primary" 
                        onClick={handleCreateTodo}
                      >
                        Create Your First Todo
                      </Button>
                      {(searchQuery || statusFilter !== 'all') && (
                        <div>
                          <Button 
                            variant="secondary" 
                            onClick={() => {
                              updateUrlParams({ search: '', status: 'all', page: 1 });
                            }}
                          >
                            Clear Filters
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </div>

          {/* Pagination */}
          {todos && todos.length > 0 && pagination && pagination.totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-200">
              <Pagination
                currentPage={pagination.page}
                totalPages={pagination.totalPages}
                totalItems={pagination.total}
                itemsPerPage={itemsPerPage}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
      </main>

      {/* TodoForm Modal */}
      <TodoForm
        isOpen={isTodoFormOpen}
        onClose={handleTodoFormClose}
        onSubmit={handleTodoSubmit}
        todo={editingTodo}
        isLoading={isSubmitting}
      />


    </div>
  );
}
