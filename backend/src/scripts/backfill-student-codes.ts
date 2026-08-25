/**
 * Script: backfill-student-codes.ts
 * Jalankan sekali untuk mengisi studentCode pada student yang belum punya kode.
 * Usage: npx ts-node src/scripts/backfill-student-codes.ts
 */
import prisma from '../config/prisma';

const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

async function generateUniqueCode(): Promise<string> {
  for (let attempt = 0; attempt < 20; attempt++) {
    const suffix = Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    const code = `SVR-${suffix}`;
    const exists = await prisma.student.findUnique({ where: { studentCode: code } });
    if (!exists) return code;
  }
  throw new Error('Gagal generate kode unik');
}

async function main() {
  const studentsWithoutCode = await prisma.student.findMany({
    where: { studentCode: null },
    select: { id: true }
  });

  console.log(`Ditemukan ${studentsWithoutCode.length} student tanpa kode. Memulai backfill...`);

  for (const student of studentsWithoutCode) {
    const code = await generateUniqueCode();
    await prisma.student.update({ where: { id: student.id }, data: { studentCode: code } });
    console.log(`  Student ${student.id} -> ${code}`);
  }

  console.log('Backfill selesai.');
  await prisma.$disconnect();
}

main().catch(e => { console.error(e); process.exit(1); });
