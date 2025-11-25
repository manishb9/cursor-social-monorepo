# Module 7: Backend API Development

APIs (Application Programming Interfaces) allow your frontend to communicate with your backend. In this module, we'll learn how to build REST APIs with Fastify.

## 📚 Table of Contents
1. [What is an API?](#what-is-an-api)
2. [REST APIs](#rest-apis)
3. [Fastify Framework](#fastify-framework)
4. [HTTP Methods](#http-methods)
5. [Request and Response](#request-and-response)
6. [Error Handling](#error-handling)
7. [CORS](#cors)
8. [Authentication](#authentication)
9. [Practice Exercises](#practice-exercises)

---

## What is an API?

### The Problem APIs Solve

**Without an API:**
- Frontend and backend are tightly coupled
- Can't reuse backend logic
- Hard to support multiple clients (web, mobile, etc.)

**With an API:**
- Frontend and backend are separate
- Backend can serve multiple clients
- Clear contract between frontend and backend

### API Analogy

Think of an API like a **restaurant menu**:
- **Menu** = API documentation (what you can order)
- **Kitchen** = Backend (prepares the food)
- **Waiter** = API (takes your order, brings food)
- **You** = Frontend (makes requests)

### How APIs Work

```
Frontend (Browser)          Backend (Server)
     │                            │
     │  1. HTTP Request           │
     ├───────────────────────────>│
     │   GET /api/users           │
     │                            │
     │                            │  2. Query Database
     │                            ├─────────────────>│
     │                            │                 │
     │                            │  3. Return Data │
     │                            │<─────────────────┤
     │                            │
     │  4. HTTP Response          │
     │<───────────────────────────┤
     │   { users: [...] }         │
     │                            │
```

---

## REST APIs

REST (Representational State Transfer) is a set of principles for designing web APIs.

### REST Principles

1. **Stateless** - Each request contains all information needed
2. **Resource-based** - URLs represent resources
3. **HTTP Methods** - Use GET, POST, PUT, DELETE
4. **JSON** - Data format (usually)

### RESTful URL Structure

```
GET    /api/users          → Get all users
GET    /api/users/123      → Get user with id 123
POST   /api/users          → Create new user
PUT    /api/users/123      → Update user 123
DELETE /api/users/123      → Delete user 123
```

---

## Fastify Framework

Fastify is a **fast, low-overhead web framework** for Node.js. It's similar to Express but faster.

### Why Fastify?

- ✅ Very fast performance
- ✅ Built-in TypeScript support
- ✅ Schema validation
- ✅ Plugin ecosystem
- ✅ Great developer experience

### Basic Fastify Server

```typescript
import Fastify from 'fastify';

// Create Fastify instance
const fastify = Fastify({ logger: true });

// Define a route
fastify.get('/', async (request, reply) => {
  return { message: 'Hello, World!' };
});

// Start server
const start = async () => {
  try {
    await fastify.listen({ port: 4000 });
    console.log('Server running on http://localhost:4000');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
```

### Real Example from Our Project

```typescript
// services/api/src/index.ts
import Fastify from 'fastify';
import { PrismaClient } from '@prisma/client';

const fastify = Fastify({ logger: true });
const prisma = new PrismaClient();

// Health check route
fastify.get('/', async () => {
  return { status: "API is running" };
});

// Start server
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

---

## HTTP Methods

### GET - Retrieve Data

```typescript
// Get all users
fastify.get('/users', async (request, reply) => {
  const users = await prisma.user.findMany();
  return users;
});

// Get single user
fastify.get('/users/:id', async (request, reply) => {
  const { id } = request.params as { id: string };
  const user = await prisma.user.findUnique({
    where: { id }
  });
  
  if (!user) {
    return reply.status(404).send({ error: 'User not found' });
  }
  
  return user;
});
```

### POST - Create Data

```typescript
// Create new user
fastify.post('/users', async (request, reply) => {
  const { email, name, password } = request.body as {
    email: string;
    name: string;
    password: string;
  };
  
  const user = await prisma.user.create({
    data: { email, name, password }
  });
  
  return reply.status(201).send(user);
});
```

### PUT/PATCH - Update Data

```typescript
// Update user
fastify.put('/users/:id', async (request, reply) => {
  const { id } = request.params as { id: string };
  const { name } = request.body as { name: string };
  
  const user = await prisma.user.update({
    where: { id },
    data: { name }
  });
  
  return user;
});
```

### DELETE - Remove Data

```typescript
// Delete user
fastify.delete('/users/:id', async (request, reply) => {
  const { id } = request.params as { id: string };
  
  await prisma.user.delete({
    where: { id }
  });
  
  return reply.status(204).send();
});
```

---

## Request and Response

### Request Object

The `request` object contains information about the incoming request.

```typescript
fastify.post('/users', async (request, reply) => {
  // URL parameters (e.g., /users/:id)
  const { id } = request.params as { id: string };
  
  // Query parameters (e.g., ?page=1&limit=10)
  const { page, limit } = request.query as { page?: string; limit?: string };
  
  // Request body (JSON data)
  const { email, name } = request.body as {
    email: string;
    name: string;
  };
  
  // Headers
  const authToken = request.headers.authorization;
  
  // Method and URL
  console.log(request.method);  // "POST"
  console.log(request.url);     // "/users"
});
```

### Response Object

The `reply` object is used to send responses.

```typescript
fastify.get('/users', async (request, reply) => {
  // Send JSON response (default status 200)
  return { users: [...] };
  
  // Send with custom status
  return reply.status(201).send({ message: 'Created' });
  
  // Send error
  return reply.status(404).send({ error: 'Not found' });
  
  // Set headers
  reply.header('X-Custom-Header', 'value');
  return { data: '...' };
});
```

### Real Example from Our Project

```typescript
// services/api/src/index.ts
fastify.post<LoginRequest>('/login', async (request, reply) => {
  // Extract data from request body
  const { loginId, password } = request.body;
  
  // Query database
  const user = await prisma.user.findUnique({
    where: { email: loginId }
  });
  
  // Handle errors
  if (!user) {
    return reply.status(401).send({
      error: "Invalid credentials",
      message: "Incorrect Login ID or Password"
    });
  }
  
  // Verify password
  const isMatch = await bcrypt.compare(password, user.password);
  
  if (!isMatch) {
    return reply.status(401).send({
      error: "Invalid credentials",
      message: "Incorrect Login ID or Password"
    });
  }
  
  // Success response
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

---

## Error Handling

### Try-Catch Blocks

```typescript
fastify.post('/users', async (request, reply) => {
  try {
    const { email, name } = request.body as {
      email: string;
      name: string;
    };
    
    const user = await prisma.user.create({
      data: { email, name }
    });
    
    return reply.status(201).send(user);
  } catch (error) {
    // Handle database errors
    if (error.code === 'P2002') {
      return reply.status(409).send({
        error: 'Email already exists'
      });
    }
    
    // Generic error
    return reply.status(500).send({
      error: 'Internal server error'
    });
  }
});
```

### Status Codes

```typescript
// Success
200 OK           // Successful GET, PUT, PATCH
201 Created      // Successful POST
204 No Content   // Successful DELETE

// Client Errors
400 Bad Request  // Invalid request data
401 Unauthorized // Not authenticated
403 Forbidden    // Not authorized
404 Not Found    // Resource doesn't exist
409 Conflict     // Resource conflict (e.g., duplicate)

// Server Errors
500 Internal Server Error // Server error
```

### Real Example from Our Project

```typescript
// services/api/src/index.ts
fastify.post<LoginRequest>('/login', async (request, reply) => {
  const { loginId, password } = request.body;
  
  const user = await prisma.user.findUnique({
    where: { email: loginId }
  });
  
  // 401 Unauthorized - invalid credentials
  if (!user) {
    return reply.status(401).send({
      error: "Invalid credentials",
      message: "Incorrect Login ID or Password"
    });
  }
  
  const isMatch = await bcrypt.compare(password, user.password);
  
  if (!isMatch) {
    return reply.status(401).send({
      error: "Invalid credentials",
      message: "Incorrect Login ID or Password"
    });
  }
  
  // 200 OK - success
  return reply.send(response);
});
```

---

## CORS

CORS (Cross-Origin Resource Sharing) allows your frontend (running on one port) to make requests to your backend (running on another port).

### The Problem

```
Frontend: http://localhost:3000 (Next.js)
Backend:  http://localhost:4000 (Fastify)

Browser blocks requests between different origins!
```

### The Solution

```typescript
import cors from '@fastify/cors';

// Register CORS plugin
fastify.register(cors, {
  origin: ["http://localhost:3000"],  // Allow requests from frontend
  methods: ["GET", "POST"]            // Allowed HTTP methods
});
```

### Real Example from Our Project

```typescript
// services/api/src/index.ts
import cors from '@fastify/cors';

fastify.register(cors, {
  origin: ["http://localhost:3000"],  // Next.js frontend
  methods: ["GET", "POST"]
});
```

---

## Authentication

### Password Hashing

**Never store passwords in plain text!** Always hash them.

```typescript
import bcrypt from 'bcryptjs';

// Hash password (when creating user)
const hashedPassword = await bcrypt.hash('password123', 10);

// Verify password (when logging in)
const isMatch = await bcrypt.compare('password123', hashedPassword);
```

### Real Example from Our Project

```typescript
// services/api/src/index.ts
import bcrypt from 'bcryptjs';

// When user logs in
const user = await prisma.user.findUnique({
  where: { email: loginId }
});

// Compare provided password with stored hash
const isMatch = await bcrypt.compare(password, user.password);

if (!isMatch) {
  return reply.status(401).send({
    error: "Invalid credentials"
  });
}
```

### JWT Tokens (Future)

```typescript
// After successful login, generate token
import jwt from 'jsonwebtoken';

const token = jwt.sign(
  { userId: user.id },
  process.env.JWT_SECRET!,
  { expiresIn: '7d' }
);

// Return token to frontend
return reply.send({
  token,
  user: { id: user.id, email: user.email }
});
```

---

## Practice Exercises

### Exercise 1: Create User Endpoint
Create a POST `/users` endpoint that:
- Accepts email, name, and password
- Hashes the password
- Creates user in database
- Returns created user (without password)

### Exercise 2: Get User Endpoint
Create a GET `/users/:id` endpoint that:
- Gets user by ID
- Returns 404 if not found
- Returns user data (without password)

### Exercise 3: Update User Endpoint
Create a PUT `/users/:id` endpoint that:
- Updates user's name
- Returns 404 if user not found
- Returns updated user

### Exercise 4: Error Handling
Add proper error handling to all endpoints:
- Handle database errors
- Return appropriate status codes
- Provide helpful error messages

---

## 🎯 Key Takeaways

1. ✅ APIs allow frontend and backend to communicate
2. ✅ REST APIs use HTTP methods (GET, POST, PUT, DELETE)
3. ✅ Fastify is a fast Node.js web framework
4. ✅ Request contains params, query, body, headers
5. ✅ Reply is used to send responses with status codes
6. ✅ Always handle errors properly
7. ✅ CORS allows cross-origin requests
8. ✅ Never store passwords in plain text - always hash!

---

## ➡️ Next Steps

Ready to understand the project structure? Move to:
**[08-MONOREPO-ARCHITECTURE.md](./08-MONOREPO-ARCHITECTURE.md)**

Learn how monorepos organize large codebases!


