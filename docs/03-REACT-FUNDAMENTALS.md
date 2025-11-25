# Module 3: React Fundamentals

React is a JavaScript library for building user interfaces. It lets you build complex UIs from small, reusable pieces called **components**.

## 📚 Table of Contents
1. [What is React?](#what-is-react)
2. [Components](#components)
3. [JSX](#jsx)
4. [Props](#props)
5. [State](#state)
6. [Event Handlers](#event-handlers)
7. [Conditional Rendering](#conditional-rendering)
8. [Lists and Keys](#lists-and-keys)
9. [Hooks](#hooks)
10. [Practice Exercises](#practice-exercises)

---

## What is React?

### The Problem React Solves

Before React, updating web pages was messy:
- You had to manually find DOM elements
- Update them one by one
- Keep track of what changed
- Handle browser differences

React solves this by:
- ✅ **Declarative**: Describe what you want, React figures out how
- ✅ **Component-based**: Build UIs from reusable pieces
- ✅ **Reactive**: UI updates automatically when data changes

### React in Simple Terms

Think of React like building with LEGO blocks:
- Each block (component) is independent
- You combine blocks to build complex structures
- When you change a block, React updates only what's needed

---

## Components

### What is a Component?

A component is a **reusable piece of UI** that:
- Has its own logic and appearance
- Can receive data (props)
- Can manage its own state
- Can be used multiple times

### Function Components (Modern Way)

```typescript
// Simple component
function Welcome() {
  return <h1>Hello, World!</h1>;
}

// Arrow function component
const Welcome = () => {
  return <h1>Hello, World!</h1>;
};

// Component with multiple elements
function UserCard() {
  return (
    <div>
      <h2>Alice</h2>
      <p>alice@example.com</p>
    </div>
  );
}
```

### Real Example from Our Project

```typescript
// From apps/web/app/login/page.tsx
export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-white p-8 rounded-xl shadow-lg">
        <h1 className="text-3xl font-bold">Welcome Back</h1>
        {/* ... more JSX ... */}
      </div>
    </div>
  );
}
```

---

## JSX

### What is JSX?

JSX looks like HTML but it's actually JavaScript. It's a syntax extension that lets you write HTML-like code in JavaScript.

```typescript
// This is JSX
const element = <h1>Hello, World!</h1>;

// It gets compiled to this JavaScript:
const element = React.createElement('h1', null, 'Hello, World!');
```

### JSX Rules

1. **Return a single root element** (or use fragments)

```typescript
// ❌ Wrong - multiple root elements
function Component() {
  return (
    <h1>Title</h1>
    <p>Paragraph</p>
  );
}

// ✅ Right - single root
function Component() {
  return (
    <div>
      <h1>Title</h1>
      <p>Paragraph</p>
    </div>
  );
}

// ✅ Right - using fragment
function Component() {
  return (
    <>
      <h1>Title</h1>
      <p>Paragraph</p>
    </>
  );
}
```

2. **Use className instead of class**

```typescript
// ❌ Wrong
<div class="container">

// ✅ Right
<div className="container">
```

3. **Use camelCase for attributes**

```typescript
// ❌ Wrong
<input onclick="handleClick()">

// ✅ Right
<input onClick={handleClick}>
```

4. **Use curly braces for JavaScript expressions**

```typescript
const name = "Alice";
const age = 30;

// ✅ Embedding variables
<h1>Hello, {name}!</h1>

// ✅ Expressions
<p>You are {age} years old</p>
<p>Next year you'll be {age + 1}</p>

// ✅ Functions
<p>{name.toUpperCase()}</p>
```

---

## Props

Props (short for "properties") are how you pass data from parent to child components.

### Passing Props

```typescript
// Parent component
function App() {
  return (
    <div>
      <UserCard name="Alice" email="alice@example.com" />
      <UserCard name="Bob" email="bob@example.com" />
    </div>
  );
}

// Child component
interface UserCardProps {
  name: string;
  email: string;
}

function UserCard({ name, email }: UserCardProps) {
  return (
    <div>
      <h2>{name}</h2>
      <p>{email}</p>
    </div>
  );
}
```

### Props with TypeScript

```typescript
// Define props interface
interface ButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

// Use in component
function Button({ label, onClick, disabled = false }: ButtonProps) {
  return (
    <button onClick={onClick} disabled={disabled}>
      {label}
    </button>
  );
}
```

---

## State

State is data that can change over time. When state changes, React re-renders the component.

### useState Hook

```typescript
import { useState } from 'react';

function Counter() {
  // State variable and setter function
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </div>
  );
}
```

### Multiple State Variables

```typescript
function Form() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState(0);

  return (
    <form>
      <input 
        value={name} 
        onChange={(e) => setName(e.target.value)} 
        placeholder="Name"
      />
      <input 
        value={email} 
        onChange={(e) => setEmail(e.target.value)} 
        placeholder="Email"
      />
      <input 
        type="number"
        value={age} 
        onChange={(e) => setAge(Number(e.target.value))} 
        placeholder="Age"
      />
    </form>
  );
}
```

### Real Example from Our Project

```typescript
// From apps/web/app/login/page.tsx
export default function LoginPage() {
  // Multiple state variables
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  return (
    <form>
      <input
        value={loginId}
        onChange={(e) => setLoginId(e.target.value)}
        placeholder="Email"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
      />
      {/* ... */}
    </form>
  );
}
```

---

## Event Handlers

Event handlers are functions that respond to user interactions.

### Basic Event Handling

```typescript
function Button() {
  const handleClick = () => {
    console.log('Button clicked!');
  };

  return <button onClick={handleClick}>Click Me</button>;
}
```

### Event Object

```typescript
function Input() {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('New value:', e.target.value);
  };

  return <input onChange={handleChange} />;
}
```

### Form Submission

```typescript
function LoginForm() {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); // Prevent page refresh
    console.log('Form submitted!');
  };

  return (
    <form onSubmit={handleSubmit}>
      <input type="text" />
      <button type="submit">Submit</button>
    </form>
  );
}
```

### Real Example from Our Project

```typescript
// From apps/web/app/login/page.tsx
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault(); // Prevent default form submission
  
  setIsLoading(true);
  setError('');

  try {
    const response = await fetch('http://localhost:4000/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ loginId, password }),
    });

    const data = await response.json();
    // ... handle response
  } catch (err) {
    setError(err.message);
  } finally {
    setIsLoading(false);
  }
};
```

---

## Conditional Rendering

Show different content based on conditions.

### If/Else

```typescript
function Greeting({ isLoggedIn }: { isLoggedIn: boolean }) {
  if (isLoggedIn) {
    return <h1>Welcome back!</h1>;
  } else {
    return <h1>Please sign in.</h1>;
  }
}
```

### Ternary Operator

```typescript
function Greeting({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <div>
      {isLoggedIn ? (
        <h1>Welcome back!</h1>
      ) : (
        <h1>Please sign in.</h1>
      )}
    </div>
  );
}
```

### Logical AND (&&)

```typescript
function UserProfile({ user }: { user: User | null }) {
  return (
    <div>
      {user && <h1>Welcome, {user.name}!</h1>}
      {!user && <p>Please log in</p>}
    </div>
  );
}
```

### Real Example from Our Project

```typescript
// From apps/web/app/login/page.tsx
{error && (
  <div className="mb-4 p-3 bg-red-100 border border-red-200 text-red-700 rounded-lg">
    {error}
  </div>
)}

<button
  type="submit"
  disabled={isLoading}
  className={isLoading ? 'bg-blue-400' : 'bg-blue-600'}
>
  {isLoading ? 'Verifying...' : 'Sign In'}
</button>
```

---

## Lists and Keys

### Rendering Lists

```typescript
function UserList() {
  const users = [
    { id: 1, name: "Alice" },
    { id: 2, name: "Bob" },
    { id: 3, name: "Charlie" }
  ];

  return (
    <ul>
      {users.map(user => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

### Why Keys?

Keys help React identify which items changed, were added, or removed. Always use unique, stable keys.

```typescript
// ✅ Good - unique ID
{users.map(user => (
  <UserCard key={user.id} user={user} />
))}

// ❌ Bad - using index (only if list never changes)
{users.map((user, index) => (
  <UserCard key={index} user={user} />
))}
```

---

## Hooks

Hooks are special functions that let you "hook into" React features.

### Common Hooks

```typescript
import { useState, useEffect } from 'react';

function Component() {
  // useState - manage state
  const [count, setCount] = useState(0);

  // useEffect - run side effects
  useEffect(() => {
    console.log('Component mounted or count changed');
  }, [count]);

  return <div>Count: {count}</div>;
}
```

### useEffect Hook

Runs code after render, useful for:
- Fetching data
- Setting up subscriptions
- Updating the DOM

```typescript
function UserProfile({ userId }: { userId: string }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Fetch user data when component mounts
    fetch(`/api/users/${userId}`)
      .then(res => res.json())
      .then(data => setUser(data));
  }, [userId]); // Run when userId changes

  if (!user) return <div>Loading...</div>;
  
  return <div>{user.name}</div>;
}
```

---

## Practice Exercises

### Exercise 1: Basic Component
Create a `Greeting` component that takes a `name` prop and displays "Hello, [name]!"

### Exercise 2: Counter Component
Create a counter component with:
- A count state starting at 0
- An "Increment" button
- A "Decrement" button
- Display the current count

### Exercise 3: Form Component
Create a form component with:
- Name input field
- Email input field
- Submit button
- Display submitted values on submit

### Exercise 4: Conditional Rendering
Create a component that:
- Takes an `isLoggedIn` boolean prop
- Shows "Welcome!" if logged in
- Shows "Please log in" if not logged in

### Exercise 5: List Component
Create a component that:
- Takes an array of user objects
- Displays each user in a list
- Each user should show name and email

---

## 🎯 Key Takeaways

1. ✅ Components are reusable UI pieces
2. ✅ JSX looks like HTML but is JavaScript
3. ✅ Props pass data from parent to child
4. ✅ State manages changing data
5. ✅ Event handlers respond to user actions
6. ✅ Conditional rendering shows different content
7. ✅ Keys are required when rendering lists
8. ✅ Hooks let you use React features

---

## ➡️ Next Steps

Ready to learn Next.js? Move to:
**[04-NEXTJS-FRAMEWORK.md](./04-NEXTJS-FRAMEWORK.md)**

Next.js builds on React and adds routing, server-side rendering, and more!


