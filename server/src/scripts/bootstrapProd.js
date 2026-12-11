import bcrypt from 'bcryptjs';
import { prisma } from '../config/db.js';
import '../config/env.js';

async function bootstrap() {
  const existingAdmins = await prisma.user.count({
    where: { role: { in: ['OWNER_ADMIN', 'TEACHER_ADMIN'] } },
  });

  if (existingAdmins > 0) {
    console.log('Admins already initialized; skipping initial admin bootstrap.');
    return;
  }

  const ownerEmail = process.env.OWNER_ADMIN_EMAIL;
  const ownerPassword = process.env.OWNER_ADMIN_PASSWORD;
  const teacherEmail = process.env.TEACHER_ADMIN_EMAIL;
  const teacherPassword = process.env.TEACHER_ADMIN_PASSWORD;

  if (!ownerEmail || !ownerPassword || !teacherEmail || !teacherPassword) {
    console.log('Initial admin env vars not set; run `npm run init-admins` manually.');
    return;
  }

  const ownerHash = await bcrypt.hash(ownerPassword, 12);
  const teacherHash = await bcrypt.hash(teacherPassword, 12);

  await prisma.user.create({
    data: {
      fullName: process.env.OWNER_ADMIN_NAME || 'EasyEnglish Owner',
      email: ownerEmail.trim().toLowerCase(),
      passwordHash: ownerHash,
      role: 'OWNER_ADMIN',
      emailVerified: true,
      isActive: true,
    },
  });

  await prisma.user.create({
    data: {
      fullName: process.env.TEACHER_ADMIN_NAME || 'Naval Sir',
      email: teacherEmail.trim().toLowerCase(),
      passwordHash: teacherHash,
      role: 'TEACHER_ADMIN',
      emailVerified: true,
      isActive: true,
    },
  });

  console.log('Bootstrapped initial OWNER_ADMIN and TEACHER_ADMIN accounts.');
}

bootstrap()
  .catch((err) => {
    console.error('Bootstrap error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
