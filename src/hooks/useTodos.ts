import { useState, useEffect, useCallback } from 'react';
import { 
  Todo, 
  TodoStatus, 
  CreateTodoInput, 
  UpdateTodoInput, 
  TodoFilters, 
  PaginationParams,
  TodosResponse,
  TodoResponse,
  DeleteResponse 
} from '@/types/todo';

interface UseTodosOptions {
  initialPage?: number;
  initialLimit?: number;
  initialFilters?: TodoFilters;
}

interface UseTodosState {
  todos: Todo[];
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  filters: TodoFilters;
}

interface UseTodosActions {
  // Data fetching
  fetchTodos: () => Promise<void>;
  refetch: () => Promise<void>;
  
  // CRUD operations
  createTodo: (input: CreateTodoInput) => Promise<Todo | null>;
  updateTodo: (id: string, input: UpdateTodoInput) => Promise<Todo | null>;
  deleteTodo: (id: string) => Promise<boolean>;
  
  // State management
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
  setFilters: (filters: TodoFilters) => void;
  clearError: () => void;
  
  // Utility functions
  getTodoById: (id: string) => Todo | undefined;
  optimisticUpdate: (id: string, updates: Partial<Todo>) => void;
  optimisticCreate: (todo: Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>) => string;
  optimisticDelete: (id: string) => void;
  revertOptimistic: () => void;
}

interface UseTodosReturn extends UseTodosState, UseTodosActions {}

const API_BASE_URL = '/api/todos';

