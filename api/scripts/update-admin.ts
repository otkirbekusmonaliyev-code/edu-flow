import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const phone = '+998900000000';
  const plainPassword = 'admin!!@@';
  const hash = await bcrypt.hash(plainPassword, 10);

  const existing = await prisma.user.findFirst({
    where: { role: 'SUPER_ADMIN' },
  });

  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: {
        phone,
        password: hash,
        isActive: true,
      },
    });
    console.log('✅ Mavjud SUPER_ADMIN yangilandi');
  } else {
    await prisma.user.create({
      data: {
        phone,
        email: 'admin@eduflow.com',
        password: hash,
        firstName: 'Super',
        lastName: 'Admin',
        role: 'SUPER_ADMIN',
        isActive: true,
      },
    });
    console.log('✅ Yangi SUPER_ADMIN yaratildi');
  }

  console.log('   Telefon :', phone);
  console.log('   Parol   :', plainPassword);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());