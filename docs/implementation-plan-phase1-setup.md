# GranaPay Implementation Plan: Phase 1 - Project Setup

> **Version**: 1.0  
> **Status**: Draft  
> **Created**: January 17, 2026  
> **Target Agents**: `webdev`, `qa-tester`

---

## 📋 Overview

This document provides a comprehensive implementation plan for setting up the foundational infrastructure of the GranaPay custodial payment ecosystem. It covers both the **Frontend (Angular PWA)** and **Backend (Node.js/TypeScript)** initialization, along with development tooling and database configuration.

### Goals

1. Scaffold a production-ready Angular PWA frontend with Tailwind CSS
2. Initialize a TypeScript Node.js backend with Express/Fastify
3. Configure PostgreSQL with PostGIS for the Ledger and geo-discovery
4. Set up development tooling (linting, formatting, testing frameworks)
5. Establish CI/CD foundations
6. Create Docker development environment

---

## 🏗️ Project Structure

After Phase 1 completion, the repository should have this structure:

```
vibe-katurday/
├── frontend/                    # Angular PWA
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/           # Singleton services, guards, interceptors
│   │   │   ├── shared/         # Shared components, directives, pipes
│   │   │   ├── features/       # Feature modules (lazy-loaded)
│   │   │   └── app.component.ts
│   │   ├── assets/
│   │   ├── environments/
│   │   └── styles.css          # Tailwind imports
│   ├── angular.json
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── package.json
│
├── backend/                     # Node.js API
│   ├── src/
│   │   ├── config/             # Environment & app configuration
│   │   ├── controllers/        # Route handlers
│   │   ├── services/           # Business logic
│   │   ├── models/             # Database models & types
│   │   ├── middleware/         # Auth, validation, error handling
│   │   ├── routes/             # API route definitions
│   │   ├── utils/              # Helper functions
│   │   ├── workers/            # Background jobs (crypto monitoring)
│   │   └── index.ts            # Application entry point
│   ├── migrations/             # Database migrations
│   ├── seeds/                  # Test data seeds
│   ├── tests/                  # Test files
│   ├── tsconfig.json
│   └── package.json
│
├── docker/                      # Docker configurations
│   ├── docker-compose.yml
│   ├── docker-compose.dev.yml
│   └── postgres/
│       └── init.sql            # PostGIS initialization
│
├── docs/                        # Documentation
│   ├── architecture/           # ADRs
│   └── api/                    # API documentation
│
└── .github/
    ├── agents/                 # Copilot agents
    └── workflows/              # CI/CD pipelines
```

---

## 📱 Frontend Setup (Angular PWA)

### Step 1: Initialize Angular Application

**Agent**: `webdev`

```bash
# Navigate to project root
cd /Users/work/playground/katurdays/vibe-katurday

# Create Angular app with routing and SCSS (we'll configure Tailwind)
ng new frontend --routing --style=css --standalone --skip-git

# Navigate to frontend
cd frontend
```

**Configuration options during `ng new`:**
- Enable routing: **Yes**
- Stylesheet format: **CSS** (Tailwind will handle styling)
- Enable Server-Side Rendering: **No** (PWA focus)
- Enable standalone components: **Yes**

### Step 2: Configure Tailwind CSS

**Agent**: `webdev`

```bash
# Install Tailwind and dependencies
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init
```

**tailwind.config.js**:
```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        'grana': {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',  // Primary green
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
```

