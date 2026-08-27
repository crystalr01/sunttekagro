import prisma from '../config/prisma.js';

const initialProducts = [
  {
    slug: 'peace-lily-plant',
    name: 'Peace Lily Plant',
    subtitle: 'Stunning air-purifying plant with white blooms',
    price: 449,
    mrp: 599,
    rating: 4.82,
    reviews: 430,
    category: 'air-purifying-plants',
    tags: ['indoor-plants', 'air-purifying', 'low-light', 'beginner-friendly'],
    image: 'https://images.unsplash.com/photo-1593691509543-c55fb32e7355?w=600&h=600&fit=crop',
    description: 'The Peace Lily (Spathiphyllum) is a low-maintenance, air-purifying indoor plant famous for its glossy green leaves and elegant white spathe blooms.',
    badge: 'Bestseller',
    careGuide: { water: 'Water when top 1-2 inches soil feels dry', light: 'Bright, indirect light to partial shade', temperature: '18°C - 30°C', humidity: 'High humidity preferred' },
    variants: [
      { id: 'v1', size: 'Small', height: '20-30 cm', price: 449 },
      { id: 'v2', size: 'Medium', height: '30-45 cm', price: 699 },
      { id: 'v3', size: 'Large', height: '45-60 cm', price: 999 }
    ]
  },
  {
    slug: 'snake-plant-golden',
    name: 'Snake Plant Golden',
    subtitle: 'Hardiest indoor air purifier plant',
    price: 349,
    mrp: 499,
    rating: 4.9,
    reviews: 620,
    category: 'beginner-friendly-plants',
    tags: ['indoor-plants', 'air-purifying', 'low-light', 'low-maintenance', 'beginner-friendly'],
    image: 'https://images.unsplash.com/photo-1599598425947-020645107567?w=600&h=600&fit=crop',
    description: 'Sansevieria trifasciata Laurentii is practically indestructible. Produces oxygen at night, making it perfect for bedrooms.',
    badge: 'Top Rated',
    careGuide: { water: 'Water once every 2-3 weeks', light: 'Tolerates low to direct sunlight', temperature: '15°C - 35°C', humidity: 'Normal room humidity' },
    variants: [
      { id: 'v1', size: 'Small', height: '15-25 cm', price: 349 },
      { id: 'v2', size: 'Medium', height: '25-40 cm', price: 549 }
    ]
  },
  {
    slug: 'monstera-deliciosa',
    name: 'Monstera Deliciosa',
    subtitle: 'Swiss Cheese Plant with iconic split leaves',
    price: 699,
    mrp: 899,
    rating: 4.88,
    reviews: 310,
    category: 'indoor-plants',
    tags: ['indoor-plants', 'living-room', 'xl-plants'],
    image: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600&h=600&fit=crop',
    description: 'Famous tropical houseplant with signature fenestrated (split) leaves. Adds instant jungle vibes to living areas.',
    badge: 'Trending',
    careGuide: { water: 'Water weekly', light: 'Bright indirect light', temperature: '18°C - 28°C', humidity: 'Medium to high' },
    variants: [
      { id: 'v1', size: 'Medium', height: '35-50 cm', price: 699 },
      { id: 'v2', size: 'Large', height: '50-80 cm', price: 1199 }
    ]
  }
];

const initialCoupons = [
  { code: 'Sunttekagro10', discountPercent: 10, minSpend: 1499, type: 'percent', description: '10% OFF on orders above ₹1,499' },
  { code: 'PLANT15', discountPercent: 15, minSpend: 1999, type: 'percent', description: '15% OFF on orders above ₹1,999' },
  { code: 'WELCOME20', discountPercent: 20, minSpend: 999, type: 'percent', description: '20% OFF for new plant parents' },
  { code: 'FREESHIP', discountPercent: 0, minSpend: 0, type: 'shipping', description: 'Free Shipping on any order' }
];

async function seed() {
  console.log('🌱 Seeding PostgreSQL Database...');

  for (const p of initialProducts) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: p,
      create: p,
    });
  }

  for (const c of initialCoupons) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: c,
      create: c,
    });
  }

  const bcrypt = (await import('bcryptjs')).default;
  const adminPassword = await bcrypt.hash('admin123', 10);
  const adminEmails = ['admin@sunttekagro.com', 'admin@sunttekagriculture.com'];
  
  for (const email of adminEmails) {
    await prisma.user.upsert({
      where: { email },
      update: {
        role: 'ADMIN',
        password: adminPassword,
      },
      create: {
        name: 'Admin User',
        email,
        password: adminPassword,
        role: 'ADMIN'
      }
    });
  }

  console.log('✅ PostgreSQL Database Seeding Complete (Admin account ready)!');
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
