// services/api/prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'alice@example.com';
  const rawPassword = 'password123';

  // 1. Hash the password (Security Best Practice)
  const hashedPassword = await bcrypt.hash(rawPassword, 10);

  // 2. Upsert (Update if exists, Insert if new)
  const user = await prisma.user.upsert({
    where: { email: email },
    update: {},
    create: {
      email: email,
      password: hashedPassword,
      name: 'Alice Admin',
    },
  });

  console.log(`🌱 Seeded User: ${user.email} with password: ${rawPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });