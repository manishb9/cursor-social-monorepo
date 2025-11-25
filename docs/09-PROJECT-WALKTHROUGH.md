# Module 9: Complete Project Walkthrough

This module walks through the entire project, explaining how everything connects. By the end, you'll understand the full application flow.

## 📚 Table of Contents
1. [Project Overview](#project-overview)
2. [Database Setup](#database-setup)
3. [Backend API Walkthrough](#backend-api-walkthrough)
4. [Frontend Walkthrough](#frontend-walkthrough)
5. [Complete User Flow](#complete-user-flow)
6. [Code Deep Dive](#code-deep-dive)
7. [How to Run the Project](#how-to-run-the-project)

---

## Project Overview

### What This Project Does

This is a **login system** with:
- ✅ User authentication
- ✅ Password hashing (secure)
- ✅ Frontend (Next.js + React)
- ✅ Backend API (Fastify)
- ✅ Database (PostgreSQL + Prisma)

### Architecture Diagram

```
┌─────────────────┐
│   Browser       │
│  (Next.js App)  │
└────────┬────────┘
         │ HTTP Requests
         │ (fetch API)
         ▼
┌─────────────────┐
│  Backend API   │
│   (Fastify)    │
└────────┬────────┘
         │ Prisma Client
         │ (Type-safe queries)
         ▼
┌─────────────────┐
│   PostgreSQL    │
│    Database     │
└─────────────────┘
```

---

## Database Setup

### 1. Database Schema

```prisma
// services/api/prisma/schema.prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  password  String   // Hashed password
  name      String?
  createdAt DateTime @default(now())
}
```

**What this means:**
- Each user has a unique ID (UUID)
- Email must be unique (no duplicates)
- Password is stored (hashed, not plain text)
- Name is optional
- CreatedAt is automatically set

### 2. Database Migration

```bash
# Create and apply migration
cd services/api
npx prisma migrate dev --name init_user_table
```

This creates the `User` table in PostgreSQL.

### 3. Seed Data

```typescript
// services/api/prisma/seed.ts
async function main() {
  const email = 'alice@example.com';
  const rawPassword = 'password123';
  
  // Hash password before storing
  const hashedPassword = await bcrypt.hash(rawPassword, 10);
  
  // Create or update user
  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      password: hashedPassword,
      name: 'Alice Admin',
    },
  });
  
  console.log(`Seeded: ${user.email} with password: ${rawPassword}`);
}
```

**Run seed:**
```bash
npx prisma db seed
```

**Test credentials:**
- Email: `alice@example.com`
- Password: `password123`

---

## Backend API Walkthrough

### 1. Server Setup

```typescript
// services/api/src/index.ts
import Fastify from 'fastify';
import cors from '@fastify/cors';
import { PrismaClient } from '@prisma/client';

// Create Fastify instance with logging
const fastify = Fastify({ logger: true });

// Initialize Prisma Client
const prisma = new PrismaClient();

// Enable CORS (allow frontend to make requests)
fastify.register(cors, {
  origin: ["http://localhost:3000"],  // Next.js runs on port 3000
  methods: ["GET", "POST"]
});
```

**Key points:**
- Fastify handles HTTP requests
- Prisma connects to database
- CORS allows frontend requests

### 2. Health Check Route

```typescript
fastify.get('/', async () => {
  return { status: "API is running" };
});
```

**Test it:**
```bash
curl http://localhost:4000/
# Response: { "status": "API is running" }
```

### 3. Login Route

```typescript
fastify.post<LoginRequest>('/login', async (request, reply) => {
  // 1. Extract credentials from request
  const { loginId, password } = request.body;
  
  // 2. Find user in database
  const user = await prisma.user.findUnique({
    where: { email: loginId }
  });
  
  // 3. Check if user exists
  if (!user) {
    return reply.status(401).send({
      error: "Invalid credentials",
      message: "Incorrect Login ID or Password"
    });
  }
  
  // 4. Verify password (compare with hash)
  const isMatch = await bcrypt.compare(password, user.password);
  
  if (!isMatch) {
    return reply.status(401).send({
      error: "Invalid credentials",
      message: "Incorrect Login ID or Password"
    });
  }
  
  // 5. Success - return token and user data
  const response: LoginResponse = {
    token: "real-jwt-token-placeholder",
    user: {
      id: user.id,
      email: user.email,
      name: user.name || "User"
    }
  };
  
  return reply.send(response);
});
```

**Step-by-step flow:**
1. Receive email and password from frontend
2. Query database for user with that email
3. If not found → return 401 error
4. If found → compare password with stored hash
5. If password wrong → return 401 error
6. If password correct → return success response

### 4. Start Server

```typescript
const start = async () => {
  try {
    await fastify.listen({ port: 4000 });
    console.log("🚀 Backend running on http://localhost:4000");
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
```

**Run backend:**
```bash
cd services/api
pnpm dev
# Server starts on http://localhost:4000
```

---

## Frontend Walkthrough

### 1. Project Structure

```
apps/web/app/
  layout.tsx      # Root layout (wraps all pages)
  page.tsx        # Home page (/)
  login/
    page.tsx      # Login page (/login)
```

### 2. Root Layout

```typescript
// apps/web/app/layout.tsx
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} antialiased`}>
        {children}  {/* Page content goes here */}
      </body>
    </html>
  );
}
```

**What this does:**
- Wraps all pages
- Sets up fonts
- Applies global styles

### 3. Login Page

```typescript
// apps/web/app/login/page.tsx
'use client';  // ← Must be Client Component (uses hooks)

export default function LoginPage() {
  // State management
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Form submission handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();  // Prevent page refresh
    
    setIsLoading(true);
    setError('');
    
    try {
      // Make API request
      const response = await fetch('http://localhost:4000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loginId, password }),
      });
      
      const data = await response.json();
      
      // Check for errors
      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }
      
      // Success!
      console.log("Login Response:", data);
      alert(`Login Successful! Welcome, ${data.user.name}`);
      
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="min-h-screen flex items-center justify-center">
      <form onSubmit={handleSubmit}>
        {/* Form inputs */}
      </form>
    </div>
  );
}
```

**Key components:**
- `useState` - Manages form state
- `handleSubmit` - Handles form submission
- `fetch` - Makes HTTP request to backend
- Error handling - Shows errors to user

### 4. Form UI

```typescript
return (
  <div className="min-h-screen flex items-center justify-center bg-gray-100">
    <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
      <h1 className="text-3xl font-bold text-gray-800">Welcome Back</h1>
      
      {/* Error message */}
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Email input */}
        <input
          type="text"
          value={loginId}
          onChange={(e) => setLoginId(e.target.value)}
          placeholder="user@example.com"
          required
        />
        
        {/* Password input */}
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
        />
        
        {/* Submit button */}
        <button
          type="submit"
          disabled={isLoading}
          className={isLoading ? 'bg-blue-400' : 'bg-blue-600'}
        >
          {isLoading ? 'Verifying...' : 'Sign In'}
        </button>
      </form>
    </div>
  </div>
);
```

**UI features:**
- Centered login form
- Error message display
- Loading state on button
- Responsive design (Tailwind CSS)

---

## Complete User Flow

### Step-by-Step: User Logs In

```
1. User opens browser
   └─> Navigates to http://localhost:3000/login

2. User sees login form
   └─> Enters email: alice@example.com
   └─> Enters password: password123
   └─> Clicks "Sign In"

3. Frontend (React)
   └─> handleSubmit() is called
   └─> Sets isLoading = true
   └─> Makes fetch() request to http://localhost:4000/login
   └─> Sends: { loginId: "alice@example.com", password: "password123" }

4. Backend (Fastify)
   └─> Receives POST /login request
   └─> Extracts loginId and password from request.body
   └─> Queries database: prisma.user.findUnique({ where: { email: loginId } })

5. Database (PostgreSQL)
   └─> Searches for user with email = "alice@example.com"
   └─> Returns user record (if found)

6. Backend (Fastify)
   └─> If user not found → return 401 error
   └─> If user found → bcrypt.compare(password, user.password)
   └─> If password wrong → return 401 error
   └─> If password correct → return 200 success with token and user data

7. Frontend (React)
   └─> Receives response
   └─> If error → setError() and display error message
   └─> If success → show success alert
   └─> Sets isLoading = false
```

### Visual Flow Diagram

```
User Input
    │
    ▼
React Form (loginId, password)
    │
    ▼
fetch('http://localhost:4000/login', { method: 'POST', body: {...} })
    │
    ▼
Fastify POST /login route
    │
    ▼
Prisma: findUnique({ where: { email } })
    │
    ▼
PostgreSQL: SELECT * FROM User WHERE email = ...
    │
    ▼
Backend: bcrypt.compare(password, user.password)
    │
    ▼
Response: { token, user } or { error }
    │
    ▼
React: Update UI (success or error)
```

---

## Code Deep Dive

### 1. Password Security

```typescript
// When creating user (seed.ts)
const hashedPassword = await bcrypt.hash('password123', 10);
// Result: "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy"

// When logging in (index.ts)
const isMatch = await bcrypt.compare('password123', user.password);
// Compares plain text with hash
```

**Why hash passwords?**
- If database is compromised, attackers can't see real passwords
- Hash is one-way (can't reverse it)
- `bcrypt.compare()` safely compares without storing plain text

### 2. Type Safety

```typescript
// packages/types/index.ts
export interface LoginResponse {
  token: string;
  user: User;
}

// Backend uses it
const response: LoginResponse = {
  token: "...",
  user: { ... }
};

// Frontend uses it
const data: LoginResponse = await response.json();
// TypeScript knows the exact structure!
```

**Benefits:**
- Autocomplete in IDE
- Catches errors before runtime
- Documents API contract

### 3. Error Handling

```typescript
// Backend
if (!user) {
  return reply.status(401).send({
    error: "Invalid credentials",
    message: "Incorrect Login ID or Password"
  });
}

// Frontend
try {
  const response = await fetch(...);
  if (!response.ok) {
    throw new Error(data.message);
  }
} catch (err) {
  setError(err.message);  // Show to user
}
```

**Best practices:**
- Generic error messages (don't reveal if email exists)
- Proper HTTP status codes
- User-friendly error messages

---

## How to Run the Project

### Prerequisites

1. **Node.js** (v18 or higher)
2. **pnpm** (`npm install -g pnpm`)
3. **PostgreSQL** (running locally or cloud)

### Step 1: Clone and Install

```bash
# Clone repository
git clone <repository-url>
cd cursor-social-monorepo

# Install all dependencies
pnpm install
```

### Step 2: Database Setup

```bash
# Create .env file in services/api/
cd services/api
echo "DATABASE_URL=postgresql://user:password@localhost:5432/mydb" > .env

# Run migrations
npx prisma migrate dev

# Seed database
npx prisma db seed
```

### Step 3: Start Development Servers

```bash
# From root directory
pnpm dev

# This starts:
# - Frontend: http://localhost:3000
# - Backend: http://localhost:4000
```

### Step 4: Test Login

1. Open http://localhost:3000/login
2. Enter credentials:
   - Email: `alice@example.com`
   - Password: `password123`
3. Click "Sign In"
4. Should see success message!

---

## 🎯 Key Takeaways

1. ✅ Database stores user data (with hashed passwords)
2. ✅ Backend API handles authentication logic
3. ✅ Frontend makes HTTP requests to backend
4. ✅ TypeScript ensures type safety across projects
5. ✅ CORS allows frontend-backend communication
6. ✅ Password hashing keeps data secure
7. ✅ Error handling provides good user experience

---

## ➡️ Next Steps

Ready to practice? Move to:
**[10-HANDS-ON-EXERCISES.md](./10-HANDS-ON-EXERCISES.md)**

Build features and reinforce what you've learned!

---

## 🎓 Congratulations!

You've completed the full project walkthrough! You now understand:
- How the database is structured
- How the backend API works
- How the frontend communicates with backend
- How everything connects together

You're ready to build your own features! 🚀