**src/styles.css**:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Custom utility classes for GranaPay */
@layer components {
  .btn-primary {
    @apply bg-grana-500 text-white px-4 py-2 rounded-lg font-medium 
           hover:bg-grana-600 active:bg-grana-700 
           transition-colors duration-150 ease-in-out;
  }
  
  .btn-secondary {
    @apply bg-gray-100 text-gray-900 px-4 py-2 rounded-lg font-medium
           hover:bg-gray-200 active:bg-gray-300
           transition-colors duration-150 ease-in-out;
  }
  
  .card {
    @apply bg-white rounded-2xl shadow-sm p-4;
  }
}
```

### Step 3: Configure PWA

**Agent**: `webdev`

```bash
# Add PWA capabilities
ng add @angular/pwa
```

**Update ngsw-config.json** for caching strategy:
```json
{
  "$schema": "./node_modules/@angular/service-worker/config/schema.json",
  "index": "/index.html",
  "assetGroups": [
    {
      "name": "app",
      "installMode": "prefetch",
      "resources": {
        "files": [
          "/favicon.ico",
          "/index.html",
          "/manifest.webmanifest",
          "/*.css",
          "/*.js"
        ]
      }
    },
    {
      "name": "assets",
      "installMode": "lazy",
      "updateMode": "prefetch",
      "resources": {
        "files": [
          "/assets/**"
        ]
      }
    }
  ],
  "dataGroups": [
    {
      "name": "api",
      "urls": ["/api/**"],
      "cacheConfig": {
        "strategy": "freshness",
        "maxSize": 100,
        "maxAge": "1h"
      }
    }
  ]
}
```

### Step 4: Create Core Module Structure

**Agent**: `webdev`

**src/app/core/services/api.service.ts**:
```typescript
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;

  get<T>(endpoint: string) {
    return this.http.get<T>(`${this.baseUrl}${endpoint}`);
  }

  post<T>(endpoint: string, body: unknown) {
    return this.http.post<T>(`${this.baseUrl}${endpoint}`, body);
  }

  put<T>(endpoint: string, body: unknown) {
    return this.http.put<T>(`${this.baseUrl}${endpoint}`, body);
  }

  delete<T>(endpoint: string) {
    return this.http.delete<T>(`${this.baseUrl}${endpoint}`);
  }
}
```

**src/app/core/interceptors/auth.interceptor.ts**:
```typescript
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getToken();

  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(req);
};
```

**src/app/core/services/auth.service.ts**:
```typescript
import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'personal' | 'business';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'grana_token';
  
  currentUser = signal<User | null>(null);
  isAuthenticated = computed(() => this.currentUser() !== null);
  isBusinessUser = computed(() => this.currentUser()?.role === 'business');

  constructor(private router: Router) {
    this.loadUserFromStorage();
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  private loadUserFromStorage(): void {
    // TODO: Implement JWT decode and user loading
  }
}
```

### Step 5: Configure Environment Files

**Agent**: `webdev`

**src/environments/environment.ts**:
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
  wsUrl: 'ws://localhost:3000',
};
```

**src/environments/environment.prod.ts**:
```typescript
export const environment = {
  production: true,
  apiUrl: '/api',
  wsUrl: '',  // Will be configured at deployment
};
```

### Step 6: Configure App Bootstrap

**Agent**: `webdev`

**src/app/app.config.ts**:
```typescript
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideServiceWorker } from '@angular/service-worker';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { environment } from '../environments/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideServiceWorker('ngsw-worker.js', {
      enabled: environment.production,
      registrationStrategy: 'registerWhenStable:30000'
    })
  ]
};
```

### Step 7: Setup Testing Infrastructure

**Agent**: `qa-tester`

```bash
# Jest is recommended over Karma for Angular
npm install -D jest @types/jest jest-preset-angular @testing-library/angular @testing-library/jest-dom
```

**jest.config.js**:
```javascript
module.exports = {
  preset: 'jest-preset-angular',
  setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],
  testPathIgnorePatterns: ['<rootDir>/node_modules/', '<rootDir>/dist/'],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.spec.ts',
    '!src/main.ts',
    '!src/environments/**'
  ],
  moduleNameMapper: {
    '@core/(.*)': '<rootDir>/src/app/core/$1',
    '@shared/(.*)': '<rootDir>/src/app/shared/$1',
    '@features/(.*)': '<rootDir>/src/app/features/$1',
  }
};
```

**setup-jest.ts**:
```typescript
import 'jest-preset-angular/setup-jest';
import '@testing-library/jest-dom';
```

**Update package.json scripts**:
```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage"
  }
}
```

---

## 🖥️ Backend Setup (Node.js / TypeScript)

### Step 1: Initialize Node.js Project

