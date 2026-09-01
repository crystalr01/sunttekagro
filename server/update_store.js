import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  await prisma.store.updateMany({
    data: {
      address: 'SUNTTEK AGRICULTURE PRODUCTS, Sankalp Enclave, Shop No-7, 100 footi Road, Visharambhag Sangli',
      phone: '+91 9372219396',
    },
  });
  console.log('Stores updated in database!');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
