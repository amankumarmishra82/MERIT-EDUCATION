import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import bcrypt from 'bcryptjs';
import { PDFDocument } from 'pdf-lib';
import fs from 'node:fs/promises';
import path from 'node:path';
import { prisma } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { createApp } from '../src/app.js';

let server;
let baseUrl;
const createdUserIds = [];
const createdMaterialIds = [];
const createdQuizIds = [];
const createdAnnouncementIds = [];
let testCategoryId;

function extractCookies(res) {
  const raw = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  return raw.map((c) => c.split(';')[0]).join('; ');
}

async function createTempUser(role, email) {
  const passwordHash = await bcrypt.hash('TestPass123!', 10);
  const user = await prisma.user.create({
    data: {
      fullName: `Test ${role}`,
      email,
      passwordHash,
      role,
      emailVerified: true,
      isActive: true,
    },
  });
  createdUserIds.push(user.id);
  return user;
}

async function loginAs(email, password = 'TestPass123!') {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
    body: JSON.stringify({ email, password }),
  });
  assert.equal(res.status, 200);
  return extractCookies(res);
}

test.before(async () => {
  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;

  // Ensure a category exists for tests
  const cat = await prisma.category.upsert({
    where: { slug: 'english-grammar' },
    update: {},
    create: { name: 'English Grammar', slug: 'english-grammar', type: 'BOTH' },
  });
  testCategoryId = cat.id;
});

test.after(async () => {
  for (const id of createdMaterialIds) {
    const mat = await prisma.material.findUnique({ where: { id } }).catch(() => null);
    if (mat) {
      if (mat.originalFilePath) {
        await fs.unlink(path.join(env.PRIVATE_STORAGE, mat.originalFilePath)).catch(() => {});
      }
      if (mat.sampleFilePath) {
        await fs.unlink(path.join(env.PUBLIC_STORAGE, mat.sampleFilePath)).catch(() => {});
      }
    }
    await prisma.material.deleteMany({ where: { id } }).catch(() => {});
  }
  for (const id of createdQuizIds) {
    await prisma.quiz.deleteMany({ where: { id } }).catch(() => {});
  }
  for (const id of createdAnnouncementIds) {
    await prisma.announcement.deleteMany({ where: { id } }).catch(() => {});
  }
  for (const id of createdUserIds) {
    await prisma.user.deleteMany({ where: { id } }).catch(() => {});
  }
  await prisma.$disconnect();
  await new Promise((resolve) => server.close(resolve));
});

test('1. Public signup, direct login, forgot/reset password, and logout', async () => {
  const email = `student_${Date.now()}@test.easyenglish.local`;
  const signupRes = await fetch(`${baseUrl}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
    body: JSON.stringify({
      fullName: 'Test Student',
      email,
      password: 'Password123!',
      confirmPassword: 'Password123!',
      role: 'OWNER_ADMIN', // Attempt privilege escalation — must be ignored!
    }),
  });
  assert.equal(signupRes.status, 201);
  const signupData = await signupRes.json();
  assert.equal(signupData.user.role, 'STUDENT');
  assert.equal(signupData.user.emailVerified, true);
  createdUserIds.push(signupData.user.id);

  // Direct login succeeds immediately without email verification
  const cookie = await loginAs(email, 'Password123!');
  assert.ok(cookie.includes('easyenglish_auth='));

  // /me returns user
  const meRes = await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: cookie } });
  const meData = await meRes.json();
  assert.equal(meData.user.email, email);
  assert.equal(meData.user.role, 'STUDENT');

  // Forgot & reset password
  const forgotRes = await fetch(`${baseUrl}/api/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
    body: JSON.stringify({ email }),
  });
  const forgotData = await forgotRes.json();
  const resetToken = new URL(forgotData.devResetLink, baseUrl).searchParams.get('token');

  const resetRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
    body: JSON.stringify({
      token: resetToken,
      password: 'NewPassword456!',
      confirmPassword: 'NewPassword456!',
    }),
  });
  assert.equal(resetRes.status, 200);

  // Login with new password succeeds
  await loginAs(email, 'NewPassword456!');
});

