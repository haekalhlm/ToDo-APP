'use client';

import React, { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { TodoCard } from '@/components/TodoCard';
import { TodoForm } from '@/components/TodoForm';
import { useToastContext } from '@/components/ToastProvider';
import { TodoStatus } from '@prisma/client';

interface Todo {
  id: string;
  title: string;
  description: string | null;
  status: TodoStatus;
  createdAt: Date;
  updatedAt: Date;
}

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [inputError, setInputError] = useState('');
  const [isTodoFormOpen, setIsTodoFormOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingTodoId, setDeletingTodoId] = useState<string | null>(null);
  const { addToast } = useToastContext();

  // Demo todos data
  const [todos, setTodos] = useState<Todo[]>([
    {
      id: '1',
      title: 'Complete project documentation',
      description: 'Write comprehensive documentation for the todo application including setup instructions and API documentation.',
      status: TodoStatus.todo,
      createdAt: new Date('2024-01-15T10:00:00Z'),
      updatedAt: new Date('2024-01-15T10:00:00Z'),
    },
    {
      id: '2',
      title: 'Implement user authentication',
      description: 'Add login and registration functionality with JWT tokens.',
      status: TodoStatus.in_progress,
      createdAt: new Date('2024-01-14T14:30:00Z'),
      updatedAt: new Date('2024-01-16T09:15:00Z'),
    },
    {
      id: '3',
      title: 'Set up CI/CD pipeline',
      description: null,
      status: TodoStatus.done,
      createdAt: new Date('2024-01-13T16:45:00Z'),
      updatedAt: new Date('2024-01-15T11:20:00Z'),
    },
  ]);

  const handleTestToast = (type: 'success' | 'error' | 'info' | 'warning') => {
    addToast({
      type,
      title: `${type.charAt(0).toUpperCase() + type.slice(1)} Toast`,
      message: `This is a ${type} toast notification message.`,
    });
  };

  const handleTestLoading = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      addToast({
        type: 'success',
        title: 'Loading Complete',
        message: 'The loading test has finished successfully.',
      });
    }, 2000);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    
    if (value.length < 3 && value.length > 0) {
      setInputError('Input must be at least 3 characters long');
    } else {
      setInputError('');
    }
  };

  // Todo handlers
  const handleCreateTodo = () => {
    setEditingTodo(null);
    setIsTodoFormOpen(true);
  };

  const handleEditTodo = (todo: Todo) => {
    setEditingTodo(todo);
    setIsTodoFormOpen(true);
  };

  const handleDeleteTodo = async (id: string) => {
    setDeletingTodoId(id);
    
    // Simulate API call
    setTimeout(() => {
      setTodos(prev => prev.filter(todo => todo.id !== id));
      setDeletingTodoId(null);
      addToast({
        type: 'success',
        title: 'Todo Deleted',
        message: 'Todo has been successfully deleted.',
      });
    }, 1000);
  };

  const handleTodoSubmit = async (data: { title: string; description: string; status: TodoStatus }) => {
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    if (editingTodo) {
      // Update existing todo
      setTodos(prev => prev.map(todo => 
        todo.id === editingTodo.id 
          ? { ...todo, ...data, updatedAt: new Date() }
          : todo
      ));
      addToast({
        type: 'success',
        title: 'Todo Updated',
        message: 'Todo has been successfully updated.',
      });
    } else {
      // Create new todo
      const newTodo: Todo = {
        id: Date.now().toString(),
        title: data.title,
        description: data.description || null,
        status: data.status,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      setTodos(prev => [newTodo, ...prev]);
      addToast({
        type: 'success',
        title: 'Todo Created',
        message: 'New todo has been successfully created.',
      });
    }
    
    setIsSubmitting(false);
  };

  const handleTodoFormClose = () => {
    setIsTodoFormOpen(false);
    setEditingTodo(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Todo App - UI Components Demo
        </h1>
        <p className="text-lg text-gray-600">
          Testing the foundation UI components for Stage 4
        </p>
      </div>

      {/* Button Components */}
      <section className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-2xl font-semibold mb-4">Button Components</h2>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <Button variant="primary">Primary Button</Button>
            <Button variant="secondary">Secondary Button</Button>
            <Button variant="danger">Danger Button</Button>
          </div>
          <div className="flex flex-wrap gap-4">
            <Button size="sm">Small Button</Button>
            <Button size="md">Medium Button</Button>
            <Button size="lg">Large Button</Button>
          </div>
          <div className="flex flex-wrap gap-4">
            <Button loading={isLoading} onClick={handleTestLoading}>
              {isLoading ? 'Loading...' : 'Test Loading'}
            </Button>
            <Button disabled>Disabled Button</Button>
          </div>
        </div>
      </section>

      {/* Input Components */}
      <section className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-2xl font-semibold mb-4">Input Components</h2>
        <div className="space-y-4 max-w-md">
          <Input
            label="Basic Input"
            placeholder="Enter some text..."
            value={inputValue}
            onChange={handleInputChange}
            error={inputError}
          />
          <Input
            label="Input with Helper Text"
            placeholder="Type here..."
            helperText="This is some helpful text"
          />
          <Input
            label="Disabled Input"
            placeholder="This is disabled"
            disabled
          />
        </div>
      </section>

      {/* Badge Components */}
      <section className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-2xl font-semibold mb-4">Badge Components</h2>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <Badge status={TodoStatus.TODO} />
            <Badge status={TodoStatus.IN_PROGRESS} />
            <Badge status={TodoStatus.DONE} />
          </div>
          <div className="flex flex-wrap gap-4">
            <Badge status={TodoStatus.TODO} size="sm" />
            <Badge status={TodoStatus.IN_PROGRESS} size="sm" />
            <Badge status={TodoStatus.DONE} size="sm" />
          </div>
        </div>
      </section>

      {/* Loading Spinner */}
      <section className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-2xl font-semibold mb-4">Loading Spinner</h2>
        <div className="flex flex-wrap gap-8 items-center">
          <div className="text-center">
            <LoadingSpinner size="sm" />
            <p className="mt-2 text-sm text-gray-600">Small</p>
          </div>
          <div className="text-center">
            <LoadingSpinner size="md" />
            <p className="mt-2 text-sm text-gray-600">Medium</p>
          </div>
          <div className="text-center">
            <LoadingSpinner size="lg" />
            <p className="mt-2 text-sm text-gray-600">Large</p>
          </div>
        </div>
      </section>

      {/* Modal Component */}
      <section className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-2xl font-semibold mb-4">Modal Component</h2>
        <Button onClick={() => setIsModalOpen(true)}>
          Open Modal
        </Button>
        
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Demo Modal"
          size="md"
        >
          <div className="space-y-4">
            <p className="text-gray-600">
              This is a demo modal with backdrop click to close and escape key handling.
            </p>
            <div className="flex gap-2">
              <Button variant="primary" onClick={() => setIsModalOpen(false)}>
                Close Modal
              </Button>
              <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </Modal>
      </section>

      {/* Toast Notifications */}
      <section className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-2xl font-semibold mb-4">Toast Notifications</h2>
        <div className="flex flex-wrap gap-4">
          <Button variant="primary" onClick={() => handleTestToast('success')}>
            Success Toast
          </Button>
          <Button variant="danger" onClick={() => handleTestToast('error')}>
            Error Toast
          </Button>
          <Button variant="secondary" onClick={() => handleTestToast('info')}>
            Info Toast
          </Button>
          <Button variant="secondary" onClick={() => handleTestToast('warning')}>
            Warning Toast
          </Button>
        </div>
      </section>

      {/* TodoCard Components */}
      <section className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold">TodoCard Components</h2>
          <Button variant="primary" onClick={handleCreateTodo}>
            Create New Todo
          </Button>
        </div>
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
        {todos.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No todos yet. Create your first todo!
          </div>
        )}
      </section>

      {/* TodoForm Component */}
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
