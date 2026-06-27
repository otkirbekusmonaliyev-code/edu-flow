import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding started...');

  // 1. password hash
  const password = await bcrypt.hash('admin123', 10);

  // 2. super admin yaratish
  const admin = await prisma.user.upsert({
    where: {
      email: 'admin@eduflow.com',
    },
    update: {},
    create: {
      email: 'admin@eduflow.com',
      password,
      firstName: 'Super',
      lastName: 'Admin',
      phone: '+0000000000',
      role: Role.SUPER_ADMIN,
      isActive: true,
    },
  });

  console.log('✅ Admin created:', admin.email);

  // 3. test teacher
  const teacherPassword = await bcrypt.hash('teacher123', 10);

  const teacher = await prisma.teacher.create({
    data: {
      firstName: 'Test',
      lastName: 'Teacher',
      phone: '+1111111111',
      speciality: 'Math',
      salaryAmount: 1000,
      isActive: true,
    },
  });

  console.log('✅ Teacher created:', teacher.firstName);

  // 4. test course
  const course = await prisma.course.create({
    data: {
      name: 'Mathematics',
      description: 'Basic Math Course',
      duration: 30,
      price: 100,
    },
  });

  console.log('✅ Course created:', course.name);

  console.log('🎉 Seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });