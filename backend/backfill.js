const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

async function genCode() {
  for (let i = 0; i < 10; i++) {
    const s = Array.from({length:5},()=>chars[Math.floor(Math.random()*chars.length)]).join('');
    const c = 'SVR-'+s;
    const ex = await prisma.student.findUnique({where:{studentCode:c}});
    if (!ex) return c;
  }
  throw new Error('fail');
}

async function main() {
  const students = await prisma.student.findMany({where:{studentCode:null},select:{id:true}});
  console.log('Students tanpa kode:', students.length);
  for (const s of students) {
    const code = await genCode();
    await prisma.student.update({where:{id:s.id},data:{studentCode:code}});
    console.log(s.id, '->', code);
  }
  console.log('Selesai');
  await prisma.$disconnect();
}

main().catch(console.error);
