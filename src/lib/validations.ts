import { z } from 'zod'
import { TodoStatus } from '@prisma/client'

// Todo status enum validation
export const todoStatusSchema = z.nativeEnum(TodoStatus)

// Todo creation validation schema
export const createTodoSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(100, 'Title must be 100 characters or less')
    .trim(),
  description: z
    .string()
    .max(500, 'Description must be 500 characters or less')
    .trim()
    .optional()
    .or(z.literal('')),
  status: todoStatusSchema.optional().default('todo'),
})

// Todo update validation schema
export const updateTodoSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(100, 'Title must be 100 characters or less')
    .trim()
    .optional(),
  description: z
    .string()
    .max(500, 'Description must be 500 characters or less')
    .trim()
    .optional()
    .or(z.literal('')),
  status: todoStatusSchema.optional(),
})

// Query parameters validation schema
export const todoQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .default('1')
    .transform((val) => parseInt(val, 10))
    .refine((val) => val > 0, 'Page must be a positive number'),
  limit: z
    .string()
    .optional()
    .default('10')
    .transform((val) => parseInt(val, 10))
    .refine((val) => val > 0 && val <= 100, 'Limit must be between 1 and 100'),
  status: todoStatusSchema.optional(),
  search: z
    .string()
    .trim()
    .optional()
    .transform((val) => val === '' ? undefined : val),
  sortBy: z
    .enum(['createdAt', 'updatedAt', 'title'])
    .optional()
    .default('createdAt'),
  sortOrder: z
    .enum(['asc', 'desc'])
    .optional()
    .default('desc'),
})

// Todo ID validation schema
export const todoIdSchema = z.object({
  id: z.string().min(1, 'Todo ID is required'),
})

// Type exports for use in components
export type CreateTodoInput = z.infer<typeof createTodoSchema>
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>
export type TodoQueryParams = z.infer<typeof todoQuerySchema>
export type TodoIdParams = z.infer<typeof todoIdSchema>