# Module 8: Monorepo Architecture

A **monorepo** is a single repository containing multiple related projects. This module explains how our project is organized.

## 📚 Table of Contents
1. [What is a Monorepo?](#what-is-a-monorepo)
2. [Monorepo vs Multi-repo](#monorepo-vs-multi-repo)
3. [Our Project Structure](#our-project-structure)
4. [pnpm Workspaces](#pnpm-workspaces)
5. [Shared Packages](#shared-packages)
6. [Turbo](#turbo)
7. [Benefits of Our Structure](#benefits-of-our-structure)
8. [Practice Exercises](#practice-exercises)

---

## What is a Monorepo?

### Definition

A **monorepo** (monolithic repository) is a single Git repository that contains multiple projects or packages.

### Our Monorepo Structure

```
cursor-social-monorepo/
├── apps/              # Applications (frontend, mobile, etc.)
│   └── web/           # Next.js frontend
├── services/          # Backend services
│   └── api/           # Fastify API server
├── packages/          # Shared packages
│   └── types/         # Shared TypeScript types
└── docs/              # Documentation
```

### Real-World Analogy

Think of a monorepo like an **apartment building**:
- **Building** = Monorepo (one repository)
- **Apartments** = Apps/Services (separate projects)
- **Shared spaces** = Packages (shared code)
- **Building rules** = Workspace configuration

---

## Monorepo vs Multi-repo

### Multi-repo Approach

```
repo-frontend/     (separate Git repo)
repo-backend/      (separate Git repo)
repo-shared/       (separate Git repo)
```

**Pros:**
- ✅ Clear separation
- ✅ Independent versioning
- ✅ Smaller repositories

**Cons:**
- ❌ Hard to share code
- ❌ Version mismatches
- ❌ Multiple places to make changes
- ❌ Harder to coordinate releases

### Monorepo Approach (What We Use)

```
monorepo/
  apps/
    frontend/
    mobile/
  services/
    api/
    worker/
  packages/
    shared-types/
    ui-components/
```

**Pros:**
- ✅ Easy code sharing
- ✅ Single source of truth
- ✅ Atomic commits across projects
- ✅ Easier refactoring
- ✅ Consistent tooling

**Cons:**
- ❌ Larger repository
- ❌ Need tooling (pnpm, Turbo)
- ❌ Can be overwhelming for beginners

---

## Our Project Structure

### Directory Breakdown

```
cursor-social-monorepo/
│
├── apps/
│   └── web/                    # Frontend application
│       ├── app/                # Next.js app directory
│       │   ├── page.tsx        # Home page (/)
│       │   ├── login/
│       │   │   └── page.tsx    # Login page (/login)
│       │   └── layout.tsx      # Root layout
│       ├── package.json        # Frontend dependencies
│       └── next.config.ts      # Next.js configuration
│
├── services/
│   └── api/                    # Backend API service
│       ├── src/
│       │   └── index.ts        # API server entry point
│       ├── prisma/
│       │   ├── schema.prisma   # Database schema
│       │   └── seed.ts         # Database seed script
│       └── package.json        # Backend dependencies
│
├── packages/
│   └── types/                  # Shared TypeScript types
│       ├── index.ts            # Type definitions
│       └── package.json        # Package configuration
│
├── docs/                       # Documentation (this tutorial!)
│
├── package.json                # Root package.json
├── pnpm-workspace.yaml         # Workspace configuration
└── turbo.json                  # Turbo configuration
```

### Why This Structure?

1. **Separation of Concerns**
   - Frontend (`apps/web`) - UI and user interactions
   - Backend (`services/api`) - Business logic and database
   - Shared (`packages/types`) - Common types

2. **Scalability**
   - Easy to add new apps (mobile, admin panel)
   - Easy to add new services (worker, analytics)
   - Easy to add new packages (UI components, utilities)

3. **Code Sharing**
   - Types shared between frontend and backend
   - No version mismatches
   - Single source of truth

---

## pnpm Workspaces

pnpm is a **package manager** (like npm or yarn) that supports workspaces for monorepos.

### Workspace Configuration

```yaml
# pnpm-workspace.yaml
packages:
  - 'apps/*'      # All apps in apps/ directory
  - 'services/*'  # All services in services/ directory
  - 'packages/*'  # All packages in packages/ directory
```

This tells pnpm:
- These directories contain packages
- They can depend on each other
- Install dependencies for all of them

### Installing Dependencies

```bash
# Install all dependencies (root + all workspaces)
pnpm install

# Install dependency in specific workspace
pnpm add express --filter api

# Install dependency in root
pnpm add -w typescript
```

### Workspace Protocol

```json
// packages/types/package.json
{
  "name": "@repo/types",
  "version": "1.0.0"
}

// apps/web/package.json
{
  "dependencies": {
    "@repo/types": "workspace:*"  // ← Links to local package
  }
}
```

The `workspace:*` protocol tells pnpm:
- This is a local workspace package
- Link it directly (no npm registry)
- Always use the local version

### Real Example from Our Project

```json
// packages/types/package.json
{
  "name": "@repo/types"
}

// apps/web/package.json
{
  "dependencies": {
    "@repo/types": "workspace:*"
  }
}

// services/api/package.json
{
  "dependencies": {
    "@repo/types": "workspace:*"
  }
}
```

Both frontend and backend use the same types package!

---

## Shared Packages

### Why Share Code?

**Without shared packages:**
```typescript
// apps/web/src/types.ts
export interface User {
  id: string;
  email: string;
}

// services/api/src/types.ts
export interface User {  // Duplicate! Can get out of sync
  id: string;
  email: string;
}
```

**With shared packages:**
```typescript
// packages/types/index.ts
export interface User {
  id: string;
  email: string;
}

// Both apps/web and services/api import from @repo/types
import { User } from '@repo/types';
```

### Real Example from Our Project

```typescript
// packages/types/index.ts
export interface User {
  id: string;
  email: string;
  name?: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

// apps/web/app/login/page.tsx
import type { LoginResponse } from '@repo/types';

// services/api/src/index.ts
import type { LoginResponse } from '@repo/types';
```

**Benefits:**
- ✅ Single source of truth
- ✅ Type safety across projects
- ✅ No version mismatches
- ✅ Easy refactoring

---

## Turbo

Turbo is a **build system** that speeds up monorepo development.

### What Turbo Does

1. **Caching** - Remembers what's already built
2. **Parallel Execution** - Runs tasks in parallel
3. **Task Dependencies** - Understands what depends on what

### Turbo Configuration

```json
// turbo.json
{
  "tasks": {
    "build": {
      "dependsOn": ["^build"],  // Build dependencies first
      "outputs": [".next/**", "dist/**"]
    },
    "dev": {
      "cache": false,            // Don't cache dev tasks
      "persistent": true         // Keep running
    }
  }
}
```

### Using Turbo

```bash
# Run dev in all workspaces
pnpm dev
# or
turbo run dev

# Run build in all workspaces
pnpm build
# or
turbo run build

# Run specific task in specific workspace
turbo run build --filter=web
```

### Real Example from Our Project

```json
// package.json (root)
{
  "scripts": {
    "dev": "turbo run dev",    // Run dev in all workspaces
    "build": "turbo run build" // Run build in all workspaces
  }
}

// When you run `pnpm dev`:
// 1. Starts Next.js dev server (apps/web)
// 2. Starts Fastify server (services/api)
// Both run in parallel!
```

---

## Benefits of Our Structure

### 1. Type Safety Across Projects

```typescript
// packages/types/index.ts
export interface User {
  id: string;
  email: string;
}

// Frontend and backend both use the same type
// TypeScript ensures they match!
```

### 2. Easy Refactoring

```typescript
// Change User interface in one place
// TypeScript errors show up everywhere it's used
// Fix once, works everywhere
```

### 3. Consistent Tooling

```json
// All workspaces use same:
// - TypeScript version
// - ESLint config
// - Build tools
```

### 4. Atomic Commits

```bash
# One commit can update:
# - Frontend code
# - Backend code
# - Shared types
# All together, ensuring consistency
```

### 5. Easy Onboarding

```
New developer:
1. Clone one repository
2. Run `pnpm install`
3. Run `pnpm dev`
4. Everything works!
```

---

## Practice Exercises

### Exercise 1: Explore Structure
Navigate through the project and identify:
- Where is the frontend code?
- Where is the backend code?
- Where are shared types?
- How are they connected?

### Exercise 2: Add a Shared Type
1. Add a new interface to `packages/types/index.ts`
2. Use it in both frontend and backend
3. Verify TypeScript recognizes it

### Exercise 3: Create a New Package
Create a new shared package:
1. Create `packages/utils/` directory
2. Add a utility function (e.g., `formatDate`)
3. Use it in both frontend and backend

### Exercise 4: Understand Dependencies
Look at `package.json` files:
1. What dependencies does the frontend have?
2. What dependencies does the backend have?
3. What do they share?

---

## 🎯 Key Takeaways

1. ✅ Monorepo = one repository with multiple projects
2. ✅ pnpm workspaces manage dependencies across projects
3. ✅ Shared packages prevent code duplication
4. ✅ Turbo speeds up builds and development
5. ✅ This structure scales well as projects grow
6. ✅ Type safety across projects with shared types

---

## ➡️ Next Steps

Ready to see it all come together? Move to:
**[09-PROJECT-WALKTHROUGH.md](./09-PROJECT-WALKTHROUGH.md)**

We'll walk through the entire project step-by-step!