**Agent**: `webdev`

```bash
# Navigate to project root
cd /Users/work/playground/katurdays/vibe-katurday

# Create backend directory
mkdir -p backend/src
cd backend

# Initialize npm
npm init -y

# Initialize TypeScript
npx tsc --init
```

### Step 2: Install Dependencies

**Agent**: `webdev`

```bash
# Core dependencies
npm install express cors helmet morgan dotenv
npm install pg knex        # PostgreSQL + Query builder
npm install zod            # Runtime validation
npm install jsonwebtoken bcrypt uuid
npm install ethers         # Crypto operations (or use viem)

# TypeScript types
npm install -D typescript ts-node ts-node-dev @types/node
npm install -D @types/express @types/cors @types/morgan
npm install -D @types/jsonwebtoken @types/bcrypt @types/uuid

# Development tools
npm install -D eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin
npm install -D prettier eslint-config-prettier
npm install -D jest @types/jest ts-jest supertest @types/supertest
```

### Step 3: Configure TypeScript

**Agent**: `webdev`

**tsconfig.json**:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "baseUrl": "./src",
    "paths": {
      "@config/*": ["config/*"],
      "@controllers/*": ["controllers/*"],
      "@services/*": ["services/*"],
      "@models/*": ["models/*"],
      "@middleware/*": ["middleware/*"],
      "@routes/*": ["routes/*"],
      "@utils/*": ["utils/*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

### Step 4: Create Application Structure

**Agent**: `webdev`

**src/config/index.ts**:
```typescript
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('3000'),
  
  // Database
  DATABASE_URL: z.string(),
  
  // Auth
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('7d'),
  
  // Crypto (for blockchain operations)
  ETHEREUM_RPC_URL: z.string().optional(),
  HOT_WALLET_PRIVATE_KEY: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const config = {
  env: parsed.data.NODE_ENV,
  port: parseInt(parsed.data.PORT, 10),
  
  db: {
    url: parsed.data.DATABASE_URL,
  },
  
  jwt: {
    secret: parsed.data.JWT_SECRET,
    expiresIn: parsed.data.JWT_EXPIRES_IN,
  },
  
  crypto: {
    rpcUrl: parsed.data.ETHEREUM_RPC_URL,
    hotWalletKey: parsed.data.HOT_WALLET_PRIVATE_KEY,
  },
};
```

**src/config/database.ts**:
```typescript
import knex from 'knex';
import { config } from './index';

export const db = knex({
  client: 'pg',
  connection: config.db.url,
  pool: {
    min: 2,
    max: 10,
  },
  migrations: {
    directory: '../migrations',
    tableName: 'knex_migrations',
  },
  seeds: {
    directory: '../seeds',
  },
});

// Test connection
export async function testConnection(): Promise<void> {
  try {
    await db.raw('SELECT 1');
    console.log('✅ Database connected successfully');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
}
```

**src/index.ts**:
```typescript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { config } from './config';
import { testConnection } from './config/database';
import { errorHandler } from './middleware/error.middleware';
import { routes } from './routes';

async function bootstrap(): Promise<void> {
  const app = express();

  // Security middleware
  app.use(helmet());
  app.use(cors({
    origin: config.env === 'production' 
      ? ['https://granapay.app'] 
      : ['http://localhost:4200'],
    credentials: true,
  }));

  // Parsing middleware
  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ extended: true }));

  // Logging
  if (config.env !== 'test') {
    app.use(morgan('dev'));
  }

  // Health check
  app.get('/health', (_, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // API routes
  app.use('/api', routes);

  // Error handling
  app.use(errorHandler);

  // Test database connection
  await testConnection();

  // Start server
  app.listen(config.port, () => {
    console.log(`🚀 Server running on http://localhost:${config.port}`);
    console.log(`📍 Environment: ${config.env}`);
  });
}

bootstrap().catch(console.error);
```

### Step 5: Create Middleware

**Agent**: `webdev`

**src/middleware/error.middleware.ts**:
```typescript
import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { config } from '../config';

