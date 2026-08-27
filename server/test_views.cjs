const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const views = await prisma.recentlyViewed.findMany({ include: { product: true } });
  console.log('views:', views);
}

main().finally(() => prisma.$disconnect());
