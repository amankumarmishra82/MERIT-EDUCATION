import bcrypt from 'bcryptjs';
import { prisma } from '../config/db.js';
import { env } from '../config/env.js';
import { signUploadToken, slugify } from '../utils/security.js';
import {
  deleteStoredFile,
  savePrivatePdf,
  savePublicImage,
  savePublicSamplePdf,
} from '../services/fileService.js';
import {
  announcementSchema,
  questionSchema,
  quizSchema,
} from '../validators/schemas.js';

// ================= UPLOAD TOKEN & DASHBOARD =================

export function issueUploadToken(req, res) {
  return res.json({ uploadToken: signUploadToken(req.user) });
}

export async function getAdminDashboard(_req, res, next) {
  try {
    const [
      studentCount,
      materialCount,
      downloadCount,
      quizCount,
      attemptCount,
      announcementCount,
      recentStudents,
      recentMaterials,
      recentAttempts,
      topMaterials,
      topQuizzes,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.material.count(),
      prisma.download.count(),
      prisma.quiz.count(),
      prisma.quizAttempt.count({ where: { status: { in: ['SUBMITTED', 'AUTO_SUBMITTED'] } } }),
      prisma.announcement.count(),
      prisma.user.findMany({
        where: { role: 'STUDENT' },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: { id: true, fullName: true, email: true, emailVerified: true, createdAt: true },
      }),
      prisma.material.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          category: { select: { name: true } },
          _count: { select: { downloads: true } },
        },
      }),
      prisma.quizAttempt.findMany({
        where: { status: { in: ['SUBMITTED', 'AUTO_SUBMITTED'] } },
        orderBy: { submittedAt: 'desc' },
        take: 6,
        include: {
          user: { select: { fullName: true, email: true } },
          quiz: { select: { id: true, title: true, passingPercentage: true } },
        },
      }),
      prisma.material.findMany({
        orderBy: { downloads: { _count: 'desc' } },
        take: 5,
        include: {
          category: { select: { name: true } },
          _count: { select: { downloads: true } },
        },
      }),
      prisma.quiz.findMany({
        orderBy: { attempts: { _count: 'desc' } },
        take: 5,
        include: {
          category: { select: { name: true } },
          _count: { select: { attempts: true, questions: true } },
        },
      }),
    ]);

    return res.json({
      stats: {
        studentCount,
        materialCount,
        downloadCount,
        quizCount,
        attemptCount,
        announcementCount,
      },
      recentStudents,
      recentMaterials: recentMaterials.map((m) => ({
        id: m.id,
        title: m.title,
        status: m.status,
        categoryName: m.category?.name,
        downloads: m._count.downloads,
        createdAt: m.createdAt,
      })),
      recentAttempts,
      topMaterials: topMaterials.map((m) => ({
        id: m.id,
        title: m.title,
        categoryName: m.category?.name,
        downloads: m._count.downloads,
      })),
      topQuizzes: topQuizzes.map((q) => ({
        id: q.id,
        title: q.title,
        categoryName: q.category?.name,
        attempts: q._count.attempts,
        questions: q._count.questions,
      })),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAnalytics(_req, res, next) {
  try {
    const quizzes = await prisma.quiz.findMany({
      include: {
        category: { select: { name: true } },
        attempts: {
          where: { status: { in: ['SUBMITTED', 'AUTO_SUBMITTED'] } },
          select: { percentage: true, score: true, maxScore: true, submittedAt: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const quizPerformance = quizzes.map((q) => {
      const total = q.attempts.length;
      const avgPercentage =
        total > 0
          ? Number((q.attempts.reduce((sum, a) => sum + a.percentage, 0) / total).toFixed(1))
          : 0;
      const passedCount = q.attempts.filter((a) => a.percentage >= q.passingPercentage).length;
      const passRate = total > 0 ? Number(((passedCount / total) * 100).toFixed(1)) : 0;

      return {
        quizId: q.id,
        title: q.title,
        category: q.category?.name,
        attemptsCount: total,
        avgPercentage,
        passRate,
      };
    });

    return res.json({ quizPerformance });
  } catch (err) {
    return next(err);
  }
}

// ================= STUDENTS & MESSAGES =================

export async function listStudents(req, res, next) {
  try {
    const search = String(req.query.search || '').trim();
    const where = { role: 'STUDENT' };
    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { email: { contains: search } },
      ];
    }

    const students = await prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        emailVerified: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: {
            downloads: true,
            quizAttempts: true,
            bookmarks: true,
          },
        },
      },
    });

    return res.json({ students });
  } catch (err) {
    return next(err);
  }
}

export async function toggleStudentStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    const student = await prisma.user.findUnique({ where: { id } });
    if (!student || student.role !== 'STUDENT') {
      return res.status(404).json({ message: 'Student account not found.' });
    }
    const updated = await prisma.user.update({
      where: { id },
      data: { isActive: !student.isActive },
      select: { id: true, isActive: true },
    });
    return res.json({ message: 'Student status updated.', student: updated });
  } catch (err) {
    return next(err);
  }
}

