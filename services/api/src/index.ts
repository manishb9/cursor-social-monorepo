import Fastify from 'fastify';
import cors from '@fastify/cors';
import type { LoginResponse } from '@repo/types';

const fastify = Fastify({ logger: true });

// 1. Register CORS: Allow Frontend (port 3000) to talk to Backend (port 4000)
fastify.register(cors, {
  origin: ["http://localhost:3000"], 
  methods: ["GET", "POST"]
});

// 2. Define what the Request Body looks like
interface LoginRequest {
  Body: {
    loginId: string;
    password: string;
  }
}

// 3. The Login Route
fastify.post<LoginRequest>('/login', async (request, reply) => {
  const { loginId, password } = request.body;

  fastify.log.info(`Login attempt received for user: ${loginId}`);

  // --- HARDCODED VALIDATION (Step 2 Requirement) ---
  // We check against these specific credentials
  const VALID_USER = "admin";
  const VALID_PASS = "password123";

  if (loginId === VALID_USER && password === VALID_PASS) {
    // SUCCESS
    const response: LoginResponse = {
      token: "mock-jwt-token-xyz-123", 
      user: {
        id: "user_001",
        email: loginId,
        name: "Admin User"
      }
    };
    return reply.send(response);
  } else {
    // FAILURE
    // We return a 401 Unauthorized status
    return reply.status(401).send({ 
      error: "Invalid credentials",
      message: "Incorrect Login ID or Password" 
    });
  }
});

// Health check route
fastify.get('/', async () => { return { status: "API is online" }; });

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