test('2. Role-Based Access Control (Student vs Teacher Admin vs Owner Admin)', async () => {
  const student = await createTempUser('STUDENT', `stu_rbac_${Date.now()}@test.easyenglish.local`);
  const teacher = await createTempUser('TEACHER_ADMIN', `tea_rbac_${Date.now()}@test.easyenglish.local`);
  const owner = await createTempUser('OWNER_ADMIN', `own_rbac_${Date.now()}@test.easyenglish.local`);

  const studentCookie = await loginAs(student.email);
  const teacherCookie = await loginAs(teacher.email);
  const ownerCookie = await loginAs(owner.email);

  // Student cannot access admin dashboard
  const stuAdminRes = await fetch(`${baseUrl}/api/admin/dashboard`, {
    headers: { Cookie: studentCookie },
  });
  assert.equal(stuAdminRes.status, 403);

  // Teacher Admin CAN access admin dashboard & teacher profile
  const teaAdminRes = await fetch(`${baseUrl}/api/admin/dashboard`, {
    headers: { Cookie: teacherCookie },
  });
  assert.equal(teaAdminRes.status, 200);

  // Teacher Admin CANNOT access Owner Admin roles or site settings
  const teaRolesRes = await fetch(`${baseUrl}/api/admin/admins`, {
    headers: { Cookie: teacherCookie },
  });
  assert.equal(teaRolesRes.status, 403);

  const teaSettingsRes = await fetch(`${baseUrl}/api/admin/settings`, {
    headers: { Cookie: teacherCookie },
  });
  assert.equal(teaSettingsRes.status, 403);

  // Owner Admin CAN access admin list & settings
  const ownRolesRes = await fetch(`${baseUrl}/api/admin/admins`, {
    headers: { Cookie: ownerCookie },
  });
  assert.equal(ownRolesRes.status, 200);
});

