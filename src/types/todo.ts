import { Todo, TodoStatus } from '@prisma/client'

// Export Prisma types
export type { Todo, TodoStatus }

// Input types for creating todos
export interface CreateTodoInput {
  title: string
  description?: string
  status?: TodoStatus
}

// Input types for updating todos
export interface UpdateTodoInput {
  title?: string
  description?: string
  status?: TodoStatus
}

// Filter types for querying todos
export interface TodoFilters {
  status?: TodoStatus
  search?: string
}

// Pagination parameters
export interface PaginationParams {
  page: number
  limit: number
}

// API response types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

// Combined response for todos list
export type TodosResponse = ApiResponse<PaginatedResponse<Todo>>

// Single todo response
export type TodoResponse = ApiResponse<Todo>

// Delete response
export type DeleteResponse = ApiResponse<{ id: string }>

// Query parameters for API endpoints
export interface TodoQueryParams extends PaginationParams, TodoFilters {
  sortBy?: 'createdAt' | 'updatedAt' | 'title'
  sortOrder?: 'asc' | 'desc'
}