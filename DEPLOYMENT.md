# Deployment Guide

This guide covers various deployment options for the Todo Application, from development to production environments.

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Environment Configuration](#environment-configuration)
- [Database Setup](#database-setup)
- [Deployment Options](#deployment-options)
  - [Vercel (Recommended)](#vercel-recommended)
  - [Netlify](#netlify)
  - [Railway](#railway)
  - [Docker](#docker)
  - [Traditional VPS](#traditional-vps)
- [Post-Deployment](#post-deployment)
- [Monitoring & Maintenance](#monitoring--maintenance)
- [Troubleshooting](#troubleshooting)

## 🔧 Prerequisites

Before deploying, ensure you have:

- Node.js 18.0 or higher
- Git repository with your code
- Database provider account (for production)
- Deployment platform account

## 🌍 Environment Configuration

### Production Environment Variables

Create the following environment variables for production:

```env
# Database (Production)
DATABASE_URL="postgresql://username:password@host:port/database"

# Application
NEXT_PUBLIC_APP_URL="https://your-domain.com"
NODE_ENV="production"

# Optional: Analytics & Monitoring
NEXT_PUBLIC_ANALYTICS_ID="your-analytics-id"
```

### Environment Variable Security

- ✅ **Never commit** `.env` files to version control
- ✅ **Use platform-specific** environment variable management
- ✅ **Rotate secrets** regularly
- ✅ **Use different values** for staging and production

## 🗄️ Database Setup

### PostgreSQL (Recommended for Production)

1. **Choose a PostgreSQL provider:**
   - [Supabase](https://supabase.com) (Free tier available)
   - [PlanetScale](https://planetscale.com) (MySQL alternative)
   - [Railway](https://railway.app) (PostgreSQL + hosting)
   - [Neon](https://neon.tech) (Serverless PostgreSQL)

2. **Create database and get connection string:**
   ```
   postgresql://username:password@host:port/database
   ```

3. **Update environment variables:**
   ```env
   DATABASE_URL="postgresql://username:password@host:port/database"
   ```

4. **Run migrations:**
   ```bash
   npx prisma migrate deploy
   ```

### Database Migration Commands

```bash
# Generate Prisma client
npx prisma generate

# Deploy migrations to production
npx prisma migrate deploy

# Reset database (⚠️ DESTRUCTIVE - only for development)
npx prisma migrate reset

# View database in Prisma Studio
npx prisma studio
```

## 🚀 Deployment Options

### Vercel (Recommended)

Vercel provides the best experience for Next.js applications with automatic deployments and edge functions.

#### Quick Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-username/todo-app)

#### Manual Setup

1. **Install Vercel CLI:**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel:**
   ```bash
   vercel login
   ```

3. **Deploy:**
   ```bash
   vercel --prod
   ```

4. **Configure environment variables in Vercel dashboard:**
   - Go to Project Settings → Environment Variables
   - Add production environment variables

#### Vercel Configuration

Create `vercel.json` in project root:

```json
{
  "framework": "nextjs",
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "functions": {
    "app/api/**/*.ts": {
      "maxDuration": 30
    }
  },
  "regions": ["iad1"],
  "env": {
    "NODE_ENV": "production"
  }
}
```

### Netlify

1. **Connect repository to Netlify**
2. **Configure build settings:**
   - Build command: `npm run build`
   - Publish directory: `.next`
   - Node version: `18`

3. **Add environment variables in Netlify dashboard**

4. **Install Netlify adapter:**
   ```bash
   npm install @netlify/plugin-nextjs
   ```

5. **Create `netlify.toml`:**
   ```toml
   [build]
     command = "npm run build"
     publish = ".next"

   [[plugins]]
     package = "@netlify/plugin-nextjs"

   [build.environment]
     NODE_VERSION = "18"
   ```

### Railway

Railway provides both hosting and database in one platform.

1. **Connect GitHub repository to Railway**
2. **Add PostgreSQL database service**
3. **Configure environment variables:**
   - Railway automatically provides `DATABASE_URL`
   - Add other required variables

4. **Deploy automatically on git push**

### Docker

#### Dockerfile

```dockerfile
# Use Node.js 18 Alpine image
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy package files
COPY package.json package-lock.json* ./
RUN npm ci --only=production

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Build application
RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy built application
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

#### Docker Compose

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/todoapp
      - NEXT_PUBLIC_APP_URL=http://localhost:3000
    depends_on:
      - db

  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=todoapp
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```

#### Deploy with Docker

```bash
# Build and run
docker-compose up -d

# Run migrations
docker-compose exec app npx prisma migrate deploy
```

### Traditional VPS

For deployment on a VPS (Ubuntu/CentOS):

1. **Setup server:**
   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y

   # Install Node.js 18
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs

   # Install PM2 for process management
   sudo npm install -g pm2

   # Install Nginx for reverse proxy
   sudo apt install nginx -y
   ```

2. **Clone and setup application:**
   ```bash
   git clone https://github.com/your-username/todo-app.git
   cd todo-app
   npm install
   npx prisma generate
   npm run build
   ```

3. **Configure PM2:**
   ```javascript
   // ecosystem.config.js
   module.exports = {
     apps: [{
       name: 'todo-app',
       script: 'npm',
       args: 'start',
       env: {
         NODE_ENV: 'production',
         PORT: 3000,
         DATABASE_URL: 'your-database-url'
       }
     }]
   }
   ```

4. **Start application:**
   ```bash
   pm2 start ecosystem.config.js
   pm2 save
   pm2 startup
   ```

5. **Configure Nginx:**
   ```nginx
   # /etc/nginx/sites-available/todo-app
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

6. **Enable site and restart Nginx:**
   ```bash
   sudo ln -s /etc/nginx/sites-available/todo-app /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

## 🔒 SSL Certificate

### Using Certbot (Let's Encrypt)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get SSL certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

## ✅ Post-Deployment

### 1. Verify Deployment

- ✅ Application loads correctly
- ✅ Database connection works
- ✅ API endpoints respond
- ✅ CRUD operations function
- ✅ Search and filtering work
- ✅ Responsive design on mobile

### 2. Performance Optimization

```bash
# Analyze bundle size
npm run build
npx @next/bundle-analyzer

# Check Core Web Vitals
# Use Google PageSpeed Insights
# Use Lighthouse in Chrome DevTools
```

### 3. SEO Setup

```javascript
// app/layout.tsx
export const metadata = {
  title: 'Todo App - Manage Your Tasks',
  description: 'A modern, responsive todo list application built with Next.js',
  keywords: 'todo, task management, productivity, next.js',
  authors: [{ name: 'Your Name' }],
  openGraph: {
    title: 'Todo App',
    description: 'Manage your tasks efficiently',
    url: 'https://your-domain.com',
    siteName: 'Todo App',
    images: ['/og-image.png'],
  },
}
```

## 📊 Monitoring & Maintenance

### Error Tracking

1. **Sentry Integration:**
   ```bash
   npm install @sentry/nextjs
   ```

2. **Configure Sentry:**
   ```javascript
   // sentry.client.config.js
   import * as Sentry from '@sentry/nextjs'

   Sentry.init({
     dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
     environment: process.env.NODE_ENV,
   })
   ```

### Analytics

1. **Google Analytics:**
   ```javascript
   // app/layout.tsx
   import { GoogleAnalytics } from '@next/third-parties/google'

   export default function RootLayout({ children }) {
     return (
       <html>
         <body>{children}</body>
         <GoogleAnalytics gaId="GA_MEASUREMENT_ID" />
       </html>
     )
   }
   ```

### Health Checks

Create health check endpoint:

```javascript
// app/api/health/route.ts
export async function GET() {
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`
    
    return Response.json({ 
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    })
  } catch (error) {
    return Response.json(
      { status: 'unhealthy', error: error.message },
      { status: 500 }
    )
  }
}
```

## 🐛 Troubleshooting

### Common Issues

1. **Build Failures:**
   ```bash
   # Clear cache and reinstall
   rm -rf .next node_modules package-lock.json
   npm install
   npm run build
   ```

2. **Database Connection Issues:**
   ```bash
   # Test connection
   npx prisma db pull
   
   # Regenerate client
   npx prisma generate
   ```

3. **Environment Variable Issues:**
   - Verify all required variables are set
   - Check for typos in variable names
   - Ensure proper escaping of special characters

4. **Memory Issues:**
   ```javascript
   // next.config.js
   module.exports = {
     experimental: {
       outputFileTracingIncludes: {
         '/api/**/*': ['./node_modules/**/*.wasm'],
       },
     },
   }
   ```

### Performance Issues

1. **Slow API Responses:**
   - Add database indexes
   - Implement caching
   - Optimize queries

2. **Large Bundle Size:**
   - Use dynamic imports
   - Remove unused dependencies
   - Optimize images

### Rollback Strategy

```bash
# Vercel
vercel --prod --force

# Railway
git revert HEAD
git push origin main

# PM2
pm2 restart todo-app
```

## 📚 Additional Resources

- [Next.js Deployment Documentation](https://nextjs.org/docs/deployment)
- [Prisma Deployment Guide](https://www.prisma.io/docs/guides/deployment)
- [Vercel Documentation](https://vercel.com/docs)
- [Railway Documentation](https://docs.railway.app)

---

**Need help?** Check the [troubleshooting section](#troubleshooting) or create an issue in the repository.