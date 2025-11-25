# Module 1: JavaScript Fundamentals

Welcome to your first module! Even if you know basic JavaScript, this module will ensure you understand the concepts we'll use throughout the project.

## 📚 Table of Contents
1. [Variables and Data Types](#variables-and-data-types)
2. [Functions](#functions)
3. [Objects and Arrays](#objects-and-arrays)
4. [Async/Await and Promises](#asyncawait-and-promises)
5. [Destructuring](#destructuring)
6. [Arrow Functions](#arrow-functions)
7. [Modules (Import/Export)](#modules-importexport)
8. [Practice Exercises](#practice-exercises)

---

## Variables and Data Types

### `let`, `const`, and `var`

```javascript
// ❌ OLD WAY (avoid in modern code)
var oldVariable = "don't use this";

// ✅ MODERN WAY
let changeable = "I can be reassigned";
changeable = "new value"; // ✅ Works

const constant = "I cannot be reassigned";
// constant = "new value"; // ❌ Error!
```

**Key Points:**
- Use `const` by default (most variables don't need to change)
- Use `let` when you need to reassign a value
- Never use `var` in modern JavaScript

### Data Types

```javascript
// Primitive Types
const string = "Hello World";
const number = 42;
const boolean = true;
const nullValue = null;
const undefinedValue = undefined;

// Complex Types
const object = { name: "Alice", age: 30 };
const array = [1, 2, 3, 4];
```

---

## Functions

### Function Declarations

```javascript
// Traditional function
function greet(name) {
  return `Hello, ${name}!`;
}

// Function with default parameter
function greetWithDefault(name = "Guest") {
  return `Hello, ${name}!`;
}
```

### Arrow Functions

```javascript
// Arrow function (modern way)
const greet = (name) => {
  return `Hello, ${name}!`;
};

// Shorthand (single expression)
const greetShort = (name) => `Hello, ${name}!`;

// No parameters
const sayHello = () => "Hello!";
```

**When to use:**
- Arrow functions: For callbacks, array methods, short functions
- Regular functions: When you need `this` binding or function hoisting

---

## Objects and Arrays

### Objects

```javascript
// Creating objects
const user = {
  name: "Alice",
  email: "alice@example.com",
  age: 30
};

// Accessing properties
console.log(user.name);        // "Alice"
console.log(user["email"]);     // "alice@example.com"

// Adding properties
user.role = "admin";

// Nested objects
const userWithAddress = {
  name: "Alice",
  address: {
    street: "123 Main St",
    city: "New York"
  }
};
```

### Arrays

```javascript
// Creating arrays
const numbers = [1, 2, 3, 4, 5];
const names = ["Alice", "Bob", "Charlie"];

// Array methods (very important!)
const doubled = numbers.map(num => num * 2);        // [2, 4, 6, 8, 10]
const evens = numbers.filter(num => num % 2 === 0);  // [2, 4]
const sum = numbers.reduce((acc, num) => acc + num, 0); // 15

// Finding elements
const found = names.find(name => name === "Alice"); // "Alice"
const exists = names.includes("Bob");               // true
```

---

## Async/Await and Promises

### Why Async?

When you fetch data from a server, it takes time. JavaScript doesn't wait - it continues executing. We need async code to handle this.

### Promises (Old Way)

```javascript
// Promise example
fetch('https://api.example.com/data')
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error(error));
```

### Async/Await (Modern Way)

```javascript
// Much cleaner!
async function fetchData() {
  try {
    const response = await fetch('https://api.example.com/data');
    const data = await response.json();
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}
```

**Key Points:**
- `async` functions always return a Promise
- `await` pauses execution until the Promise resolves
- Always use `try/catch` with async/await

### Real Example from Our Project

```javascript
// From apps/web/app/login/page.tsx
const handleSubmit = async (e) => {
  e.preventDefault();
  
  try {
    // This waits for the server response
    const response = await fetch('http://localhost:4000/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ loginId, password }),
    });

    const data = await response.json(); // Wait for JSON parsing
    
    if (!response.ok) {
      throw new Error(data.message);
    }
    
    console.log("Success!", data);
  } catch (err) {
    console.error("Error:", err);
  }
};
```

---

## Destructuring

### Object Destructuring

```javascript
const user = {
  name: "Alice",
  email: "alice@example.com",
  age: 30
};

// Instead of:
const name = user.name;
const email = user.email;

// Do this:
const { name, email } = user;
console.log(name);  // "Alice"
console.log(email); // "alice@example.com"

// With renaming
const { name: userName, email: userEmail } = user;

// With default values
const { name, role = "user" } = user;
```

### Array Destructuring

```javascript
const numbers = [1, 2, 3];

const [first, second, third] = numbers;
console.log(first);  // 1
console.log(second); // 2

// Skipping elements
const [first, , third] = numbers; // Skip second

// Rest operator
const [first, ...rest] = numbers; // first = 1, rest = [2, 3]
```

### Function Parameters

```javascript
// Instead of:
function greet(user) {
  console.log(user.name, user.email);
}

// Do this:
function greet({ name, email }) {
  console.log(name, email);
}

greet({ name: "Alice", email: "alice@example.com" });
```

---

## Arrow Functions

### When to Use Arrow Functions

```javascript
// ✅ Great for callbacks
const numbers = [1, 2, 3];
const doubled = numbers.map(num => num * 2);

// ✅ Great for short functions
const add = (a, b) => a + b;

// ✅ Great for array methods
const users = [
  { name: "Alice", age: 30 },
  { name: "Bob", age: 25 }
];
const names = users.map(user => user.name);
```

### Arrow Functions vs Regular Functions

```javascript
// Regular function - has its own 'this'
const obj = {
  name: "Alice",
  regularFunction: function() {
    console.log(this.name); // "Alice"
  }
};

// Arrow function - uses parent's 'this'
const obj2 = {
  name: "Alice",
  arrowFunction: () => {
    console.log(this.name); // undefined (or window.name)
  }
};
```

**In React, we'll use arrow functions for event handlers and callbacks.**

---

## Modules (Import/Export)

### Exporting

```javascript
// math.js
export const add = (a, b) => a + b;
export const subtract = (a, b) => a - b;

// Or export default
const multiply = (a, b) => a * b;
export default multiply;
```

### Importing

```javascript
// Named imports
import { add, subtract } from './math.js';

// Default import
import multiply from './math.js';

// Both
import multiply, { add, subtract } from './math.js';

// Renaming
import { add as sum } from './math.js';
```

### Real Example from Our Project

```javascript
// From apps/web/app/login/page.tsx
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

// From services/api/src/index.ts
import Fastify from 'fastify';
import { PrismaClient } from '@prisma/client';
```

---

## Practice Exercises

### Exercise 1: Variables and Functions
Create a function that takes a user object and returns a greeting message.

```javascript
// Your code here
const user = { name: "Alice", age: 30 };
// Should return: "Hello, Alice! You are 30 years old."
```

### Exercise 2: Array Methods
Given an array of users, find all users over 25 and get their names.

```javascript
const users = [
  { name: "Alice", age: 30 },
  { name: "Bob", age: 25 },
  { name: "Charlie", age: 35 }
];
// Result: ["Alice", "Charlie"]
```

### Exercise 3: Async/Await
Create an async function that simulates fetching user data.

```javascript
// Simulate API call
const fetchUser = async (id) => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({ id, name: "Alice", email: "alice@example.com" });
    }, 1000);
  });
};

// Your code: Call fetchUser and log the result
```

### Exercise 4: Destructuring
Use destructuring to extract values from this object:

```javascript
const response = {
  status: 200,
  data: {
    user: {
      name: "Alice",
      email: "alice@example.com"
    },
    token: "abc123"
  }
};

// Extract: name, email, and token using destructuring
```

---

## 🎯 Key Takeaways

1. ✅ Use `const` by default, `let` when needed
2. ✅ Arrow functions are great for callbacks and short functions
3. ✅ `async/await` makes asynchronous code readable
4. ✅ Destructuring makes code cleaner
5. ✅ Array methods (`map`, `filter`, `reduce`) are powerful
6. ✅ Modules help organize code

---

## ➡️ Next Steps

Once you're comfortable with these concepts, move to:
**[02-TYPESCRIPT-BASICS.md](./02-TYPESCRIPT-BASICS.md)**

Take your time with the exercises. Understanding these fundamentals is crucial for everything that follows!