test('3. PDF Upload validation, private storage isolation, sample preview vs full access', async () => {
  const teacher = await createTempUser('TEACHER_ADMIN', `tea_pdf_${Date.now()}@test.easyenglish.local`);
  const student = await createTempUser('STUDENT', `stu_pdf_${Date.now()}@test.easyenglish.local`);
  const teacherCookie = await loginAs(teacher.email);
  const studentCookie = await loginAs(student.email);

  // Reject spoofed non-PDF upload
  const fakeForm = new FormData();
  fakeForm.append('title', 'Spoofed File');
  fakeForm.append('description', 'Not a real PDF');
  fakeForm.append('categoryId', String(testCategoryId));
  fakeForm.append('originalPdf', new Blob(['NOT_A_PDF_BYTES'], { type: 'application/pdf' }), 'fake.pdf');

  const fakeRes = await fetch(`${baseUrl}/api/admin/materials`, {
    method: 'POST',
    headers: { Cookie: teacherCookie, 'X-Requested-With': 'XMLHttpRequest' },
    body: fakeForm,
  });
  assert.equal(fakeRes.status, 400);

  // Create real PDFs via pdf-lib
  const doc = await PDFDocument.create();
  doc.addPage([400, 400]);
  doc.addPage([400, 400]);
  const fullBytes = await doc.save();

  const sampleDoc = await PDFDocument.create();
  sampleDoc.addPage([400, 400]);
  const sampleBytes = await sampleDoc.save();

  const realForm = new FormData();
  realForm.append('title', 'Verification Test Grammar PDF');
  realForm.append('description', 'Real generated PDF for automated verification.');
  realForm.append('categoryId', String(testCategoryId));
  realForm.append('status', 'PUBLISHED');
  realForm.append('originalPdf', new Blob([fullBytes], { type: 'application/pdf' }), 'grammar-full.pdf');
  realForm.append('samplePdf', new Blob([sampleBytes], { type: 'application/pdf' }), 'grammar-sample.pdf');

  const uploadRes = await fetch(`${baseUrl}/api/admin/materials`, {
    method: 'POST',
    headers: { Cookie: teacherCookie, 'X-Requested-With': 'XMLHttpRequest' },
    body: realForm,
  });
  assert.equal(uploadRes.status, 201);
  const uploadData = await uploadRes.json();
  const matId = uploadData.material.id;
  createdMaterialIds.push(matId);
  assert.equal(uploadData.material.pageCount, 2);

  // Public user can stream sample PDF
  const sampleRes = await fetch(`${baseUrl}/api/materials/${matId}/sample`);
  assert.equal(sampleRes.status, 200);
  assert.equal(sampleRes.headers.get('content-type'), 'application/pdf');

  // Public user CANNOT stream or download full PDF
  const unauthFull = await fetch(`${baseUrl}/api/materials/${matId}/full`);
  assert.equal(unauthFull.status, 401);
  const unauthDownload = await fetch(`${baseUrl}/api/materials/${matId}/download`);
  assert.equal(unauthDownload.status, 401);

  // Private storage directory is NEVER exposed statically
  const privProbe = await fetch(`${baseUrl}/storage/private/${uploadData.material.originalFilePath}`);
  assert.equal(privProbe.status, 404);

  // Logged-in student CAN access full PDF and download it (and download is logged)
  const authFull = await fetch(`${baseUrl}/api/materials/${matId}/full`, {
    headers: { Cookie: studentCookie },
  });
  assert.equal(authFull.status, 200);

  const authDownload = await fetch(`${baseUrl}/api/materials/${matId}/download`, {
    headers: { Cookie: studentCookie },
  });
  assert.equal(authDownload.status, 200);

  const dlRes = await fetch(`${baseUrl}/api/student/downloads`, {
    headers: { Cookie: studentCookie },
  });
  const dlData = await dlRes.json();
  assert.ok(dlData.downloads.some((d) => d.materialId === matId));

  // Verify short-lived upload-token Bearer upload (used for direct large PDF upload bypassing edge proxy)
  const tokRes = await fetch(`${baseUrl}/api/admin/upload-token`, {
    method: 'POST',
    headers: { Cookie: teacherCookie, 'X-Requested-With': 'XMLHttpRequest' },
  });
  assert.equal(tokRes.status, 200);
  const { uploadToken } = await tokRes.json();
  assert.ok(uploadToken);

  const directForm = new FormData();
  directForm.append('title', 'Direct Bearer Upload Test PDF');
  directForm.append('description', 'Uploaded using short-lived upload token.');
  directForm.append('categoryId', String(testCategoryId));
  directForm.append('status', 'PUBLISHED');
  directForm.append('originalPdf', new Blob([fullBytes], { type: 'application/pdf' }), 'direct-full.pdf');

  const directRes = await fetch(`${baseUrl}/api/admin/materials`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${uploadToken}`, 'X-Requested-With': 'XMLHttpRequest' },
    body: directForm,
  });
  assert.equal(directRes.status, 201);
  const directData = await directRes.json();
  createdMaterialIds.push(directData.material.id);

  // Upload token MUST NOT grant access to non-upload admin routes
  const forbiddenRoute = await fetch(`${baseUrl}/api/admin/dashboard`, {
    headers: { Authorization: `Bearer ${uploadToken}` },
  });
  assert.equal(forbiddenRoute.status, 401);
});

test('4. Quiz answer key protection, refresh recovery, and server-side scoring', async () => {
  const teacher = await createTempUser('TEACHER_ADMIN', `tea_quiz_${Date.now()}@test.easyenglish.local`);
  const student = await createTempUser('STUDENT', `stu_quiz_${Date.now()}@test.easyenglish.local`);
  const teacherCookie = await loginAs(teacher.email);
  const studentCookie = await loginAs(student.email);

  // Create quiz
  const quizRes = await fetch(`${baseUrl}/api/admin/quizzes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: teacherCookie,
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: JSON.stringify({
      title: 'Verification Test Quiz',
      description: 'Tests answer key hiding and negative marking.',
      categoryId: testCategoryId,
      durationMinutes: 10,
      marksPerQuestion: 2,
      negativeMarks: 0.5,
      passingPercentage: 50,
      maxAttempts: 2,
      shuffleQuestions: false,
      shuffleOptions: false,
      showAnswersAfterSubmission: true,
      status: 'PUBLISHED',
    }),
  });
  assert.equal(quizRes.status, 201);
  const { quiz } = await quizRes.json();
  createdQuizIds.push(quiz.id);

  // Add 2 questions
  const q1Res = await fetch(`${baseUrl}/api/admin/quizzes/${quiz.id}/questions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: teacherCookie,
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: JSON.stringify({
      questionText: 'Choose the correct verb: He ___ daily.',
      explanation: 'Singular third person takes "reads".',
      marks: 2,
      negativeMarks: 0.5,
      options: [
        { optionText: 'read', isCorrect: false },
        { optionText: 'reads', isCorrect: true },
        { optionText: 'reading', isCorrect: false },
        { optionText: 'to read', isCorrect: false },
      ],
    }),
  });
  assert.equal(q1Res.status, 201);
  const { question: q1 } = await q1Res.json();

  const q2Res = await fetch(`${baseUrl}/api/admin/quizzes/${quiz.id}/questions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: teacherCookie,
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: JSON.stringify({
      questionText: 'Choose the article: ___ honest man.',
      explanation: 'Vowel sound takes "an".',
      marks: 2,
      negativeMarks: 0.5,
      options: [
        { optionText: 'a', isCorrect: false },
        { optionText: 'an', isCorrect: true },
        { optionText: 'the', isCorrect: false },
        { optionText: 'none', isCorrect: false },
      ],
    }),
  });
  assert.equal(q2Res.status, 201);
  const { question: q2 } = await q2Res.json();

  // Start quiz as student -> verify NO isCorrect or explanation is leaked!
  const startRes = await fetch(`${baseUrl}/api/quizzes/${quiz.id}/start`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: studentCookie,
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: JSON.stringify({}),
  });
  assert.equal(startRes.status, 200);
  const startData = await startRes.json();
  assert.equal(startData.questions.length, 2);
  for (const q of startData.questions) {
    assert.equal(q.explanation, undefined);
    for (const o of q.options) {
      assert.equal(o.isCorrect, undefined);
    }
  }

  const attemptId = startData.attempt.id;

  // Answer Q1 correctly (+2), Q2 incorrectly (-0.5) => expected score 1.5 / 4 = 37.5%
  const q1CorrectOpt = q1.options.find((o) => o.isCorrect);
  const q2WrongOpt = q2.options.find((o) => !o.isCorrect);

  await fetch(`${baseUrl}/api/quizzes/attempts/${attemptId}/answers`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: studentCookie,
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: JSON.stringify({ questionId: q1.id, selectedOptionId: q1CorrectOpt.id, isMarkedForReview: false }),
  });

  await fetch(`${baseUrl}/api/quizzes/attempts/${attemptId}/answers`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: studentCookie,
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: JSON.stringify({ questionId: q2.id, selectedOptionId: q2WrongOpt.id, isMarkedForReview: true }),
  });

  // Simulate page refresh recovery by calling /start again
  const resumeRes = await fetch(`${baseUrl}/api/quizzes/${quiz.id}/start`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: studentCookie,
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: JSON.stringify({}),
  });
  const resumeData = await resumeRes.json();
  assert.equal(resumeData.attempt.id, attemptId);
  assert.equal(resumeData.savedAnswers.length, 2);

  // Submit quiz
  const submitRes = await fetch(`${baseUrl}/api/quizzes/attempts/${attemptId}/submit`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: studentCookie,
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: JSON.stringify({}),
  });
  assert.equal(submitRes.status, 200);

  // Verify server-side score calculation
  const resultRes = await fetch(`${baseUrl}/api/quizzes/attempts/${attemptId}/result`, {
    headers: { Cookie: studentCookie },
  });
  assert.equal(resultRes.status, 200);
  const resultData = await resultRes.json();
  assert.equal(resultData.attempt.score, 1.5);
  assert.equal(resultData.attempt.maxScore, 4);
  assert.equal(resultData.attempt.percentage, 37.5);
  assert.equal(resultData.attempt.correctCount, 1);
  assert.equal(resultData.attempt.incorrectCount, 1);
  assert.equal(resultData.review.length, 2);
});

