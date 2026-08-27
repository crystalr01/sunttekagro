import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const emails = ['admin@sunttekagro.com', 'admin@sunttekagriculture.com'];
  const password = await bcrypt.hash('admin123', 10);
  
  for (const email of emails) {
    const admin = await prisma.user.upsert({
      where: { email },
      update: {
        role: 'ADMIN',
        password,
      },
      create: {
        name: 'Admin User',
        email,
        password,
        role: 'ADMIN'
      }
    });

    console.log('Admin user created/updated:', admin.email);
  }
}

main().finally(() => prisma.$disconnect());