export function useTodos(options: UseTodosOptions = {}): UseTodosReturn {
  const {
    initialPage = 1,
    initialLimit = 10,
    initialFilters = {}
  } = options;

  // Main state
  const [state, setState] = useState<UseTodosState>({
    todos: [],
    loading: false,
    error: null,
    pagination: {
      page: initialPage,
      limit: initialLimit,
      total: 0,
      totalPages: 0,
      hasNext: false,
      hasPrev: false,
    },
    filters: initialFilters,
  });

  // Optimistic updates backup
  const [optimisticBackup, setOptimisticBackup] = useState<Todo[] | null>(null);

  // Build query parameters
  const buildQueryParams = useCallback((customFilters?: TodoFilters, customPagination?: Partial<PaginationParams>) => {
    const params = new URLSearchParams();
    
    const filters = customFilters || state.filters;
    const pagination = { ...state.pagination, ...customPagination };
    
    params.append('page', pagination.page.toString());
    params.append('limit', pagination.limit.toString());
    
    if (filters.status) {
      params.append('status', filters.status);
    }
    
    if (filters.search && filters.search.trim()) {
      params.append('search', filters.search.trim());
    }
    
    return params.toString();
  }, [state.filters, state.pagination]);

  // Fetch todos from API
  const fetchTodos = useCallback(async (customFilters?: TodoFilters, customPagination?: Partial<PaginationParams>) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const queryParams = buildQueryParams(customFilters, customPagination);
      const response = await fetch(`${API_BASE_URL}?${queryParams}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result: TodosResponse = await response.json();
      
      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to fetch todos');
      }
      
      setState(prev => ({
        ...prev,
        todos: result.data!.data,
        pagination: result.data!.pagination,
        loading: false,
        error: null,
      }));
      
      // Clear optimistic backup on successful fetch
      setOptimisticBackup(null);
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));
    }
  }, [buildQueryParams]);

  // Refetch current data
  const refetch = useCallback(() => {
    return fetchTodos();
  }, [fetchTodos]);

  // Create todo
  const createTodo = useCallback(async (input: CreateTodoInput): Promise<Todo | null> => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result: TodoResponse = await response.json();
      
      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to create todo');
      }
      
      // Refresh the list to get updated pagination
      await fetchTodos();
      
      setState(prev => ({ ...prev, loading: false }));
      return result.data;
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));
      return null;
    }
  }, [fetchTodos]);

  // Update todo
  const updateTodo = useCallback(async (id: string, input: UpdateTodoInput): Promise<Todo | null> => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result: TodoResponse = await response.json();
      
      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to update todo');
      }
      
      // Update the todo in the current list
      setState(prev => ({
        ...prev,
        todos: prev.todos.map(todo => 
          todo.id === id ? result.data! : todo
        ),
        loading: false,
      }));
      
      return result.data;
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));
      return null;
    }
  }, []);

  // Delete todo
  const deleteTodo = useCallback(async (id: string): Promise<boolean> => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result: DeleteResponse = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to delete todo');
      }
      
      // Remove the todo from the current list and refresh if needed
      setState(prev => ({
        ...prev,
        todos: prev.todos.filter(todo => todo.id !== id),
        loading: false,
      }));
      
      // Refresh to get updated pagination
      await fetchTodos();
      
      return true;
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));
      return false;
    }
  }, [fetchTodos]);

  // Set page
  const setPage = useCallback((page: number) => {
    setState(prev => ({
      ...prev,
      pagination: { ...prev.pagination, page }
    }));
  }, []);

  // Set limit
  const setLimit = useCallback((limit: number) => {
    setState(prev => ({
      ...prev,
      pagination: { ...prev.pagination, limit, page: 1 } // Reset to first page
    }));
  }, []);

  // Set filters
  const setFilters = useCallback((filters: TodoFilters) => {
    setState(prev => ({
      ...prev,
      filters,
      pagination: { ...prev.pagination, page: 1 } // Reset to first page
    }));
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  // Get todo by ID
  const getTodoById = useCallback((id: string): Todo | undefined => {
    return state.todos.find(todo => todo.id === id);
  }, [state.todos]);

  // Optimistic update
  const optimisticUpdate = useCallback((id: string, updates: Partial<Todo>) => {
    // Backup current state if not already backed up
    if (!optimisticBackup) {
      setOptimisticBackup([...state.todos]);
    }
    
    setState(prev => ({
      ...prev,
      todos: prev.todos.map(todo =>
        todo.id === id ? { ...todo, ...updates } : todo
      )
    }));
  }, [state.todos, optimisticBackup]);

  // Optimistic create
  const optimisticCreate = useCallback((todo: Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>): string => {
    const tempId = `temp-${Date.now()}-${Math.random()}`;
    const now = new Date();
    
    const newTodo: Todo = {
      ...todo,
      id: tempId,
      createdAt: now,
      updatedAt: now,
    };
    
    // Backup current state if not already backed up
    if (!optimisticBackup) {
      setOptimisticBackup([...state.todos]);
    }
    
    setState(prev => ({
      ...prev,
      todos: [newTodo, ...prev.todos]
    }));
    
    return tempId;
  }, [state.todos, optimisticBackup]);

  // Optimistic delete
  const optimisticDelete = useCallback((id: string) => {
    // Backup current state if not already backed up
    if (!optimisticBackup) {
      setOptimisticBackup([...state.todos]);
    }
    
    setState(prev => ({
      ...prev,
      todos: prev.todos.filter(todo => todo.id !== id)
    }));
  }, [state.todos, optimisticBackup]);

  // Revert optimistic changes
  const revertOptimistic = useCallback(() => {
    if (optimisticBackup) {
      setState(prev => ({
        ...prev,
        todos: optimisticBackup
      }));
      setOptimisticBackup(null);
    }
  }, [optimisticBackup]);

  // Effect to fetch todos when pagination or filters change
  useEffect(() => {
    fetchTodos();
  }, [state.pagination.page, state.pagination.limit, state.filters]);

  // Return the complete interface
  return {
    // State
    todos: state.todos,
    loading: state.loading,
    error: state.error,
    pagination: state.pagination,
    filters: state.filters,
    
    // Actions
    fetchTodos,
    refetch,
    createTodo,
    updateTodo,
    deleteTodo,
    setPage,
    setLimit,
    setFilters,
    clearError,
    getTodoById,
    optimisticUpdate,
    optimisticCreate,
    optimisticDelete,
    revertOptimistic,
  };
}

export default useTodos;