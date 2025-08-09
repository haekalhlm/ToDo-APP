'use client';

import React, { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useToastContext } from '@/components/ToastProvider';
import { TodoStatus } from '@prisma/client';

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [inputError, setInputError] = useState('');
  const { addToast } = useToastContext();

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
    </div>
  );
}
