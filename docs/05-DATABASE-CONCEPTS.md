# Module 5: Database Concepts

Databases store and organize data so your application can retrieve, update, and manage information efficiently.

## 📚 Table of Contents
1. [What is a Database?](#what-is-a-database)
2. [Relational vs Non-Relational](#relational-vs-non-relational)
3. [SQL Basics](#sql-basics)
4. [Tables, Rows, and Columns](#tables-rows-and-columns)
5. [Primary Keys and Foreign Keys](#primary-keys-and-foreign-keys)
6. [CRUD Operations](#crud-operations)
7. [PostgreSQL](#postgresql)
8. [Practice Exercises](#practice-exercises)

---

## What is a Database?

### The Problem Databases Solve

Without a database:
- ❌ Data is lost when server restarts
- ❌ Can't query or filter data efficiently
- ❌ No relationships between data
- ❌ No data validation or constraints
- ❌ Hard to scale

With a database:
- ✅ Data persists permanently
- ✅ Fast queries and filtering
- ✅ Relationships between data
- ✅ Data validation and constraints
- ✅ Handles millions of records

### Real-World Analogy

Think of a database like a **filing cabinet**:
- **Database** = The entire filing cabinet
- **Table** = A drawer (e.g., "Users", "Orders")
- **Row** = A single file/folder
- **Column** = A field on the file (e.g., "Name", "Email")

---

## Relational vs Non-Relational

### Relational Databases (SQL)

**What we're using: PostgreSQL**

- Data stored in **tables** with rows and columns
- Tables can have **relationships** with each other
- Uses **SQL** (Structured Query Language)
- Examples: PostgreSQL, MySQL, SQLite

```
Users Table          Orders Table
┌────┬────────┐      ┌────┬──────────┬──────┐
│ id │ name   │      │ id │ user_id  │ total│
├────┼────────┤      ├────┼──────────┼──────┤
│ 1  │ Alice  │──────│ 1  │ 1        │ 100  │
│ 2  │ Bob    │      │ 2  │ 1        │ 200  │
└────┴────────┘      └────┴──────────┴──────┘
```

### Non-Relational Databases (NoSQL)

- Data stored as **documents** or **key-value pairs**
- More flexible structure
- Examples: MongoDB, Redis, DynamoDB

```json
// MongoDB document
{
  "_id": "123",
  "name": "Alice",
  "orders": [
    { "id": 1, "total": 100 },
    { "id": 2, "total": 200 }
  ]
}
```

**We're using PostgreSQL (relational) because:**
- ✅ Better for structured data
- ✅ Strong relationships
- ✅ ACID compliance (data integrity)
- ✅ Industry standard

---

## SQL Basics

SQL (Structured Query Language) is the language used to interact with relational databases.

### Basic SQL Commands

```sql
-- SELECT: Retrieve data
SELECT * FROM users;
SELECT name, email FROM users;

-- WHERE: Filter data
SELECT * FROM users WHERE age > 25;
SELECT * FROM users WHERE email = 'alice@example.com';

-- INSERT: Add new data
INSERT INTO users (name, email, age) 
VALUES ('Alice', 'alice@example.com', 30);

-- UPDATE: Modify existing data
UPDATE users 
SET age = 31 
WHERE email = 'alice@example.com';

-- DELETE: Remove data
DELETE FROM users WHERE email = 'alice@example.com';
```

### Joins (Combining Tables)

```sql
-- Get users with their orders
SELECT users.name, orders.total
FROM users
JOIN orders ON users.id = orders.user_id;
```

---

## Tables, Rows, and Columns

### Table Structure

A table is like a spreadsheet:

```
Users Table
┌────┬──────────┬───────────────────┬─────┐
│ id │ name     │ email             │ age │
├────┼──────────┼───────────────────┼─────┤
│ 1  │ Alice    │ alice@example.com │ 30  │
│ 2  │ Bob      │ bob@example.com   │ 25  │
│ 3  │ Charlie  │ charlie@example   │ 35  │
└────┴──────────┴───────────────────┴─────┘
```

**Columns (Fields):**
- `id` - Unique identifier
- `name` - User's name
- `email` - User's email
- `age` - User's age

**Rows (Records):**
- Each row represents one user
- Row 1: Alice
- Row 2: Bob
- Row 3: Charlie

### Data Types

Each column has a data type:

```sql
CREATE TABLE users (
  id        VARCHAR(36),    -- String (UUID)
  name      VARCHAR(100),  -- String (max 100 chars)
  email     VARCHAR(255),  -- String (max 255 chars)
  age       INTEGER,       -- Number
  is_active BOOLEAN,       -- True/False
  created_at TIMESTAMP     -- Date and time
);
```

---

## Primary Keys and Foreign Keys

### Primary Key

A **primary key** uniquely identifies each row in a table.

```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,  -- ← Primary Key
  name VARCHAR(100),
  email VARCHAR(255)
);
```

**Rules:**
- ✅ Must be unique
- ✅ Cannot be null
- ✅ One per table

### Foreign Key

A **foreign key** creates a relationship between tables.

```sql
-- Users table
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100)
);

-- Orders table
CREATE TABLE orders (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36),           -- ← Foreign Key
  total DECIMAL(10, 2),
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

**This means:**
- An order must belong to a user
- You can't create an order for a non-existent user
- Deleting a user might affect their orders (depending on constraints)

### Real Example from Our Project

```prisma
// From services/api/prisma/schema.prisma
model User {
  id        String   @id @default(uuid())  // ← Primary Key
  email     String   @unique
  password  String
  name      String?
  createdAt DateTime @default(now())
}
```

**Breaking it down:**
- `id` - Primary key, automatically generated UUID
- `email` - Unique constraint (no duplicates)
- `password` - Required string
- `name` - Optional string (`?` means nullable)
- `createdAt` - Timestamp, defaults to now

---

## CRUD Operations

CRUD stands for **Create, Read, Update, Delete** - the four basic operations.

### Create (INSERT)

```sql
-- Add a new user
INSERT INTO users (id, email, password, name)
VALUES (
  '550e8400-e29b-41d4-a716-446655440000',
  'alice@example.com',
  'hashed_password_here',
  'Alice'
);
```

### Read (SELECT)

```sql
-- Get all users
SELECT * FROM users;

-- Get specific user
SELECT * FROM users WHERE email = 'alice@example.com';

-- Get specific fields
SELECT name, email FROM users;
```

### Update (UPDATE)

```sql
-- Update user's name
UPDATE users 
SET name = 'Alice Smith'
WHERE email = 'alice@example.com';
```

### Delete (DELETE)

```sql
-- Delete a user
DELETE FROM users WHERE email = 'alice@example.com';
```

---

## PostgreSQL

PostgreSQL is a powerful, open-source relational database.

### Why PostgreSQL?

- ✅ Free and open-source
- ✅ Highly reliable and stable
- ✅ Supports complex queries
- ✅ ACID compliant (data integrity)
- ✅ Great performance
- ✅ Widely used in production

### Connecting to PostgreSQL

```typescript
// Connection string format
DATABASE_URL="postgresql://username:password@localhost:5432/database_name"

// Example
DATABASE_URL="postgresql://postgres:password@localhost:5432/myapp"
```

### Basic PostgreSQL Commands

```sql
-- Create database
CREATE DATABASE myapp;

-- Connect to database
\c myapp

-- List all tables
\dt

-- Describe a table
\d users

-- Exit
\q
```

### Data Types in PostgreSQL

```sql
-- Common types
VARCHAR(n)      -- Variable length string (max n chars)
TEXT            -- Unlimited length string
INTEGER         -- Whole number
BIGINT          -- Large whole number
DECIMAL(p, s)   -- Decimal number (precision, scale)
BOOLEAN         -- True/False
TIMESTAMP       -- Date and time
UUID            -- Universally unique identifier
```

---

## Practice Exercises

### Exercise 1: Design a Table
Design a `products` table with:
- `id` (primary key, UUID)
- `name` (string, required)
- `price` (decimal, required)
- `description` (text, optional)
- `in_stock` (boolean, default true)
- `created_at` (timestamp, auto)

### Exercise 2: Write SQL Queries
Given a `users` table, write SQL to:
1. Get all users over 25
2. Get user with email "alice@example.com"
3. Update user's name to "Alice Smith" where email is "alice@example.com"
4. Delete user with email "bob@example.com"

### Exercise 3: Relationships
Design two related tables:
- `authors` (id, name, email)
- `books` (id, title, author_id, published_year)

Write SQL to:
1. Get all books with their author names
2. Get all books by a specific author

### Exercise 4: Constraints
What constraints would you add to:
- Email field (must be unique, must be valid email format)
- Age field (must be between 0 and 150)
- Price field (must be positive)

---

## 🎯 Key Takeaways

1. ✅ Databases store data permanently
2. ✅ Relational databases use tables with relationships
3. ✅ SQL is the language for querying databases
4. ✅ Primary keys uniquely identify rows
5. ✅ Foreign keys create relationships between tables
6. ✅ CRUD: Create, Read, Update, Delete
7. ✅ PostgreSQL is a powerful, reliable database

---

## ➡️ Next Steps

Ready to use Prisma? Move to:
**[06-PRISMA-ORM.md](./06-PRISMA-ORM.md)**

Prisma makes working with databases much easier than writing raw SQL!


