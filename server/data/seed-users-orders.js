import 'dotenv/config';
import prisma from '../config/prisma.js';
import bcrypt from 'bcryptjs';

async function seed() {
  console.log('🌱 Seeding PostgreSQL Database with dummy Users and Orders...');

  // Create Users
  const password = await bcrypt.hash('password123', 10);
  
  const user1 = await prisma.user.upsert({
    where: { email: 'rameshwar@example.com' },
    update: {},
    create: {
      name: 'Rameshwar Kumar',
      email: 'rameshwar@example.com',
      phone: '9876543210',
      password: password,
      role: 'USER',
    }
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'priya@example.com' },
    update: {},
    create: {
      name: 'Priya Sharma',
      email: 'priya@example.com',
      phone: '9823019283',
      password: password,
      role: 'USER',
    }
  });

  // Create Orders
  await prisma.order.upsert({
    where: { orderId: 'Sunttekagro-89412' },
    update: {},
    create: {
      orderId: 'Sunttekagro-89412',
      userId: user1.id,
      totalAmount: 1447,
      status: 'PLACED',
      paymentMethod: 'UPI',
      paymentStatus: 'PAID',
      shippingAddress: {
        street: '102 Green Enclave, M.G. Road',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411001'
      },
      items: {
        create: [
          {
            name: 'Peace Lily Plant',
            price: 449,
            quantity: 2,
            image: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=400&h=400&fit=crop'
          },
          {
            name: 'Snake Plant Golden',
            price: 549,
            quantity: 1,
            image: 'https://images.unsplash.com/photo-1599598425947-020645107567?w=400&h=400&fit=crop'
          }
        ]
      }
    }
  });

  await prisma.order.upsert({
    where: { orderId: 'Sunttekagro-74819' },
    update: {},
    create: {
      orderId: 'Sunttekagro-74819',
      userId: user2.id,
      totalAmount: 898,
      status: 'PACKING',
      paymentMethod: 'CARD',
      paymentStatus: 'PAID',
      shippingAddress: {
        street: '45 Lotus Heights, Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400050'
      },
      items: {
        create: [
          {
            name: 'Peace Lily Plant',
            price: 449,
            quantity: 2,
            image: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=400&h=400&fit=crop'
          }
        ]
      }
    }
  });

  console.log('✅ PostgreSQL Database Seeding Complete!');
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
