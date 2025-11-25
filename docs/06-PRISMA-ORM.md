# Module 6: Prisma ORM

Prisma is a **modern database toolkit** that makes working with databases easier and safer. Instead of writing raw SQL, you write TypeScript code.

## 📚 Table of Contents
1. [What is an ORM?](#what-is-an-orm)
2. [Why Prisma?](#why-prisma)
3. [Prisma Schema](#prisma-schema)
4. [Prisma Client](#prisma-client)
5. [Basic Operations](#basic-operations)
6. [Relationships](#relationships)
7. [Migrations](#migrations)
8. [Practice Exercises](#practice-exercises)

---

## What is an ORM?

### The Problem ORMs Solve

**Without ORM (Raw SQL):**
```typescript
// Writing raw SQL - error-prone, not type-safe
const result = await db.query(
  'SELECT * FROM users WHERE email = $1',
  [email]
);
// What if table structure changes? No type checking!
```

**With Prisma (Type-safe):**
```typescript
// Type-safe, autocomplete, catches errors
const user = await prisma.user.findUnique({
  where: { email: email }
});
// TypeScript knows the exact structure of 'user'!
```

### What ORM Stands For

**ORM = Object-Relational Mapping**

- Maps database tables to JavaScript/TypeScript objects
- Converts database rows to objects
- Provides a programming interface instead of SQL

---

## Why Prisma?

### Prisma Benefits

1. **Type Safety** - TypeScript knows your data structure
2. **Autocomplete** - IDE suggests available fields and methods
3. **Migration System** - Easy database schema changes
4. **Query Builder** - Write queries in TypeScript, not SQL
5. **Developer Experience** - Great tooling and error messages

### Prisma vs Raw SQL

```typescript
// Raw SQL
const users = await db.query(`
  SELECT id, name, email 
  FROM users 
  WHERE age > $1 
  ORDER BY name ASC
`, [25]);

// Prisma (much cleaner!)
const users = await prisma.user.findMany({
  where: { age: { gt: 25 } },
  select: { id: true, name: true, email: true },
  orderBy: { name: 'asc' }
});
```

---

## Prisma Schema

The **schema file** defines your database structure. Prisma uses this to generate types and migrations.

### Basic Schema Structure

```prisma
// schema.prisma

// 1. Generator - generates Prisma Client
generator client {
  provider = "prisma-client-js"
}

// 2. Data Source - database connection
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// 3. Models - database tables
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String?
  createdAt DateTime @default(now())
}
```

### Real Example from Our Project

```prisma
// services/api/prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  password  String
  name      String?
  createdAt DateTime @default(now())
}
```

**Breaking it down:**

1. **Generator**: Tells Prisma to generate a JavaScript/TypeScript client
2. **Datasource**: 
   - `provider = "postgresql"` - We're using PostgreSQL
   - `url = env("DATABASE_URL")` - Connection string from environment variable
3. **Model User**: Defines the `users` table
   - `id String @id @default(uuid())` - Primary key, auto-generated UUID
   - `email String @unique` - Unique email (no duplicates)
   - `password String` - Required password field
   - `name String?` - Optional name (`?` means nullable)
   - `createdAt DateTime @default(now())` - Auto-set timestamp

### Field Types

```prisma
model Example {
  // Strings
  id      String   @id @default(uuid())
  email   String   @unique
  name    String?
  
  // Numbers
  age     Int?
  price   Float?
  
  // Booleans
  isActive Boolean @default(true)
  
  // Dates
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Enums
  role     Role     @default(USER)
}

enum Role {
  USER
  ADMIN
  MODERATOR
}
```

### Field Attributes

```prisma
model User {
  id        String   @id              // Primary key
  email     String   @unique          // Unique constraint
  name      String?                   // Optional (nullable)
  age       Int      @default(18)     // Default value
  createdAt DateTime @default(now()) // Auto-set on create
  updatedAt DateTime @updatedAt       // Auto-update on change
}
```

---

## Prisma Client

Prisma Client is the **generated TypeScript client** that lets you interact with your database.

### Generating Prisma Client

```bash
# Generate the client (run after schema changes)
npx prisma generate

# Or if using pnpm
pnpm prisma generate
```

### Using Prisma Client

```typescript
import { PrismaClient } from '@prisma/client';

// Create an instance
const prisma = new PrismaClient();

// Use it to query the database
const users = await prisma.user.findMany();
```

### Real Example from Our Project

```typescript
// services/api/src/index.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Find user by email
const user = await prisma.user.findUnique({
  where: { email: loginId }
});
```

---

## Basic Operations

### Create (Insert)

```typescript
// Create a single user
const user = await prisma.user.create({
  data: {
    email: 'alice@example.com',
    password: 'hashed_password',
    name: 'Alice'
  }
});
```

### Read (Select)

```typescript
// Find all users
const users = await prisma.user.findMany();

// Find unique user (by unique field)
const user = await prisma.user.findUnique({
  where: { email: 'alice@example.com' }
});

// Find first user matching condition
const user = await prisma.user.findFirst({
  where: { name: { contains: 'Alice' } }
});

// Find many with conditions
const users = await prisma.user.findMany({
  where: {
    name: { contains: 'Alice' }
  },
  orderBy: {
    createdAt: 'desc'
  },
  take: 10  // Limit to 10 results
});
```

### Update

```typescript
// Update a user
const user = await prisma.user.update({
  where: { email: 'alice@example.com' },
  data: {
    name: 'Alice Smith'
  }
});

// Update many users
await prisma.user.updateMany({
  where: { isActive: false },
  data: { isActive: true }
});
```

### Delete

```typescript
// Delete a user
await prisma.user.delete({
  where: { email: 'alice@example.com' }
});

// Delete many users
await prisma.user.deleteMany({
  where: { isActive: false }
});
```

### Upsert (Update or Insert)

```typescript
// Update if exists, create if not
const user = await prisma.user.upsert({
  where: { email: 'alice@example.com' },
  update: { name: 'Alice Updated' },
  create: {
    email: 'alice@example.com',
    password: 'hashed_password',
    name: 'Alice'
  }
});
```

### Real Example from Our Project

```typescript
// services/api/prisma/seed.ts
const user = await prisma.user.upsert({
  where: { email: email },
  update: {},
  create: {
    email: email,
    password: hashedPassword,
    name: 'Alice Admin',
  },
});
```

---

## Relationships

### One-to-Many Relationship

```prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  posts     Post[]   // One user has many posts
}

model Post {
  id        String   @id @default(uuid())
  title     String
  content   String
  authorId  String
  author    User     @relation(fields: [authorId], references: [id])
}
```

### Using Relationships

```typescript
// Create post with user
const post = await prisma.post.create({
  data: {
    title: 'My First Post',
    content: 'Hello World',
    author: {
      connect: { email: 'alice@example.com' }
    }
  }
});

// Get user with posts
const user = await prisma.user.findUnique({
  where: { email: 'alice@example.com' },
  include: { posts: true }  // Include related posts
});

// Now user.posts is available!
console.log(user.posts);
```

---

## Migrations

Migrations are **version control for your database schema**. They track changes over time.

### Creating a Migration

```bash
# Create a new migration
npx prisma migrate dev --name add_user_table

# This will:
# 1. Create migration files
# 2. Apply migration to database
# 3. Regenerate Prisma Client
```

### Migration Files

```
prisma/
  migrations/
    20241122092649_init_user_table/
      migration.sql
```

### Real Example from Our Project

```sql
-- prisma/migrations/20241122092649_init_user_table/migration.sql
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
```

### Applying Migrations

```bash
# Development (creates migration and applies)
npx prisma migrate dev

# Production (only applies existing migrations)
npx prisma migrate deploy
```

### Resetting Database

```bash
# Reset database and apply all migrations (⚠️ deletes all data!)
npx prisma migrate reset
```

---

## Practice Exercises

### Exercise 1: Create a Schema
Create a Prisma schema for a blog with:
- `User` model (id, email, name)
- `Post` model (id, title, content, authorId)
- Relationship: User has many Posts

### Exercise 2: Write Prisma Queries
Given a User model, write Prisma queries to:
1. Create a new user
2. Find user by email
3. Update user's name
4. Get all users ordered by createdAt
5. Delete a user

### Exercise 3: Seed Data
Create a seed script that:
- Creates 3 users
- Creates 5 posts (some for each user)
- Uses upsert to avoid duplicates

### Exercise 4: Relationships
Write a query to:
- Get a user with all their posts
- Create a post and link it to a user
- Get all posts with their author information

---

## 🎯 Key Takeaways

1. ✅ Prisma is a type-safe ORM for TypeScript
2. ✅ Schema file defines database structure
3. ✅ Prisma Client is the generated TypeScript client
4. ✅ Migrations track database schema changes
5. ✅ Relationships are defined in the schema
6. ✅ Prisma provides autocomplete and type safety

---

## ➡️ Next Steps

Ready to build APIs? Move to:
**[07-BACKEND-API.md](./07-BACKEND-API.md)**

Now you'll learn how to use Prisma in a real backend API!


