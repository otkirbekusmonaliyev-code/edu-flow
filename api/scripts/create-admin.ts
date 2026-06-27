import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@gmail.com';
  const plainPassword = 'admin!!@@';

  const hash = await bcrypt.hash(plainPassword, 10);

  const existing = await prisma.user.findUnique({
    where: { email },
  });

  if (existing) {
    await prisma.user.update({
      where: { email },
      data: { password: hash },
    });

    console.log('✅ Mavjud admin paroli yangilandi:');
  } else {
    await prisma.user.create({
      data: {
        email,
        password: hash,
        firstName: 'Super',
        lastName: 'Admin',
        phone: '+998901234567',
        role: 'SUPER_ADMIN',
      },
    });

    console.log('✅ Yangi admin yaratildi:');
  }

  console.log('   Email:', email);
  console.log('   Parol:', plainPassword);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });