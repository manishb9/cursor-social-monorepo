import Fastify from 'fastify';
import cors from '@fastify/cors';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs'; // <-- This is the crucial library
import type { LoginResponse } from '@repo/types';

// Initialize DB and Fastify
const fastify = Fastify({ logger: true });
const prisma = new PrismaClient();

fastify.register(cors, {
  origin: ["http://localhost:3000"], 
  methods: ["GET", "POST"]
});

interface LoginRequest {
  Body: {
    loginId: string; // Corresponds to user.email
    password: string;
  }
}

fastify.post<LoginRequest>('/login', async (request, reply) => {
  const { loginId, password } = request.body;

  fastify.log.info(`Login attempt for: ${loginId}`);

  // 1. Find user in PostgreSQL
  const user = await prisma.user.findUnique({
    where: { email: loginId }
  });

  // 2. If user doesn't exist -> Fail
  if (!user) {
    // Note: Best practice is to return a generic message to prevent user enumeration
    return reply.status(401).send({ 
      error: "Invalid credentials",
      message: "Incorrect Login ID or Password" 
    });
  }

  // 3. Verify Password (Compare input vs Database Hash) <-- **THE KEY LOGIC**
  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return reply.status(401).send({ 
      error: "Invalid credentials",
      message: "Incorrect Login ID or Password" // Generic failure message
    });
  }

  // 4. Success!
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

fastify.get('/', async () => { return { status: "API is running" }; });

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