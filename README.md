# Todo Application

A modern, responsive todo list application built with Next.js 14, TypeScript, Prisma, and Tailwind CSS. This application provides a complete task management solution with search, filtering, pagination, and real-time updates.

## 🚀 Features

- ✅ **CRUD Operations**: Create, read, update, and delete todos
- 🔍 **Search**: Search todos by title or description with debounce
- 🏷️ **Filtering**: Filter todos by status (Todo, In Progress, Done)
- 📄 **Pagination**: Navigate through todos with 10 items per page
- 📱 **Responsive Design**: Mobile-first design that works on all devices
- ♿ **Accessibility**: Full keyboard navigation and screen reader support
- 🎨 **Modern UI**: Clean, intuitive interface with smooth animations
- 🔔 **Toast Notifications**: Real-time feedback for all actions
- ⚡ **Performance**: Optimized with React.memo and proper state management
- 🛡️ **Type Safety**: Full TypeScript implementation with strict typing

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite (development) / PostgreSQL (production)
- **ORM**: Prisma
- **Validation**: Zod
- **Icons**: Lucide React
- **State Management**: React Hooks + URL state
- **Deployment**: Vercel (recommended)

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- Node.js 18.0 or higher
- npm or yarn package manager
- Git

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd todo-app
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

### 3. Environment Setup

Create a `.env.local` file in the root directory:

```bash
cp .env.example .env.local
```

Update the `.env.local` file with your configuration:

```env
# Database
DATABASE_URL="file:./dev.db"

# Next.js
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 4. Database Setup

Initialize and migrate the database:

```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# (Optional) Seed the database with sample data
npx prisma db seed
```

### 5. Run the Development Server

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

## 📁 Project Structure

```
todo-app/
├── prisma/
│   ├── migrations/          # Database migrations
│   ├── schema.prisma       # Database schema
│   └── dev.db             # SQLite database (development)
├── public/                # Static assets
├── src/
│   ├── app/              # Next.js App Router
│   │   ├── api/          # API routes
│   │   │   └── todos/    # Todo API endpoints
│   │   ├── globals.css   # Global styles
│   │   ├── layout.tsx    # Root layout
│   │   └── page.tsx      # Home page
│   ├── components/       # React components
│   │   ├── ui/          # Reusable UI components
│   │   ├── TodoCard.tsx # Todo item component
│   │   ├── TodoForm.tsx # Todo form modal
│   │   ├── SearchBar.tsx# Search component
│   │   ├── FilterBar.tsx# Filter component
│   │   └── Pagination.tsx# Pagination component
│   ├── hooks/           # Custom React hooks
│   │   ├── useDebounce.ts
│   │   └── useTodos.ts
│   ├── lib/             # Utility functions
│   │   ├── prisma.ts    # Prisma client
│   │   ├── validations.ts# Zod schemas
│   │   └── utils.ts     # Helper functions
│   └── types/           # TypeScript type definitions
│       └── todo.ts
├── .env.example         # Environment variables template
├── .env.local          # Local environment variables
├── package.json        # Dependencies and scripts
└── README.md          # This file
```

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript compiler check
- `npx prisma studio` - Open Prisma Studio (database GUI)
- `npx prisma migrate dev` - Run database migrations
- `npx prisma generate` - Generate Prisma client

## 🌐 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Endpoints

#### GET /api/todos
Retrieve todos with pagination, search, and filtering.

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Items per page (default: 10)
- `search` (string, optional): Search in title and description
- `status` (string, optional): Filter by status (todo, in_progress, done)
- `sortBy` (string, optional): Sort field (default: createdAt)
- `sortOrder` (string, optional): Sort order (asc, desc, default: desc)

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Todo title",
      "description": "Todo description",
      "status": "todo",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

#### POST /api/todos
Create a new todo.

**Request Body:**
```json
{
  "title": "Todo title (required, max 100 chars)",
  "description": "Todo description (optional, max 500 chars)",
  "status": "todo"
}
```

#### PUT /api/todos/[id]
Update an existing todo.

**Request Body:**
```json
{
  "title": "Updated title (optional)",
  "description": "Updated description (optional)",
  "status": "in_progress"
}
```

#### DELETE /api/todos/[id]
Delete a todo.

**Response:**
```json
{
  "message": "Todo deleted successfully"
}
```

## 🎨 UI Components

### Core Components

- **Button**: Reusable button with variants (primary, secondary, danger)
- **Input**: Form input with validation states
- **Modal**: Accessible modal with backdrop and keyboard handling
- **Toast**: Notification system with auto-dismiss
- **LoadingSpinner**: Loading indicator component

### Feature Components

- **TodoCard**: Displays individual todo items with actions
- **TodoForm**: Modal form for creating/editing todos
- **SearchBar**: Search input with debounce
- **FilterBar**: Status filter buttons
- **Pagination**: Navigation for paginated results

## ♿ Accessibility Features

- **Keyboard Navigation**: Full keyboard support for all interactions
- **Screen Reader Support**: Proper ARIA labels and descriptions
- **Focus Management**: Logical focus flow and visible focus indicators
- **Color Contrast**: WCAG AA compliant color combinations
- **Semantic HTML**: Proper heading hierarchy and landmark elements

## 🔒 Environment Variables

Create a `.env.local` file with the following variables:

```env
# Database Configuration
DATABASE_URL="file:./dev.db"

# Application Configuration
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Optional: For production deployment
# DATABASE_URL="postgresql://username:password@localhost:5432/todoapp"
```

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set up environment variables in Vercel dashboard
4. Deploy automatically on every push

### Manual Deployment

1. Build the application:
```bash
npm run build
```

2. Start the production server:
```bash
npm start
```

### Database Setup for Production

For production, use PostgreSQL:

1. Set up a PostgreSQL database
2. Update `DATABASE_URL` in your environment variables
3. Run migrations:
```bash
npx prisma migrate deploy
```

## 🧪 Testing

The application has been thoroughly tested with:

- ✅ All CRUD operations
- ✅ Search and filtering functionality
- ✅ Pagination navigation
- ✅ Form validation (client and server-side)
- ✅ Responsive design across devices
- ✅ Accessibility features
- ✅ Error handling scenarios
- ✅ Performance optimization

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Ensure DATABASE_URL is correctly set
   - Run `npx prisma generate` to regenerate the client

2. **Build Errors**
   - Clear `.next` folder and rebuild
   - Check for TypeScript errors with `npm run type-check`

3. **Styling Issues**
   - Ensure Tailwind CSS is properly configured
   - Check for conflicting CSS classes

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit your changes: `git commit -am 'Add new feature'`
4. Push to the branch: `git push origin feature/new-feature`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Prisma team for the excellent ORM
- Tailwind CSS for the utility-first CSS framework
- Lucide React for the beautiful icons

---

**Built with ❤️ using Next.js 14, TypeScript, and Tailwind CSS**
