# Module 2: TypeScript Basics

TypeScript is JavaScript with **type safety**. It helps catch errors before your code runs and makes your code more maintainable.

## 📚 Table of Contents
1. [What is TypeScript?](#what-is-typescript)
2. [Basic Types](#basic-types)
3. [Functions and Types](#functions-and-types)
4. [Interfaces and Types](#interfaces-and-types)
5. [Optional and Union Types](#optional-and-union-types)
6. [Generics](#generics)
7. [Type Inference](#type-inference)
8. [Practice Exercises](#practice-exercises)

---

## What is TypeScript?

### The Problem TypeScript Solves

```javascript
// JavaScript - No type checking
function add(a, b) {
  return a + b;
}

add(2, 3);        // ✅ 5
add("2", "3");    // ✅ "23" (probably not what you wanted!)
add(2, "3");      // ✅ "23" (definitely not what you wanted!)
```

```typescript
// TypeScript - Catches errors before runtime
function add(a: number, b: number): number {
  return a + b;
}

add(2, 3);        // ✅ 5
add("2", "3");    // ❌ Error: Argument of type 'string' is not assignable to parameter of type 'number'
add(2, "3");      // ❌ Error: Same as above
```

**Key Benefits:**
- ✅ Catches errors during development (not in production)
- ✅ Better IDE autocomplete and suggestions
- ✅ Self-documenting code
- ✅ Easier refactoring

---

## Basic Types

### Primitive Types

```typescript
// String
const name: string = "Alice";
const greeting: string = `Hello, ${name}!`;

// Number
const age: number = 30;
const price: number = 99.99;

// Boolean
const isActive: boolean = true;
const isLoggedIn: boolean = false;

// Null and Undefined
const nullValue: null = null;
const undefinedValue: undefined = undefined;
```

### Arrays

```typescript
// Array of numbers
const numbers: number[] = [1, 2, 3, 4];
// Or alternative syntax
const numbersAlt: Array<number> = [1, 2, 3, 4];

// Array of strings
const names: string[] = ["Alice", "Bob", "Charlie"];

// Mixed arrays (use union types - see below)
const mixed: (string | number)[] = ["Alice", 30, "Bob"];
```

### Objects

```typescript
// Inline object type
const user: { name: string; age: number; email: string } = {
  name: "Alice",
  age: 30,
  email: "alice@example.com"
};

// Better: Use interfaces (see below)
```

### Any (Use Sparingly!)

```typescript
// 'any' disables type checking - avoid if possible
const data: any = "could be anything";
const anything: any = 42;
```

---

## Functions and Types

### Function Parameters and Return Types

```typescript
// Function with typed parameters and return type
function greet(name: string): string {
  return `Hello, ${name}!`;
}

// Function that returns nothing (void)
function logMessage(message: string): void {
  console.log(message);
}

// Function with multiple parameters
function createUser(name: string, age: number, email: string): object {
  return { name, age, email };
}
```

### Arrow Functions

```typescript
// Arrow function with types
const add = (a: number, b: number): number => {
  return a + b;
};

// Shorthand
const multiply = (a: number, b: number): number => a * b;
```

### Optional Parameters

```typescript
// Optional parameter (using ?)
function greet(name: string, title?: string): string {
  if (title) {
    return `Hello, ${title} ${name}!`;
  }
  return `Hello, ${name}!`;
}

greet("Alice");              // "Hello, Alice!"
greet("Alice", "Dr.");       // "Hello, Dr. Alice!"
```

### Default Parameters

```typescript
// Default parameter
function greet(name: string, greeting: string = "Hello"): string {
  return `${greeting}, ${name}!`;
}

greet("Alice");                    // "Hello, Alice!"
greet("Alice", "Hi");              // "Hi, Alice!"
```

---

## Interfaces and Types

### Interfaces (Preferred for Objects)

```typescript
// Define the shape of an object
interface User {
  name: string;
  age: number;
  email: string;
}

// Now use it
const user: User = {
  name: "Alice",
  age: 30,
  email: "alice@example.com"
};

// Function that accepts User
function displayUser(user: User): void {
  console.log(`${user.name} (${user.email})`);
}
```

### Real Example from Our Project

```typescript
// From packages/types/index.ts
export interface User {
  id: string;
  email: string;
  name?: string;  // Optional property
}

export interface LoginResponse {
  token: string;
  user: User;
}

// Usage in services/api/src/index.ts
const response: LoginResponse = {
  token: "real-jwt-token-placeholder",
  user: {
    id: user.id,
    email: user.email,
    name: user.name || "User"
  }
};
```

### Extending Interfaces

```typescript
interface Person {
  name: string;
  age: number;
}

interface Employee extends Person {
  employeeId: string;
  department: string;
}

const employee: Employee = {
  name: "Alice",
  age: 30,
  employeeId: "E001",
  department: "Engineering"
};
```

### Type Aliases

```typescript
// Type alias (alternative to interface)
type User = {
  name: string;
  age: number;
  email: string;
};

// Type alias for union types
type Status = "pending" | "approved" | "rejected";
type ID = string | number;
```

**When to use Interface vs Type:**
- Use `interface` for object shapes (can be extended)
- Use `type` for unions, intersections, and complex types

---

## Optional and Union Types

### Optional Properties

```typescript
interface User {
  name: string;
  email: string;
  age?: number;        // Optional - may or may not exist
  phone?: string;      // Optional
}

const user1: User = {
  name: "Alice",
  email: "alice@example.com"
  // age and phone are optional, so we can omit them
};

const user2: User = {
  name: "Bob",
  email: "bob@example.com",
  age: 25              // We can include optional properties
};
```

### Union Types

```typescript
// Value can be one of several types
type ID = string | number;

function displayId(id: ID): void {
  console.log(`ID: ${id}`);
}

displayId("abc123");    // ✅ Works
displayId(123);         // ✅ Works
// displayId(true);     // ❌ Error

// Union of literal types
type Status = "pending" | "approved" | "rejected";

function updateStatus(status: Status): void {
  console.log(`Status: ${status}`);
}

updateStatus("pending");   // ✅ Works
updateStatus("approved");  // ✅ Works
// updateStatus("invalid"); // ❌ Error
```

---

## Generics

Generics allow you to create reusable components that work with multiple types.

```typescript
// Without generics - not reusable
function getFirstItem(items: number[]): number {
  return items[0];
}

// With generics - works with any type
function getFirstItem<T>(items: T[]): T {
  return items[0];
}

const firstNumber = getFirstItem([1, 2, 3]);        // Type: number
const firstString = getFirstItem(["a", "b", "c"]);  // Type: string
```

### Real Example: React State

```typescript
// useState is a generic function
const [name, setName] = useState<string>("");
const [age, setAge] = useState<number>(0);
const [user, setUser] = useState<User | null>(null);
```

---

## Type Inference

TypeScript is smart! It can often figure out types automatically.

```typescript
// TypeScript infers the type
const name = "Alice";        // Type: string
const age = 30;              // Type: number
const isActive = true;       // Type: boolean

// TypeScript infers return type
function add(a: number, b: number) {
  return a + b;  // TypeScript knows this returns number
}

// Explicit typing (sometimes needed)
const result: number = add(2, 3);
```

**When to be explicit:**
- Function return types (for clarity)
- Complex types
- When inference might be wrong

---

## Practice Exercises

### Exercise 1: Basic Types
Create a TypeScript interface for a `Product` with:
- `id` (string)
- `name` (string)
- `price` (number)
- `inStock` (boolean)
- `description` (optional string)

### Exercise 2: Functions
Create a typed function that:
- Takes a `User` object
- Returns a formatted string: "Name: [name], Email: [email]"

### Exercise 3: Union Types
Create a function that accepts either a string or number ID and returns a message.

```typescript
function displayId(id: string | number): string {
  // Your code here
  // Should return: "ID: [id]"
}
```

### Exercise 4: Arrays
Create a function that:
- Takes an array of `User` objects
- Returns an array of user names (strings)

```typescript
interface User {
  name: string;
  email: string;
}

function getUserNames(users: User[]): string[] {
  // Your code here
}
```

---

## 🎯 Key Takeaways

1. ✅ TypeScript adds type safety to JavaScript
2. ✅ Use interfaces for object shapes
3. ✅ Optional properties use `?`
4. ✅ Union types allow multiple types: `string | number`
5. ✅ TypeScript can infer types, but explicit is sometimes better
6. ✅ Generics make code reusable

---

## ➡️ Next Steps

Ready for React? Move to:
**[03-REACT-FUNDAMENTALS.md](./03-REACT-FUNDAMENTALS.md)**

TypeScript will make React development much easier and safer!


