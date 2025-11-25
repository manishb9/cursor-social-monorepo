# Module 4: Next.js Framework

Next.js is a **full-stack React framework** that adds powerful features like routing, server-side rendering, and API routes to React.

## 📚 Table of Contents
1. [What is Next.js?](#what-is-nextjs)
2. [File-Based Routing](#file-based-routing)
3. [Pages vs App Router](#pages-vs-app-router)
4. [Client vs Server Components](#client-vs-server-components)
5. [Navigation](#navigation)
6. [Layouts](#layouts)
7. [Styling with Tailwind CSS](#styling-with-tailwind-css)
8. [Practice Exercises](#practice-exercises)

---

## What is Next.js?

### Why Next.js?

React alone is great for building UIs, but you need more for a complete app:
- ❌ React: No built-in routing
- ❌ React: No server-side rendering
- ❌ React: No API routes
- ❌ React: No automatic code splitting

Next.js adds all of this and more:
- ✅ File-based routing (automatic)
- ✅ Server-side rendering (faster pages)
- ✅ API routes (backend in same project)
- ✅ Automatic code splitting (smaller bundles)
- ✅ Image optimization
- ✅ Built-in CSS support

### Next.js vs Plain React

```typescript
// Plain React - you need to set up routing manually
import { BrowserRouter, Routes, Route } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </BrowserRouter>
  );
}

// Next.js - routing is automatic based on file structure!
// Just create files in app/ directory
```

---

## File-Based Routing

Next.js uses the **file system as the router**. The structure of your `app/` folder determines your routes.

### Basic Routing

```
app/
  page.tsx          →  / (home page)
  login/
    page.tsx        →  /login
  about/
    page.tsx        →  /about
  dashboard/
    page.tsx        →  /dashboard
```

### Real Example from Our Project

```
apps/web/app/
  page.tsx          →  http://localhost:3000/
  login/
    page.tsx        →  http://localhost:3000/login
  layout.tsx        →  Wraps all pages
```

### Dynamic Routes

```
app/
  users/
    [id]/
      page.tsx      →  /users/123, /users/456, etc.
```

```typescript
// app/users/[id]/page.tsx
export default function UserPage({ params }: { params: { id: string } }) {
  return <div>User ID: {params.id}</div>;
}
```

### Nested Routes

```
app/
  dashboard/
    page.tsx        →  /dashboard
    settings/
      page.tsx      →  /dashboard/settings
```

---

## Pages vs App Router

Next.js has two routing systems. We're using the **App Router** (newer, recommended).

### App Router (What We Use)

```
app/
  layout.tsx        →  Root layout (wraps everything)
  page.tsx          →  Home page
  login/
    page.tsx        →  Login page
```

**Features:**
- ✅ Server Components by default
- ✅ Better performance
- ✅ Nested layouts
- ✅ Streaming and Suspense

### Pages Router (Older)

```
pages/
  index.tsx         →  Home page
  login.tsx         →  Login page
```

**We're not using this**, but you might see it in other projects.

---

## Client vs Server Components

This is a **crucial Next.js concept**!

### Server Components (Default)

- Run on the server
- Can access databases directly
- Smaller JavaScript bundle
- Cannot use browser APIs
- Cannot use React hooks like `useState`

```typescript
// app/users/page.tsx (Server Component by default)
// This runs on the server!
export default async function UsersPage() {
  // Can directly access database
  const users = await prisma.user.findMany();
  
  return (
    <div>
      {users.map(user => (
        <div key={user.id}>{user.name}</div>
      ))}
    </div>
  );
}
```

### Client Components

- Run in the browser
- Can use React hooks (`useState`, `useEffect`)
- Can handle user interactions
- Must use `'use client'` directive

```typescript
// app/login/page.tsx
'use client'; // ← This makes it a Client Component

import { useState } from 'react';

export default function LoginPage() {
  const [email, setEmail] = useState(''); // ✅ Can use hooks
  
  return (
    <form>
      <input 
        value={email}
        onChange={(e) => setEmail(e.target.value)} // ✅ Can handle events
      />
    </form>
  );
}
```

### Real Example from Our Project

```typescript
// apps/web/app/login/page.tsx
'use client'; // ← Client Component (needs interactivity)

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  // ✅ Can use hooks because it's a Client Component
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  // ...
}
```

### When to Use Which?

**Server Component:**
- ✅ Displaying data from database
- ✅ Static content
- ✅ SEO-important content

**Client Component:**
- ✅ Interactive elements (buttons, forms)
- ✅ Using React hooks
- ✅ Browser APIs (localStorage, etc.)
- ✅ Event handlers

---

## Navigation

### Using Next.js Link

```typescript
import Link from 'next/link';

function Navigation() {
  return (
    <nav>
      <Link href="/">Home</Link>
      <Link href="/login">Login</Link>
      <Link href="/about">About</Link>
    </nav>
  );
}
```

### Programmatic Navigation

```typescript
'use client';

import { useRouter } from 'next/navigation';

function LoginButton() {
  const router = useRouter();
  
  const handleLogin = () => {
    // After successful login, navigate
    router.push('/dashboard');
  };
  
  return <button onClick={handleLogin}>Login</button>;
}
```

### Real Example from Our Project

```typescript
// apps/web/app/login/page.tsx
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  
  const handleSubmit = async (e: React.FormEvent) => {
    // ... login logic ...
    
    // After success, redirect (commented out for now)
    // router.push('/dashboard');
  };
}
```

---

## Layouts

Layouts wrap pages and allow you to share UI across routes.

### Root Layout

```typescript
// app/layout.tsx (Root layout - wraps everything)
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <header>My App</header>
        {children} {/* This is where page content goes */}
        <footer>© 2024</footer>
      </body>
    </html>
  );
}
```

### Real Example from Our Project

```typescript
// apps/web/app/layout.tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Create Next App",
  description: "Generated by create next app",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
```

### Nested Layouts

```
app/
  layout.tsx              →  Root layout
  dashboard/
    layout.tsx            →  Dashboard layout (nested)
    page.tsx              →  Dashboard page
    settings/
      page.tsx            →  Settings page (uses both layouts)
```

---

## Styling with Tailwind CSS

Tailwind CSS is a **utility-first CSS framework**. Instead of writing custom CSS, you use pre-built classes.

### Basic Tailwind Classes

```typescript
// Spacing
<div className="p-4">          // padding: 1rem
<div className="m-2">          // margin: 0.5rem
<div className="px-4 py-2">     // padding-x: 1rem, padding-y: 0.5rem

// Colors
<div className="bg-blue-500">  // background: blue
<div className="text-white">   // color: white
<div className="text-gray-600"> // color: gray

// Flexbox
<div className="flex">          // display: flex
<div className="items-center"> // align-items: center
<div className="justify-between"> // justify-content: space-between

// Sizing
<div className="w-full">        // width: 100%
<div className="h-screen">      // height: 100vh
<div className="max-w-md">     // max-width: 28rem
```

### Real Example from Our Project

```typescript
// apps/web/app/login/page.tsx
<div className="min-h-screen flex items-center justify-center bg-gray-100">
  <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
    <h1 className="text-3xl font-bold text-gray-800">Welcome Back</h1>
    <input
      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
    />
  </div>
</div>
```

**Breaking it down:**
- `min-h-screen` - Minimum height of viewport
- `flex items-center justify-center` - Center content
- `bg-gray-100` - Light gray background
- `bg-white p-8 rounded-xl shadow-lg` - White card with padding, rounded corners, shadow
- `w-full max-w-md` - Full width, max 28rem
- `text-3xl font-bold` - Large, bold text
- `border border-gray-300 rounded-lg` - Border styling

### Responsive Design

```typescript
// Mobile-first approach
<div className="text-sm md:text-base lg:text-lg">
  Responsive text
</div>

<div className="flex-col md:flex-row">
  Responsive flex direction
</div>
```

---

## Practice Exercises

### Exercise 1: Create a New Page
Create a new page at `/about` that displays information about your app.

### Exercise 2: Navigation Component
Create a navigation component with links to:
- Home (`/`)
- Login (`/login`)
- About (`/about`)

### Exercise 3: Client Component
Create a counter component (Client Component) that:
- Uses `useState` to track count
- Has increment and decrement buttons
- Displays the current count

### Exercise 4: Layout
Modify the root layout to include:
- A header with navigation
- A footer with copyright
- The page content in between

### Exercise 5: Styling
Style your login page using Tailwind CSS:
- Add hover effects to buttons
- Add focus states to inputs
- Make it responsive for mobile

---

## 🎯 Key Takeaways

1. ✅ Next.js adds routing, SSR, and more to React
2. ✅ File-based routing: file structure = routes
3. ✅ Server Components run on server (default)
4. ✅ Client Components run in browser (use `'use client'`)
5. ✅ Use `Link` for navigation, `useRouter` for programmatic navigation
6. ✅ Layouts wrap pages and share UI
7. ✅ Tailwind CSS uses utility classes for styling

---

## ➡️ Next Steps

Ready to learn about databases? Move to:
**[05-DATABASE-CONCEPTS.md](./05-DATABASE-CONCEPTS.md)**

Understanding databases is crucial for building full-stack applications!