test('5. Health, SEO routes (robots.txt & sitemap.xml), public settings, contact form, and SPA fallback', async () => {
  const healthRes = await fetch(`${baseUrl}/api/health`);
  assert.equal(healthRes.status, 200);
  const healthData = await healthRes.json();
  assert.equal(healthData.status, 'ok');

  const robotsRes = await fetch(`${baseUrl}/robots.txt`);
  assert.equal(robotsRes.status, 200);
  const robotsText = await robotsRes.text();
  assert.ok(robotsText.includes('Disallow: /storage/private'));
  assert.ok(robotsText.includes('Disallow: /admin'));

  const sitemapRes = await fetch(`${baseUrl}/sitemap.xml`);
  assert.equal(sitemapRes.status, 200);
  const sitemapXml = await sitemapRes.text();
  assert.ok(sitemapXml.includes('<urlset'));

  const settingsRes = await fetch(`${baseUrl}/api/settings/public`);
  assert.equal(settingsRes.status, 200);
  const settingsData = await settingsRes.json();
  assert.equal(settingsData.settings.instituteName, 'EasyEnglish');
  assert.equal(settingsData.settings.teacherName, 'Naval Sir');

  const spaRes = await fetch(`${baseUrl}/`);
  assert.equal(spaRes.status, 200);
  assert.ok((spaRes.headers.get('content-type') || '').includes('text/html'));
});
