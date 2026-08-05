// api/prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('admin!!@@', 10);
  
  await prisma.user.upsert({
    where: { phone: '+998900000000' },
    update: { password },
    create: {
      phone: '+998900000000',
      email: 'super@edu.uz',
      password,
      firstName: 'Super',
      lastName: 'Admin',
      role: 'SUPER_ADMIN',
      isActive: true,
    },
  });

  console.log('✅ Super Admin created');
  console.log('📋 Login: +998900000000 / admin!!@@');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());