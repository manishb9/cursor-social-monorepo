# Module 10: Hands-On Exercises

Practice makes perfect! These exercises will help you apply everything you've learned. Start with the basics and work your way up.

## 📚 Table of Contents
1. [Exercise Guidelines](#exercise-guidelines)
2. [Beginner Exercises](#beginner-exercises)
3. [Intermediate Exercises](#intermediate-exercises)
4. [Advanced Exercises](#advanced-exercises)
5. [Project Extensions](#project-extensions)

---

## Exercise Guidelines

### Before You Start

1. ✅ Make sure the project runs (`pnpm dev`)
2. ✅ Understand the current codebase
3. ✅ Have a code editor ready
4. ✅ Don't be afraid to break things (use Git!)

### How to Approach Exercises

1. **Read** the exercise carefully
2. **Plan** your approach
3. **Code** the solution
4. **Test** your implementation
5. **Refactor** if needed

### Getting Help

- Review the relevant tutorial modules
- Check the existing code for patterns
- Use TypeScript errors as guides
- Search online for specific issues

---

## Beginner Exercises

### Exercise 1: Add a Welcome Message

**Goal:** Display a welcome message on the home page.

**Steps:**
1. Open `apps/web/app/page.tsx`
2. Add a welcome message component
3. Style it with Tailwind CSS

**Hint:**
```typescript
export default function Home() {
  return (
    <div>
      <h1>Welcome to Our App!</h1>
      <p>This is the home page.</p>
    </div>
  );
}
```

---

### Exercise 2: Create an About Page

**Goal:** Create a new `/about` page.

**Steps:**
1. Create `apps/web/app/about/page.tsx`
2. Add content about the application
3. Add a link from the home page

**Hint:**
```typescript
// apps/web/app/about/page.tsx
export default function AboutPage() {
  return (
    <div>
      <h1>About Us</h1>
      <p>Information about the app...</p>
    </div>
  );
}
```

---

### Exercise 3: Add Form Validation

**Goal:** Add client-side validation to the login form.

**Steps:**
1. Validate email format
2. Validate password length (min 6 characters)
3. Show validation errors before submission

**Hint:**
```typescript
const validateEmail = (email: string) => {
  return email.includes('@') && email.includes('.');
};

const validatePassword = (password: string) => {
  return password.length >= 6;
};
```

---

### Exercise 4: Display User Info

**Goal:** After successful login, display user information.

**Steps:**
1. Store login response in state
2. Create a user info component
3. Display user name and email

**Hint:**
```typescript
const [user, setUser] = useState<User | null>(null);

// After successful login
setUser(data.user);

// Display
{user && (
  <div>
    <p>Welcome, {user.name}!</p>
    <p>Email: {user.email}</p>
  </div>
)}
```

---

### Exercise 5: Add Loading Spinner

**Goal:** Replace "Verifying..." text with a loading spinner.

**Steps:**
1. Create a loading spinner component
2. Use it in the login button
3. Style it appropriately

**Hint:**
```typescript
{isLoading ? (
  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
) : (
  'Sign In'
)}
```

---

## Intermediate Exercises

### Exercise 6: Create User Registration

**Goal:** Add a registration endpoint and page.

**Backend Steps:**
1. Create `POST /register` endpoint
2. Hash password before storing
3. Validate email uniqueness
4. Return created user

**Frontend Steps:**
1. Create `/register` page
2. Add registration form
3. Handle form submission
4. Redirect to login on success

**Hint:**
```typescript
// Backend
fastify.post('/register', async (request, reply) => {
  const { email, password, name } = request.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  // ... create user
});

// Frontend
const handleRegister = async (e: React.FormEvent) => {
  // ... registration logic
  router.push('/login');
};
```

---

### Exercise 7: Add Logout Functionality

**Goal:** Implement logout feature.

**Steps:**
1. Create logout button/function
2. Clear user state
3. Redirect to login page

**Hint:**
```typescript
const handleLogout = () => {
  setUser(null);
  router.push('/login');
};
```

---

### Exercise 8: Password Strength Indicator

**Goal:** Show password strength while typing.

**Steps:**
1. Create password strength function
2. Calculate strength (weak/medium/strong)
3. Display visual indicator
4. Update in real-time

**Hint:**
```typescript
const getPasswordStrength = (password: string) => {
  if (password.length < 6) return 'weak';
  if (password.length < 10) return 'medium';
  return 'strong';
};
```

---

### Exercise 9: Remember Me Checkbox

**Goal:** Add "Remember Me" functionality.

**Steps:**
1. Add checkbox to login form
2. Store login state in localStorage if checked
3. Restore on page load

**Hint:**
```typescript
const [rememberMe, setRememberMe] = useState(false);

useEffect(() => {
  if (rememberMe) {
    localStorage.setItem('user', JSON.stringify(user));
  }
}, [user, rememberMe]);
```

---

### Exercise 10: Error Message Improvements

**Goal:** Better error handling and display.

**Steps:**
1. Categorize errors (network, validation, server)
2. Show different messages for different errors
3. Add retry functionality for network errors

**Hint:**
```typescript
if (err.message.includes('fetch')) {
  setError('Unable to connect to server. Please check your connection.');
} else {
  setError(err.message);
}
```

---

## Advanced Exercises

### Exercise 11: User Profile Page

**Goal:** Create a user profile page.

**Backend:**
1. Create `GET /users/:id` endpoint
2. Return user data (without password)

**Frontend:**
1. Create `/profile` page
2. Fetch and display user data
3. Add edit functionality

**Hint:**
```typescript
// Backend
fastify.get('/users/:id', async (request, reply) => {
  const { id } = request.params;
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, name: true, createdAt: true }
  });
  return user;
});
```

---

### Exercise 12: Update User Profile

**Goal:** Allow users to update their profile.

**Backend:**
1. Create `PUT /users/:id` endpoint
2. Validate and update user data

**Frontend:**
1. Add edit form
2. Handle updates
3. Show success/error messages

---

### Exercise 13: Password Change

**Goal:** Allow users to change their password.

**Backend:**
1. Create `PUT /users/:id/password` endpoint
2. Verify old password
3. Hash and update new password

**Frontend:**
1. Add password change form
2. Validate new password
3. Confirm password match

---

### Exercise 14: Session Management

**Goal:** Implement proper session management with JWT.

**Steps:**
1. Install `jsonwebtoken` package
2. Generate JWT on login
3. Verify JWT on protected routes
4. Store JWT in httpOnly cookies or localStorage

**Hint:**
```typescript
import jwt from 'jsonwebtoken';

// Generate token
const token = jwt.sign(
  { userId: user.id },
  process.env.JWT_SECRET!,
  { expiresIn: '7d' }
);

// Verify token
const decoded = jwt.verify(token, process.env.JWT_SECRET!);
```

---

### Exercise 15: Protected Routes

**Goal:** Protect routes that require authentication.

**Steps:**
1. Create authentication middleware
2. Check JWT token on protected routes
3. Redirect to login if not authenticated

**Hint:**
```typescript
// Middleware
const authenticate = async (request, reply) => {
  const token = request.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return reply.status(401).send({ error: 'Unauthorized' });
  }
  // Verify token...
};
```

---

## Project Extensions

### Extension 1: Add a Dashboard

**Goal:** Create a user dashboard after login.

**Features:**
- Welcome message with user name
- Quick stats or information
- Navigation to other pages

---

### Extension 2: Add Posts/Content

**Goal:** Create a content management system.

**Database:**
- Add `Post` model
- Relationship: User has many Posts

**Backend:**
- CRUD endpoints for posts

**Frontend:**
- List posts
- Create new post
- Edit/delete posts

---

### Extension 3: Add Comments

**Goal:** Allow users to comment on posts.

**Database:**
- Add `Comment` model
- Relationships: User → Comments, Post → Comments

**Backend:**
- Create/read comments endpoints

**Frontend:**
- Display comments
- Add comment form

---

### Extension 4: Add Search

**Goal:** Implement search functionality.

**Backend:**
- Search endpoint with filters

**Frontend:**
- Search input
- Display results
- Filter options

---

### Extension 5: Add Pagination

**Goal:** Implement pagination for lists.

**Backend:**
- Add pagination to queries (skip/take)

**Frontend:**
- Pagination controls
- Page navigation

---

## 🎯 Exercise Checklist

### Beginner
- [ ] Exercise 1: Welcome message
- [ ] Exercise 2: About page
- [ ] Exercise 3: Form validation
- [ ] Exercise 4: Display user info
- [ ] Exercise 5: Loading spinner

### Intermediate
- [ ] Exercise 6: User registration
- [ ] Exercise 7: Logout functionality
- [ ] Exercise 8: Password strength
- [ ] Exercise 9: Remember me
- [ ] Exercise 10: Better error handling

### Advanced
- [ ] Exercise 11: User profile page
- [ ] Exercise 12: Update profile
- [ ] Exercise 13: Password change
- [ ] Exercise 14: JWT sessions
- [ ] Exercise 15: Protected routes

### Extensions
- [ ] Extension 1: Dashboard
- [ ] Extension 2: Posts system
- [ ] Extension 3: Comments
- [ ] Extension 4: Search
- [ ] Extension 5: Pagination

---

## 💡 Tips for Success

1. **Start Small** - Complete beginner exercises first
2. **Test Often** - Run your code frequently
3. **Read Errors** - TypeScript errors are helpful!
4. **Use Git** - Commit working code before trying new things
5. **Ask Questions** - Review tutorials when stuck
6. **Experiment** - Try variations and see what happens

---

## 🎓 Next Steps After Exercises

Once you've completed exercises:

1. **Build Your Own Feature** - Apply what you learned
2. **Refactor Code** - Improve existing implementations
3. **Add Tests** - Learn testing frameworks
4. **Deploy** - Learn deployment (Vercel, Railway, etc.)
5. **Read Documentation** - Deep dive into specific technologies

---

## 🚀 You've Got This!

Remember:
- Every expert was once a beginner
- Making mistakes is part of learning
- Practice consistently
- Build projects to reinforce learning
- Have fun coding! 🎉

---

**Congratulations on completing the course!** You now have the knowledge to build full-stack applications. Keep practicing and building! 🚀


