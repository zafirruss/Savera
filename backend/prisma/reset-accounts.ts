import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Resetting demo accounts...');

  // Admin
  const adminPass = await bcrypt.hash('admin123', 12);
  await prisma.user.upsert({
    where: { email: 'admin@savera.app' },
    update: { password: adminPass, isEmailVerified: true, isOnboarded: true },
    create: {
      name: 'Admin SAVERA',
      email: 'admin@savera.app',
      password: adminPass,
      role: 'ADMIN',
      isEmailVerified: true,
      isOnboarded: true,
    },
  });
  console.log('✅ Admin: admin@savera.app / admin123');

  // Student
  const studentPass = await bcrypt.hash('student123', 12);
  const studentUser = await prisma.user.upsert({
    where: { email: 'student@savera.app' },
    update: { password: studentPass, isEmailVerified: true, isOnboarded: true },
    create: {
      name: 'Budi Santoso',
      email: 'student@savera.app',
      password: studentPass,
      role: 'STUDENT',
      isEmailVerified: true,
      isOnboarded: true,
      university: 'Universitas Indonesia',
      city: 'Depok',
      student: {
        create: {
          wallet: {
            create: {
              balance: 1500000,
              dailyBudget: 80000,
              monthlyBudget: 2000000,
              monthlyAllowance: 2000000,
            },
          },
        },
      },
    },
    include: { student: true },
  });
  console.log('✅ Student: student@savera.app / student123');

  // Parent
  const parentPass = await bcrypt.hash('parent123', 12);
  await prisma.user.upsert({
    where: { email: 'parent@savera.app' },
    update: { password: parentPass, isEmailVerified: true, isOnboarded: true },
    create: {
      name: 'Siti Rahayu',
      email: 'parent@savera.app',
      password: parentPass,
      role: 'PARENT',
      isEmailVerified: true,
      isOnboarded: true,
      parent: { create: {} },
    },
  });
  console.log('✅ Parent: parent@savera.app / parent123');

  console.log('\n🎉 Semua akun berhasil direset!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
