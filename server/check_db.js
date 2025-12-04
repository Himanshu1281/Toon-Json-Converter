const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkPayment() {
  try {
    const payments = await prisma.payment.findMany({
      where: { userId: 1 },
    });
    console.log('Payments for user 1:', payments);
  } catch (error) {
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

checkPayment();
