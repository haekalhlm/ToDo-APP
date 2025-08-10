import {
  Todo,
  CreateTodoInput,
  UpdateTodoInput,
  TodoQueryParams,
  TodosResponse,
  TodoResponse,
  DeleteResponse,
  ApiResponse,
} from '@/types/todo'
import { getErrorMessage, isApiError } from './utils'

// Base API configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ''
const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
}

// Custom error class for API errors
export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public response?: Response
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

// Request interceptor - adds common headers and handles request preparation
function prepareRequest(url: string, options: RequestInit = {}): [string, RequestInit] {
  const fullUrl = url.startsWith('http') ? url : `${API_BASE_URL}${url}`
  
  const requestOptions: RequestInit = {
    ...options,
    headers: {
      ...DEFAULT_HEADERS,
      ...options.headers,
    },
  }

  // Add request timestamp for debugging
  if (process.env.NODE_ENV === 'development') {
    console.log(`[API Request] ${requestOptions.method || 'GET'} ${fullUrl}`, {
      timestamp: new Date().toISOString(),
      options: requestOptions,
    })
  }

  return [fullUrl, requestOptions]
}

// Response interceptor - handles common response processing and error handling
async function handleResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type')
  const isJson = contentType?.includes('application/json')

  let data: any
  try {
    data = isJson ? await response.json() : await response.text()
  } catch (error) {
    throw new ApiError(
      'Failed to parse response',
      response.status,
      response
    )
  }

  // Log response in development
  if (process.env.NODE_ENV === 'development') {
    console.log(`[API Response] ${response.status} ${response.url}`, {
      timestamp: new Date().toISOString(),
      data,
    })
  }

  // Handle non-2xx responses
  if (!response.ok) {
    const errorMessage = isApiError(data) 
      ? data.message 
      : data?.error || `HTTP ${response.status}: ${response.statusText}`
    
    throw new ApiError(errorMessage, response.status, response)
  }

  return data
}

// Generic API request function
async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  try {
    const [fullUrl, requestOptions] = prepareRequest(url, options)
    const response = await fetch(fullUrl, requestOptions)
    return await handleResponse<T>(response)
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }
    
    // Handle network errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new ApiError('Network error: Please check your internet connection')
    }
    
    throw new ApiError(getErrorMessage(error))
  }
}

// Build query string from parameters
function buildQueryString(params: Record<string, any>): string {
  const searchParams = new URLSearchParams()
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, String(value))
    }
  })
  
  const queryString = searchParams.toString()
  return queryString ? `?${queryString}` : ''
}

// API client functions

/**
 * Fetch todos with pagination and filtering
 */
export async function fetchTodos(params: Partial<TodoQueryParams> = {}): Promise<TodosResponse> {
  const queryString = buildQueryString(params)
  return apiRequest<TodosResponse>(`/api/todos${queryString}`)
}

/**
 * Fetch a single todo by ID
 */
export async function fetchTodo(id: string): Promise<TodoResponse> {
  if (!id) {
    throw new ApiError('Todo ID is required')
  }
  return apiRequest<TodoResponse>(`/api/todos/${id}`)
}

/**
 * Create a new todo
 */
export async function createTodo(data: CreateTodoInput): Promise<TodoResponse> {
  if (!data.title?.trim()) {
    throw new ApiError('Todo title is required')
  }
  
  return apiRequest<TodoResponse>('/api/todos', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

/**
 * Update an existing todo
 */
export async function updateTodo(id: string, data: UpdateTodoInput): Promise<TodoResponse> {
  if (!id) {
    throw new ApiError('Todo ID is required')
  }
  
  return apiRequest<TodoResponse>(`/api/todos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

/**
 * Delete a todo
 */
export async function deleteTodo(id: string): Promise<DeleteResponse> {
  if (!id) {
    throw new ApiError('Todo ID is required')
  }
  
  return apiRequest<DeleteResponse>(`/api/todos/${id}`, {
    method: 'DELETE',
  })
}

// Batch operations

/**
 * Create multiple todos
 */
export async function createTodos(todos: CreateTodoInput[]): Promise<ApiResponse<Todo[]>> {
  if (!Array.isArray(todos) || todos.length === 0) {
    throw new ApiError('At least one todo is required')
  }
  
  const results = await Promise.allSettled(
    todos.map(todo => createTodo(todo))
  )
  
  const successful: Todo[] = []
  const errors: string[] = []
  
  results.forEach((result, index) => {
    if (result.status === 'fulfilled' && result.value.data) {
      successful.push(result.value.data)
    } else if (result.status === 'rejected') {
      errors.push(`Todo ${index + 1}: ${getErrorMessage(result.reason)}`)
    }
  })
  
  return {
    success: errors.length === 0,
    data: successful,
    error: errors.length > 0 ? errors.join('; ') : undefined,
  }
}

/**
 * Delete multiple todos
 */
export async function deleteTodos(ids: string[]): Promise<ApiResponse<string[]>> {
  if (!Array.isArray(ids) || ids.length === 0) {
    throw new ApiError('At least one todo ID is required')
  }
  
  const results = await Promise.allSettled(
    ids.map(id => deleteTodo(id))
  )
  
  const successful: string[] = []
  const errors: string[] = []
  
  results.forEach((result, index) => {
    if (result.status === 'fulfilled' && result.value.data) {
      successful.push(result.value.data.id)
    } else if (result.status === 'rejected') {
      errors.push(`ID ${ids[index]}: ${getErrorMessage(result.reason)}`)
    }
  })
  
  return {
    success: errors.length === 0,
    data: successful,
    error: errors.length > 0 ? errors.join('; ') : undefined,
  }
}

// Utility functions for API integration

/**
 * Check if the API is healthy
 */
export async function checkApiHealth(): Promise<boolean> {
  try {
    const response = await fetch('/api/health', { method: 'HEAD' })
    return response.ok
  } catch {
    return false
  }
}

/**
 * Retry an API operation with exponential backoff
 */
export async function retryOperation<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation()
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(getErrorMessage(error))
      
      if (attempt === maxRetries) {
        break
      }
      
      // Exponential backoff with jitter
      const delay = baseDelay * Math.pow(2, attempt) + Math.random() * 1000
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }
  
  throw lastError!
}

// ApiError class is already exported above with 'export class ApiError'