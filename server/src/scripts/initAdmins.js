import readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';
import bcrypt from 'bcryptjs';
import { prisma } from '../config/db.js';
import '../config/env.js';

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (key.startsWith('--') && argv[i + 1]) {
      args[key.slice(2)] = argv[i + 1];
      i++;
    }
  }
  return args;
}

async function upsertAdmin({ fullName, email, password, role }) {
  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(password, 12);

  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    return prisma.user.update({
      where: { id: existing.id },
      data: {
        fullName: fullName.trim(),
        passwordHash,
        role,
        emailVerified: true,
        isActive: true,
      },
      select: { id: true, fullName: true, email: true, role: true },
    });
  }

  return prisma.user.create({
    data: {
      fullName: fullName.trim(),
      email: normalizedEmail,
      passwordHash,
      role,
      emailVerified: true,
      isActive: true,
    },
    select: { id: true, fullName: true, email: true, role: true },
  });
}

async function run() {
  const cli = parseArgs(process.argv.slice(2));
  const rl = readline.createInterface({ input, output });

  try {
    console.log('\n=== MERIT EDUCATION — Administrator Initialization ===\n');

    const ownerName =
      cli['owner-name'] ||
      process.env.OWNER_ADMIN_NAME ||
      (await rl.question('Owner Admin Full Name: '));
    const ownerEmail =
      cli['owner-email'] ||
      process.env.OWNER_ADMIN_EMAIL ||
      (await rl.question('Owner Admin Email: '));
    const ownerPassword =
      cli['owner-password'] ||
      process.env.OWNER_ADMIN_PASSWORD ||
      (await rl.question('Owner Admin Password (min 8 chars): '));

    const teacherName =
      cli['teacher-name'] ||
      process.env.TEACHER_ADMIN_NAME ||
      (await rl.question('Teacher Admin Full Name (e.g., Naval Sir): '));
    const teacherEmail =
      cli['teacher-email'] ||
      process.env.TEACHER_ADMIN_EMAIL ||
      (await rl.question('Teacher Admin Email: '));
    const teacherPassword =
      cli['teacher-password'] ||
      process.env.TEACHER_ADMIN_PASSWORD ||
      (await rl.question('Teacher Admin Password (min 8 chars): '));

    if (!ownerEmail || !ownerPassword || ownerPassword.length < 8) {
      throw new Error('Owner Admin email and password (min 8 characters) are required.');
    }
    if (!teacherEmail || !teacherPassword || teacherPassword.length < 8) {
      throw new Error('Teacher Admin email and password (min 8 characters) are required.');
    }
    if (ownerEmail.trim().toLowerCase() === teacherEmail.trim().toLowerCase()) {
      throw new Error('Owner Admin and Teacher Admin must use separate email addresses.');
    }

    const owner = await upsertAdmin({
      fullName: ownerName || 'Website Owner',
      email: ownerEmail,
      password: ownerPassword,
      role: 'OWNER_ADMIN',
    });

    const teacher = await upsertAdmin({
      fullName: teacherName || 'Naval Sir',
      email: teacherEmail,
      password: teacherPassword,
      role: 'TEACHER_ADMIN',
    });

    console.log('\nAdministrators initialized successfully:');
    console.log(`- OWNER_ADMIN:   ${owner.fullName} <${owner.email}>`);
    console.log(`- TEACHER_ADMIN: ${teacher.fullName} <${teacher.email}>\n`);
  } finally {
    rl.close();
    await prisma.$disconnect();
  }
}

run().catch((err) => {
  console.error('Admin initialization failed:', err.message);
  process.exit(1);
});
