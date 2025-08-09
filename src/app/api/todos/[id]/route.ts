import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { updateTodoSchema, todoIdSchema } from '@/lib/validations'
import { getErrorMessage } from '@/lib/utils'
import { TodoResponse, DeleteResponse } from '@/types/todo'

// GET /api/todos/[id] - Get a single todo by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: paramId } = await params
    // Validate todo ID
    const idValidation = todoIdSchema.safeParse({ id: paramId })
    
    if (!idValidation.success) {
      const response: TodoResponse = {
        success: false,
        error: 'Invalid todo ID',
        message: idValidation.error.issues.map(e => e.message).join(', ')
      }
      return NextResponse.json(response, { status: 400 })
    }

    const { id } = idValidation.data

    // Find todo by ID
    const todo = await prisma.todo.findUnique({
      where: { id }
    })

    if (!todo) {
      const response: TodoResponse = {
        success: false,
        error: 'Todo not found',
        message: `Todo with ID ${id} does not exist`
      }
      return NextResponse.json(response, { status: 404 })
    }

    const response: TodoResponse = {
      success: true,
      data: todo
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error(`GET /api/todos/[id] error:`, error)
    const response: TodoResponse = {
      success: false,
      error: 'Internal server error',
      message: getErrorMessage(error)
    }
    return NextResponse.json(response, { status: 500 })
  }
}

// PUT /api/todos/[id] - Update a todo by ID
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: paramId } = await params
    // Validate todo ID
    const idValidation = todoIdSchema.safeParse({ id: paramId })
    
    if (!idValidation.success) {
      const response: TodoResponse = {
        success: false,
        error: 'Invalid todo ID',
        message: idValidation.error.issues.map(e => e.message).join(', ')
      }
      return NextResponse.json(response, { status: 400 })
    }

    const { id } = idValidation.data
    const body = await request.json()

    // Validate request body
    const validationResult = updateTodoSchema.safeParse(body)
    
    if (!validationResult.success) {
      const response: TodoResponse = {
        success: false,
        error: 'Validation failed',
        message: validationResult.error.issues.map(e => e.message).join(', ')
      }
      return NextResponse.json(response, { status: 400 })
    }

    const updateData = validationResult.data

    // Check if todo exists before updating
    const existingTodo = await prisma.todo.findUnique({
      where: { id }
    })

    if (!existingTodo) {
      const response: TodoResponse = {
        success: false,
        error: 'Todo not found',
        message: `Todo with ID ${id} does not exist`
      }
      return NextResponse.json(response, { status: 404 })
    }

    // Update todo in database
    const updatedTodo = await prisma.todo.update({
      where: { id },
      data: {
        ...updateData,
        description: updateData.description === '' ? null : updateData.description
      }
    })

    const response: TodoResponse = {
      success: true,
      data: updatedTodo,
      message: 'Todo updated successfully'
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error(`PUT /api/todos/[id] error:`, error)
    const response: TodoResponse = {
      success: false,
      error: 'Internal server error',
      message: getErrorMessage(error)
    }
    return NextResponse.json(response, { status: 500 })
  }
}

// DELETE /api/todos/[id] - Delete a todo by ID
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: paramId } = await params
    // Validate todo ID parameter
    const idValidation = todoIdSchema.safeParse({ id: paramId })
    
    if (!idValidation.success) {
      const response: DeleteResponse = {
        success: false,
        error: 'Invalid todo ID',
        message: idValidation.error.issues.map(e => e.message).join(', ')
      }
      return NextResponse.json(response, { status: 400 })
    }

    const { id } = idValidation.data

    // Check if todo exists before deleting
    const existingTodo = await prisma.todo.findUnique({
      where: { id }
    })

    if (!existingTodo) {
      const response: DeleteResponse = {
        success: false,
        error: 'Todo not found',
        message: `Todo with ID ${id} does not exist`
      }
      return NextResponse.json(response, { status: 404 })
    }

    // Delete todo from database
    await prisma.todo.delete({
      where: { id }
    })

    const response: DeleteResponse = {
      success: true,
      data: { id },
      message: 'Todo deleted successfully'
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error(`DELETE /api/todos/[id] error:`, error)
    const response: DeleteResponse = {
      success: false,
      error: 'Internal server error',
      message: getErrorMessage(error)
    }
    return NextResponse.json(response, { status: 500 })
  }
}