export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public code?: string
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error('Error:', err);

  // Zod validation errors
  if (err instanceof ZodError) {
    res.status(400).json({
      status: 'error',
      code: 'VALIDATION_ERROR',
      message: 'Validation failed',
      errors: err.errors,
    });
    return;
  }

  // Custom app errors
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      status: 'error',
      code: err.code,
      message: err.message,
    });
    return;
  }

  // Unknown errors
  res.status(500).json({
    status: 'error',
    code: 'INTERNAL_ERROR',
    message: config.env === 'production' 
      ? 'An unexpected error occurred' 
      : err.message,
  });
}
```

**src/middleware/auth.middleware.ts**:
```typescript
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { AppError } from './error.middleware';

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  role: 'personal' | 'business';
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader?.startsWith('Bearer ')) {
      throw new AppError('No token provided', 401, 'UNAUTHORIZED');
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, config.jwt.secret) as AuthUser;
    
    req.user = decoded;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError('Invalid token', 401, 'INVALID_TOKEN'));
    } else {
      next(error);
    }
  }
}

export function requireRole(...roles: ('personal' | 'business')[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Not authenticated', 401, 'UNAUTHORIZED'));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new AppError('Insufficient permissions', 403, 'FORBIDDEN'));
      return;
    }

    next();
  };
}
```

### Step 6: Create Base Routes

**Agent**: `webdev`

**src/routes/index.ts**:
```typescript
import { Router } from 'express';
import authRoutes from './auth.routes';
import walletRoutes from './wallet.routes';
import transferRoutes from './transfer.routes';

export const routes = Router();

routes.use('/auth', authRoutes);
routes.use('/wallet', walletRoutes);
routes.use('/transfers', transferRoutes);

// API version info
routes.get('/', (_, res) => {
  res.json({
    name: 'GranaPay API',
    version: '1.0.0',
    status: 'operational',
  });
});
```

**src/routes/auth.routes.ts** (placeholder):
```typescript
import { Router } from 'express';

const router = Router();

// TODO: Implement in Phase 2
router.post('/register', (req, res) => {
  res.status(501).json({ message: 'Not implemented' });
});

router.post('/login', (req, res) => {
  res.status(501).json({ message: 'Not implemented' });
});

router.post('/logout', (req, res) => {
  res.status(501).json({ message: 'Not implemented' });
});

export default router;
```

**src/routes/wallet.routes.ts** (placeholder):
```typescript
import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All wallet routes require authentication
router.use(authenticate);

// TODO: Implement in Phase 2
router.get('/balance', (req, res) => {
  res.status(501).json({ message: 'Not implemented' });
});

router.get('/transactions', (req, res) => {
  res.status(501).json({ message: 'Not implemented' });
});

export default router;
```

**src/routes/transfer.routes.ts** (placeholder):
```typescript
import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All transfer routes require authentication
router.use(authenticate);

// TODO: Implement in Phase 2
router.post('/', (req, res) => {
  res.status(501).json({ message: 'Not implemented' });
});

export default router;
```

### Step 7: Create Package Scripts

**Agent**: `webdev`

**package.json**:
```json
{
  "name": "granapay-backend",
  "version": "1.0.0",
  "description": "GranaPay Backend API - The Ledger",
  "main": "dist/index.js",
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js",
    "dev": "ts-node-dev --respawn --transpile-only src/index.ts",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "lint": "eslint src/**/*.ts",
    "lint:fix": "eslint src/**/*.ts --fix",
    "db:migrate": "knex migrate:latest",
    "db:migrate:make": "knex migrate:make",
    "db:rollback": "knex migrate:rollback",
    "db:seed": "knex seed:run"
  },
  "keywords": ["crypto", "payments", "ledger", "custodial"],
  "license": "MIT"
}
```

### Step 8: Configure Testing

**Agent**: `qa-tester`

**jest.config.js**:
```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  testMatch: ['**/*.spec.ts', '**/*.test.ts'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/index.ts',
    '!src/**/*.d.ts'
  ],
  coverageDirectory: 'coverage',
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  moduleNameMapper: {
    '^@config/(.*)$': '<rootDir>/src/config/$1',
    '^@controllers/(.*)$': '<rootDir>/src/controllers/$1',
    '^@services/(.*)$': '<rootDir>/src/services/$1',
    '^@models/(.*)$': '<rootDir>/src/models/$1',
    '^@middleware/(.*)$': '<rootDir>/src/middleware/$1',
    '^@routes/(.*)$': '<rootDir>/src/routes/$1',
    '^@utils/(.*)$': '<rootDir>/src/utils/$1'
  }
};
```

---

## 🗄️ Database Setup (PostgreSQL + PostGIS)

### Step 1: Docker Configuration

**Agent**: `webdev`

**docker/docker-compose.yml**:
```yaml
version: '3.8'

