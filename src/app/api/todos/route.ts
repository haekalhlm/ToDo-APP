import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createTodoSchema, todoQuerySchema } from '@/lib/validations'
import { getErrorMessage } from '@/lib/utils'
import { TodosResponse, TodoResponse } from '@/types/todo'

// GET /api/todos - Fetch todos with pagination, search, and filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Parse and validate query parameters
    const queryResult = todoQuerySchema.safeParse({
      page: searchParams.get('page') || '1',
      limit: searchParams.get('limit') || '10',
      status: searchParams.get('status') || undefined,
      search: searchParams.get('search') || undefined,
      sortBy: searchParams.get('sortBy') || 'createdAt',
      sortOrder: searchParams.get('sortOrder') || 'desc',
    })

    if (!queryResult.success) {
      const response: TodosResponse = {
        success: false,
        error: 'Invalid query parameters',
        message: queryResult.error.issues.map(e => e.message).join(', ')
      }
      return NextResponse.json(response, { status: 400 })
    }

    const { page, limit, status, search, sortBy, sortOrder } = queryResult.data

    // Build where clause for filtering
    const where: any = {}
    
    if (status) {
      where.status = status
    }
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ]
    }

    // Calculate pagination
    const skip = (page - 1) * limit

    // Use Promise.all to run count and findMany queries in parallel for better performance
    const [total, todos] = await Promise.all([
      prisma.todo.count({ where }),
      prisma.todo.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder
        },
        // Only select necessary fields to reduce payload size
        select: {
          id: true,
          title: true,
          description: true,
          status: true,
          createdAt: true,
          updatedAt: true
        }
      })
    ])

    // Calculate pagination metadata
    const totalPages = Math.ceil(total / limit)
    const hasNext = page < totalPages
    const hasPrev = page > 1

    const response: TodosResponse = {
      success: true,
      data: {
        data: todos,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNext,
          hasPrev
        }
      }
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('GET /api/todos error:', error)
    const response: TodosResponse = {
      success: false,
      error: 'Internal server error',
      message: getErrorMessage(error)
    }
    return NextResponse.json(response, { status: 500 })
  }
}

// POST /api/todos - Create a new todo
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate request body
    const validationResult = createTodoSchema.safeParse(body)
    
    if (!validationResult.success) {
      const response: TodoResponse = {
        success: false,
        error: 'Validation failed',
        message: validationResult.error.issues.map(e => e.message).join(', ')
      }
      return NextResponse.json(response, { status: 400 })
    }

    const { title, description, status } = validationResult.data

    // Create todo in database
    const todo = await prisma.todo.create({
      data: {
        title,
        description: description || null,
        status: status || 'todo'
      }
    })

    const response: TodoResponse = {
      success: true,
      data: todo,
      message: 'Todo created successfully'
    }

    return NextResponse.json(response, { status: 201 })

  } catch (error) {
    console.error('POST /api/todos error:', error)
    const response: TodoResponse = {
      success: false,
      error: 'Internal server error',
      message: getErrorMessage(error)
    }
    return NextResponse.json(response, { status: 500 })
  }
}