export async function listContactMessages(_req, res, next) {
  try {
    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return res.json({ messages });
  } catch (err) {
    return next(err);
  }
}

// ================= MATERIALS =================

export async function listAllMaterials(_req, res, next) {
  try {
    const materials = await prisma.material.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
        uploader: { select: { fullName: true } },
        _count: { select: { downloads: true, bookmarks: true } },
      },
    });

    return res.json({
      materials: materials.map((m) => ({
        id: m.id,
        title: m.title,
        slug: m.slug,
        description: m.description,
        categoryId: m.categoryId,
        category: m.category,
        thumbnailUrl: m.thumbnailPath ? `/storage/${m.thumbnailPath}` : null,
        hasSample: Boolean(m.sampleFilePath),
        pageCount: m.pageCount,
        fileSizeBytes: m.fileSizeBytes,
        status: m.status,
        uploaderName: m.uploader?.fullName,
        downloads: m._count.downloads,
        bookmarks: m._count.bookmarks,
        createdAt: m.createdAt,
      })),
    });
  } catch (err) {
    return next(err);
  }
}

export async function createMaterial(req, res, next) {
  try {
    const { title, description, categoryId, status, pageCount } = req.body;
    if (!title || !description || !categoryId) {
      return res.status(400).json({ message: 'Title, description, and category are required.' });
    }

    const category = await prisma.category.findUnique({ where: { id: Number(categoryId) } });
    if (!category) {
      return res.status(400).json({ message: 'Selected category does not exist.' });
    }

    const originalPdfFile = req.files?.originalPdf?.[0];
    if (!originalPdfFile) {
      return res.status(400).json({ message: 'Original PDF file is required.' });
    }

    const savedOriginal = await savePrivatePdf(originalPdfFile, category.slug);

    let samplePath = null;
    if (req.files?.samplePdf?.[0]) {
      samplePath = await savePublicSamplePdf(req.files.samplePdf[0]);
    }

    let thumbnailPath = null;
    if (req.files?.thumbnail?.[0]) {
      thumbnailPath = await savePublicImage(req.files.thumbnail[0], 'thumbnails');
    }

    const baseSlug = slugify(title) || 'material';
    let slug = baseSlug;
    let counter = 1;
    while (await prisma.material.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`;
    }

    const material = await prisma.material.create({
      data: {
        title: String(title).trim(),
        slug,
        description: String(description).trim(),
        categoryId: category.id,
        thumbnailPath,
        originalFilePath: savedOriginal.relativePath,
        sampleFilePath: samplePath,
        pageCount: Number(pageCount) > 0 ? Number(pageCount) : savedOriginal.pageCount,
        fileSizeBytes: savedOriginal.fileSizeBytes,
        status: status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT',
        uploadedBy: req.user.id,
      },
      include: { category: true },
    });

    return res.status(201).json({ message: 'Study material uploaded successfully.', material });
  } catch (err) {
    return next(err);
  }
}

export async function updateMaterial(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.material.findUnique({
      where: { id },
      include: { category: true },
    });

    if (!existing) {
      return res.status(404).json({ message: 'Study material not found.' });
    }

    const { title, description, categoryId, status, pageCount } = req.body;
    const nextCatId = categoryId ? Number(categoryId) : existing.categoryId;
    const category = await prisma.category.findUnique({ where: { id: nextCatId } });
    if (!category) {
      return res.status(400).json({ message: 'Invalid category.' });
    }

    let originalFilePath = existing.originalFilePath;
    let fileSizeBytes = existing.fileSizeBytes;
    let detectedPages = existing.pageCount;

    if (req.files?.originalPdf?.[0]) {
      const saved = await savePrivatePdf(req.files.originalPdf[0], category.slug);
      await deleteStoredFile(env.PRIVATE_STORAGE, existing.originalFilePath);
      originalFilePath = saved.relativePath;
      fileSizeBytes = saved.fileSizeBytes;
      detectedPages = saved.pageCount;
    }

    let sampleFilePath = existing.sampleFilePath;
    if (req.files?.samplePdf?.[0]) {
      const savedSample = await savePublicSamplePdf(req.files.samplePdf[0]);
      await deleteStoredFile(env.PUBLIC_STORAGE, existing.sampleFilePath);
      sampleFilePath = savedSample;
    }

    let thumbnailPath = existing.thumbnailPath;
    if (req.files?.thumbnail?.[0]) {
      const savedThumb = await savePublicImage(req.files.thumbnail[0], 'thumbnails');
      await deleteStoredFile(env.PUBLIC_STORAGE, existing.thumbnailPath);
      thumbnailPath = savedThumb;
    }

    const material = await prisma.material.update({
      where: { id },
      data: {
        title: title ? String(title).trim() : existing.title,
        description: description ? String(description).trim() : existing.description,
        categoryId: nextCatId,
        status: status === 'PUBLISHED' || status === 'DRAFT' ? status : existing.status,
        pageCount: Number(pageCount) > 0 ? Number(pageCount) : detectedPages,
        originalFilePath,
        sampleFilePath,
        thumbnailPath,
        fileSizeBytes,
      },
      include: { category: true },
    });

    return res.json({ message: 'Study material updated.', material });
  } catch (err) {
    return next(err);
  }
}

export async function deleteMaterial(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.material.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: 'Study material not found.' });
    }

    await prisma.material.delete({ where: { id } });
    await Promise.all([
      deleteStoredFile(env.PRIVATE_STORAGE, existing.originalFilePath),
      deleteStoredFile(env.PUBLIC_STORAGE, existing.sampleFilePath),
      deleteStoredFile(env.PUBLIC_STORAGE, existing.thumbnailPath),
    ]);

    return res.json({ message: 'Study material deleted.' });
  } catch (err) {
    return next(err);
  }
}

// ================= ANNOUNCEMENTS =================

export async function listAllAnnouncements(_req, res, next) {
  try {
    const announcements = await prisma.announcement.findMany({
      orderBy: { createdAt: 'desc' },
      include: { creator: { select: { fullName: true } } },
    });
    return res.json({ announcements });
  } catch (err) {
    return next(err);
  }
}

export async function createAnnouncement(req, res, next) {
  try {
    const data = announcementSchema.parse(req.body);
    const announcement = await prisma.announcement.create({
      data: {
        title: data.title,
        description: data.description,
        isImportant: data.isImportant,
        status: data.status,
        publishDate: data.publishDate ? new Date(data.publishDate) : new Date(),
        expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
        createdBy: req.user.id,
      },
    });
    return res.status(201).json({ message: 'Announcement created.', announcement });
  } catch (err) {
    return next(err);
  }
}

export async function updateAnnouncement(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = announcementSchema.parse(req.body);
    const announcement = await prisma.announcement.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        isImportant: data.isImportant,
        status: data.status,
        publishDate: data.publishDate ? new Date(data.publishDate) : new Date(),
        expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
      },
    });
    return res.json({ message: 'Announcement updated.', announcement });
  } catch (err) {
    return next(err);
  }
}

export async function deleteAnnouncement(req, res, next) {
  try {
    const id = Number(req.params.id);
    await prisma.announcement.delete({ where: { id } });
    return res.json({ message: 'Announcement deleted.' });
  } catch (err) {
    return next(err);
  }
}

// ================= QUIZZES & QUESTIONS =================

export async function listAllQuizzes(_req, res, next) {
  try {
    const quizzes = await prisma.quiz.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
        creator: { select: { fullName: true } },
        _count: { select: { questions: true, attempts: true } },
      },
    });
    return res.json({ quizzes });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminQuiz(req, res, next) {
  try {
    const id = Number(req.params.id);
    const quiz = await prisma.quiz.findUnique({
      where: { id },
      include: {
        category: true,
        questions: {
          orderBy: { position: 'asc' },
          include: { options: { orderBy: { position: 'asc' } } },
        },
      },
    });
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }
    return res.json({ quiz });
  } catch (err) {
    return next(err);
  }
}

export async function createQuiz(req, res, next) {
  try {
    const data = quizSchema.parse(req.body);
    const quiz = await prisma.quiz.create({
      data: {
        ...data,
        createdBy: req.user.id,
      },
      include: { category: true },
    });
    return res.status(201).json({ message: 'Quiz created.', quiz });
  } catch (err) {
    return next(err);
  }
}

export async function updateQuiz(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = quizSchema.parse(req.body);
    const quiz = await prisma.quiz.update({
      where: { id },
      data,
      include: { category: true },
    });
    return res.json({ message: 'Quiz updated.', quiz });
  } catch (err) {
    return next(err);
  }
}

export async function deleteQuiz(req, res, next) {
  try {
    const id = Number(req.params.id);
    await prisma.quiz.delete({ where: { id } });
    return res.json({ message: 'Quiz deleted.' });
  } catch (err) {
    return next(err);
  }
}

export async function addQuestion(req, res, next) {
  try {
    const quizId = Number(req.params.id);
    const quiz = await prisma.quiz.findUnique({ where: { id: quizId } });
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    const parsedBody = {
      ...req.body,
      options:
        typeof req.body.options === 'string' ? JSON.parse(req.body.options) : req.body.options,
    };
    const data = questionSchema.parse(parsedBody);

    let imagePath = null;
    if (req.file) {
      imagePath = await savePublicImage(req.file, 'uploads');
    }

    const existingCount = await prisma.question.count({ where: { quizId } });

    const question = await prisma.question.create({
      data: {
        quizId,
        questionText: data.questionText,
        explanation: data.explanation || null,
        marks: data.marks,
        negativeMarks: data.negativeMarks,
        position: data.position || existingCount + 1,
        imagePath,
        options: {
          create: data.options.map((opt, idx) => ({
            optionText: opt.optionText,
            isCorrect: opt.isCorrect,
            position: idx + 1,
          })),
        },
      },
      include: { options: { orderBy: { position: 'asc' } } },
    });

    return res.status(201).json({ message: 'Question added.', question });
  } catch (err) {
    return next(err);
  }
}

export async function updateQuestion(req, res, next) {
  try {
    const questionId = Number(req.params.questionId);
    const existing = await prisma.question.findUnique({ where: { id: questionId } });
    if (!existing) {
      return res.status(404).json({ message: 'Question not found.' });
    }

    const parsedBody = {
      ...req.body,
      options:
        typeof req.body.options === 'string' ? JSON.parse(req.body.options) : req.body.options,
    };
    const data = questionSchema.parse(parsedBody);

    let imagePath = existing.imagePath;
    if (req.file) {
      const saved = await savePublicImage(req.file, 'uploads');
      await deleteStoredFile(env.PUBLIC_STORAGE, existing.imagePath);
      imagePath = saved;
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.quizOption.deleteMany({ where: { questionId } });
      return tx.question.update({
        where: { id: questionId },
        data: {
          questionText: data.questionText,
          explanation: data.explanation || null,
          marks: data.marks,
          negativeMarks: data.negativeMarks,
          position: data.position || existing.position,
          imagePath,
          options: {
            create: data.options.map((opt, idx) => ({
              optionText: opt.optionText,
              isCorrect: opt.isCorrect,
              position: idx + 1,
            })),
          },
        },
        include: { options: { orderBy: { position: 'asc' } } },
      });
    });

    return res.json({ message: 'Question updated.', question: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteQuestion(req, res, next) {
  try {
    const questionId = Number(req.params.questionId);
    const existing = await prisma.question.findUnique({ where: { id: questionId } });
    if (!existing) {
      return res.status(404).json({ message: 'Question not found.' });
    }

    await prisma.question.delete({ where: { id: questionId } });
    await deleteStoredFile(env.PUBLIC_STORAGE, existing.imagePath);
    return res.json({ message: 'Question deleted.' });
  } catch (err) {
    return next(err);
  }
}

export async function getQuizResults(req, res, next) {
  try {
    const quizId = Number(req.params.id);
    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: { category: { select: { name: true } } },
    });
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    const attempts = await prisma.quizAttempt.findMany({
      where: { quizId, status: { in: ['SUBMITTED', 'AUTO_SUBMITTED'] } },
      orderBy: { submittedAt: 'desc' },
      include: {
        user: { select: { id: true, fullName: true, email: true } },
      },
    });

    return res.json({ quiz, attempts });
  } catch (err) {
    return next(err);
  }
}

// ================= TEACHER PROFILE (OWNER + TEACHER) =================

const TEACHER_SETTING_KEYS = [
  'teacherName',
  'teacherPhotoUrl',
  'teacherIntro',
  'teacherQualifications',
  'teacherExperience',
  'teacherPhilosophy',
  'teachingSubjects',
];

export async function getTeacherProfile(_req, res, next) {
  try {
    const rows = await prisma.siteSetting.findMany({
      where: { settingKey: { in: TEACHER_SETTING_KEYS } },
    });
    const profile = {};
    for (const r of rows) profile[r.settingKey] = r.settingValue;
    return res.json({ profile });
  } catch (err) {
    return next(err);
  }
}

export async function updateTeacherProfile(req, res, next) {
  try {
    let photoUrl = req.body.teacherPhotoUrl;
    if (req.file) {
      const savedPath = await savePublicImage(req.file, 'uploads');
      photoUrl = `/storage/${savedPath}`;
    }

    const updates = {
      teacherName: req.body.teacherName ?? 'Naval Sir',
      teacherIntro: req.body.teacherIntro ?? '',
      teacherQualifications: req.body.teacherQualifications ?? '',
      teacherExperience: req.body.teacherExperience ?? '',
      teacherPhilosophy: req.body.teacherPhilosophy ?? '',
      teachingSubjects: req.body.teachingSubjects ?? '',
    };
    if (photoUrl !== undefined) {
      updates.teacherPhotoUrl = String(photoUrl);
    }

    await Promise.all(
      Object.entries(updates).map(([key, val]) =>
        prisma.siteSetting.upsert({
          where: { settingKey: key },
          update: { settingValue: String(val) },
          create: { settingKey: key, settingValue: String(val) },
        })
      )
    );

    return res.json({ message: 'Teacher profile updated.', profile: updates });
  } catch (err) {
    return next(err);
  }
}

// ================= OWNER ADMIN ONLY: SITE SETTINGS & ADMIN ROLES =================

const INSTITUTE_SETTING_KEYS = [
  'instituteName',
  'tagline',
  'instituteIntro',
  'instituteMission',
  'address',
  'phone',
  'whatsapp',
  'email',
  'mapUrl',
];

export async function getSiteSettings(_req, res, next) {
  try {
    const rows = await prisma.siteSetting.findMany({
      where: { settingKey: { in: INSTITUTE_SETTING_KEYS } },
    });
    const settings = {};
    for (const r of rows) settings[r.settingKey] = r.settingValue;
    return res.json({ settings });
  } catch (err) {
    return next(err);
  }
}

export async function updateSiteSettings(req, res, next) {
  try {
    const updates = {};
    for (const key of INSTITUTE_SETTING_KEYS) {
      if (req.body[key] !== undefined) {
        updates[key] = String(req.body[key]);
      }
    }

    await Promise.all(
      Object.entries(updates).map(([key, val]) =>
        prisma.siteSetting.upsert({
          where: { settingKey: key },
          update: { settingValue: val },
          create: { settingKey: key, settingValue: val },
        })
      )
    );

    return res.json({ message: 'Institute settings updated.', settings: updates });
  } catch (err) {
    return next(err);
  }
}

export async function listAdmins(_req, res, next) {
  try {
    const admins = await prisma.user.findMany({
      where: { role: { in: ['OWNER_ADMIN', 'TEACHER_ADMIN'] } },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
    return res.json({ admins });
  } catch (err) {
    return next(err);
  }
}

export async function createAdmin(req, res, next) {
  try {
    const { fullName, email, password, role } = req.body;
    if (!fullName || !email || !password || !['OWNER_ADMIN', 'TEACHER_ADMIN'].includes(role)) {
      return res.status(400).json({
        message: 'Full name, email, password, and valid admin role are required.',
      });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const admin = await prisma.user.create({
      data: {
        fullName: String(fullName).trim(),
        email: normalizedEmail,
        passwordHash,
        role,
        emailVerified: true,
        isActive: true,
      },
      select: { id: true, fullName: true, email: true, role: true, createdAt: true },
    });

    return res.status(201).json({ message: 'Administrator created.', admin });
  } catch (err) {
    return next(err);
  }
}

export async function updateAdminRole(req, res, next) {
  try {
    const targetId = Number(req.params.id);
    const { role } = req.body;
    if (!['OWNER_ADMIN', 'TEACHER_ADMIN', 'STUDENT'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role.' });
    }

    if (targetId === req.user.id && role !== 'OWNER_ADMIN') {
      return res.status(400).json({ message: 'You cannot demote your own active Owner Admin role.' });
    }

    const updated = await prisma.user.update({
      where: { id: targetId },
      data: { role },
      select: { id: true, fullName: true, email: true, role: true },
    });

    return res.json({ message: 'Administrator role updated.', admin: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteAdmin(req, res, next) {
  try {
    const targetId = Number(req.params.id);
    if (targetId === req.user.id) {
      return res.status(400).json({ message: 'You cannot delete your own account.' });
    }
    const target = await prisma.user.findUnique({ where: { id: targetId } });
    if (!target || !['OWNER_ADMIN', 'TEACHER_ADMIN'].includes(target.role)) {
      return res.status(404).json({ message: 'Administrator account not found.' });
    }

    await prisma.$transaction(async (tx) => {
      await tx.material.updateMany({
        where: { uploadedBy: targetId },
        data: { uploadedBy: req.user.id },
      });
      await tx.announcement.updateMany({
        where: { createdBy: targetId },
        data: { createdBy: req.user.id },
      });
      await tx.quiz.updateMany({
        where: { createdBy: targetId },
        data: { createdBy: req.user.id },
      });
      await tx.user.delete({ where: { id: targetId } });
    });
    return res.json({ message: 'Administrator removed.' });
  } catch (err) {
    return next(err);
  }
}