services:
  postgres:
    image: postgis/postgis:15-3.3
    container_name: granapay-db
    environment:
      POSTGRES_USER: granapay
      POSTGRES_PASSWORD: localdev123
      POSTGRES_DB: granapay
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./postgres/init.sql:/docker-entrypoint-initdb.d/init.sql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U granapay"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
```

**docker/postgres/init.sql**:
```sql
-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- GranaPay Schema Initialization
-- This runs on first container creation

SELECT 'PostGIS version: ' || PostGIS_Version();
```

### Step 2: Initial Migration

**Agent**: `webdev`

**backend/migrations/001_initial_schema.ts**:
```typescript
import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  // Users table
  await knex.schema.createTable('users', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('username', 50).notNullable().unique();
    table.string('email', 255).notNullable().unique();
    table.string('password_hash', 255).notNullable();
    table.enum('role', ['personal', 'business']).notNullable().defaultTo('personal');
    table.boolean('is_verified').notNullable().defaultTo(false);
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());
    
    table.index('username');
    table.index('email');
  });

  // Accounts table (The Ledger - source of truth for balances)
  await knex.schema.createTable('accounts', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('currency', 10).notNullable().defaultTo('USDC');
    table.decimal('balance', 18, 8).notNullable().defaultTo(0);
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());
    
    table.unique(['user_id', 'currency']);
    table.index('user_id');
    
    // Ensure balance never goes negative
    table.check('balance >= 0', [], 'balance_non_negative');
  });

  // Transactions table (audit log for all movements)
  await knex.schema.createTable('transactions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.enum('type', ['transfer', 'deposit', 'withdrawal']).notNullable();
    table.enum('status', ['pending', 'completed', 'failed']).notNullable().defaultTo('pending');
    table.uuid('from_user_id').references('id').inTable('users');
    table.uuid('to_user_id').references('id').inTable('users');
    table.decimal('amount', 18, 8).notNullable();
    table.string('currency', 10).notNullable().defaultTo('USDC');
    table.string('note', 255);
    table.string('tx_hash', 66);  // For blockchain transactions
    table.jsonb('metadata').defaultTo('{}');
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('completed_at');
    
    table.index('from_user_id');
    table.index('to_user_id');
    table.index('type');
    table.index('status');
    table.index('created_at');
  });

  // Deposit addresses (for receiving crypto)
  await knex.schema.createTable('deposit_addresses', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('address', 42).notNullable().unique();  // Ethereum address
    table.string('chain', 20).notNullable().defaultTo('ethereum');
    table.boolean('is_active').notNullable().defaultTo(true);
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    
    table.index('address');
    table.index('user_id');
  });

  // Merchants table (for business users with geo-discovery)
  await knex.schema.createTable('merchants', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE').unique();
    table.string('business_name', 100).notNullable();
    table.string('description', 500);
    table.string('category', 50);
    table.specificType('location', 'geography(Point, 4326)');  // PostGIS point
    table.string('address_line', 255);
    table.string('city', 100);
    table.string('country', 2);  // ISO 3166-1 alpha-2
    table.boolean('is_visible').notNullable().defaultTo(true);
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());
    
    table.index('user_id');
    table.index('category');
    table.index('is_visible');
  });

  // Create spatial index for merchant discovery
  await knex.raw(`
    CREATE INDEX merchants_location_idx 
    ON merchants 
    USING GIST (location);
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('merchants');
  await knex.schema.dropTableIfExists('deposit_addresses');
  await knex.schema.dropTableIfExists('transactions');
  await knex.schema.dropTableIfExists('accounts');
  await knex.schema.dropTableIfExists('users');
}
```

---

## 🔧 Development Tools Configuration

### ESLint Configuration

**Agent**: `webdev`

**backend/.eslintrc.js**:
```javascript
module.exports = {
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: 'tsconfig.json',
    sourceType: 'module',
  },
  plugins: ['@typescript-eslint'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'prettier',
  ],
  root: true,
  env: {
    node: true,
    jest: true,
  },
  rules: {
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    '@typescript-eslint/explicit-function-return-type': 'warn',
    '@typescript-eslint/no-explicit-any': 'error',
    'no-console': ['warn', { allow: ['warn', 'error'] }],
  },
};
```

### Prettier Configuration

**.prettierrc** (root level):
```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false
}
```

### Environment Template

**backend/.env.example**:
```env
# Server
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgresql://granapay:localdev123@localhost:5432/granapay

# Authentication
JWT_SECRET=your-super-secret-jwt-key-min-32-chars!!
JWT_EXPIRES_IN=7d

# Crypto (optional for Phase 1)
ETHEREUM_RPC_URL=https://mainnet.infura.io/v3/YOUR_KEY
HOT_WALLET_PRIVATE_KEY=
```

---

## ✅ Verification Checklist

### Frontend Verification

**Agent**: `qa-tester`

```bash
cd frontend

# Verify build
ng build

# Verify tests run
npm test

# Verify dev server
ng serve
# → Should be accessible at http://localhost:4200
```

**Manual checks:**
- [ ] App loads without console errors
- [ ] Tailwind styles are applied
- [ ] PWA manifest is present
- [ ] Service worker registers in production build

### Backend Verification

**Agent**: `qa-tester`

```bash
cd backend

# Verify TypeScript compilation
npm run build

# Verify tests run
npm test

# Start dev server
npm run dev
# → Should be accessible at http://localhost:3000

# Test health endpoint
curl http://localhost:3000/health
# → {"status":"ok","timestamp":"..."}

# Test API info
curl http://localhost:3000/api
# → {"name":"GranaPay API","version":"1.0.0","status":"operational"}
```

### Database Verification

**Agent**: `qa-tester`

```bash
# Start PostgreSQL container
cd docker
docker-compose up -d

# Verify PostGIS
docker exec -it granapay-db psql -U granapay -c "SELECT PostGIS_Version();"

# Run migrations
cd ../backend
npm run db:migrate

# Verify tables created
docker exec -it granapay-db psql -U granapay -c "\dt"
```

---

## 📊 Success Criteria

| Component | Criteria | Status |
|-----------|----------|--------|
| Frontend | Angular app builds and serves | ⬜ |
| Frontend | Tailwind CSS configured | ⬜ |
| Frontend | PWA capabilities added | ⬜ |
| Frontend | Jest testing configured | ⬜ |
| Backend | TypeScript compiles | ⬜ |
| Backend | Express server runs | ⬜ |
| Backend | Health endpoint responds | ⬜ |
| Backend | Jest testing configured | ⬜ |
| Database | PostgreSQL container runs | ⬜ |
| Database | PostGIS extension enabled | ⬜ |
| Database | Initial migration successful | ⬜ |

---

## 🔜 Next Phase Preview

**Phase 2: Core Authentication & Ledger**
- User registration and login
- JWT-based authentication
- Password hashing with bcrypt
- Basic ledger operations (balance, transaction history)
- Internal transfer implementation (atomic P2P)

---

## 📚 References

- [Angular Documentation](https://angular.dev)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Express.js](https://expressjs.com)
- [Knex.js Query Builder](https://knexjs.org)
- [PostGIS Documentation](https://postgis.net/documentation/)
- [Ethers.js](https://docs.ethers.org/v6/)

---

*Document maintained by GranaPay Analyst & Architect agent*
