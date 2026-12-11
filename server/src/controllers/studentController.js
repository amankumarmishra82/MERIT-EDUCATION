import { prisma } from '../config/db.js';
import { profileUpdateSchema } from '../validators/schemas.js';

export async function getDashboard(req, res, next) {
  try {
    const userId = req.user.id;
    const now = new Date();

    const [
      recentMaterials,
      bookmarks,
      downloads,
      latestAnnouncements,
      completedAttempts,
    ] = await Promise.all([
      prisma.material.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: { createdAt: 'desc' },
        take: 4,
        include: { category: { select: { name: true, slug: true } } },
      }),
      prisma.bookmark.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        include: {
          material: {
            include: { category: { select: { name: true, slug: true } } },
          },
        },
      }),
      prisma.download.findMany({
        where: { userId },
        orderBy: { downloadedAt: 'desc' },
        take: 10,
        include: {
          material: {
            select: { id: true, title: true, slug: true, pageCount: true, category: { select: { name: true } } },
          },
        },
      }),
      prisma.announcement.findMany({
        where: {
          status: 'PUBLISHED',
          publishDate: { lte: now },
          OR: [{ expiryDate: null }, { expiryDate: { gte: now } }],
        },
        orderBy: [{ isImportant: 'desc' }, { publishDate: 'desc' }],
        take: 4,
      }),
      prisma.quizAttempt.findMany({
        where: { userId, status: { in: ['SUBMITTED', 'AUTO_SUBMITTED'] } },
        orderBy: { submittedAt: 'desc' },
        include: {
          quiz: {
            select: { id: true, title: true, passingPercentage: true, category: { select: { name: true } } },
          },
        },
      }),
    ]);

    const totalQuizzesAttempted = completedAttempts.length;
    const averageScore =
      totalQuizzesAttempted > 0
        ? Number(
            (
              completedAttempts.reduce((acc, a) => acc + a.percentage, 0) / totalQuizzesAttempted
            ).toFixed(1)
          )
        : 0;
    const bestScore =
      totalQuizzesAttempted > 0
        ? Number(Math.max(...completedAttempts.map((a) => a.percentage)).toFixed(1))
        : 0;

    return res.json({
      stats: {
        totalQuizzesAttempted,
        averageScore,
        bestScore,
        savedCount: bookmarks.length,
        downloadCount: downloads.length,
      },
      recentMaterials: recentMaterials.map((m) => ({
        id: m.id,
        title: m.title,
        slug: m.slug,
        description: m.description,
        pageCount: m.pageCount,
        category: m.category,
        thumbnailUrl: m.thumbnailPath ? `/storage/${m.thumbnailPath}` : null,
        hasSample: Boolean(m.sampleFilePath),
        createdAt: m.createdAt,
      })),
      bookmarks: bookmarks.map((b) => ({
        id: b.id,
        materialId: b.materialId,
        createdAt: b.createdAt,
        material: {
          id: b.material.id,
          title: b.material.title,
          slug: b.material.slug,
          pageCount: b.material.pageCount,
          category: b.material.category,
          thumbnailUrl: b.material.thumbnailPath ? `/storage/${b.material.thumbnailPath}` : null,
        },
      })),
      downloads,
      latestAnnouncements,
      recentAttempts: completedAttempts.slice(0, 6),
    });
  } catch (err) {
    return next(err);
  }
}

export function getProfile(req, res) {
  return res.json({ user: req.user });
}

export async function updateProfile(req, res, next) {
  try {
    const data = profileUpdateSchema.parse(req.body);
    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        fullName: data.fullName,
        phone: data.phone || null,
        bio: data.bio || null,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        emailVerified: true,
        phone: true,
        bio: true,
        createdAt: true,
      },
    });
    return res.json({ message: 'Profile updated successfully.', user: updated });
  } catch (err) {
    return next(err);
  }
}

export async function listBookmarks(req, res, next) {
  try {
    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        material: {
          include: { category: { select: { name: true, slug: true } } },
        },
      },
    });
    return res.json({ bookmarks });
  } catch (err) {
    return next(err);
  }
}

export async function addBookmark(req, res, next) {
  try {
    const materialId = Number(req.body.materialId);
    if (!Number.isInteger(materialId)) {
      return res.status(400).json({ message: 'Invalid material ID.' });
    }

    const material = await prisma.material.findUnique({ where: { id: materialId } });
    if (!material || material.status !== 'PUBLISHED') {
      return res.status(404).json({ message: 'Material not found.' });
    }

    const bookmark = await prisma.bookmark.upsert({
      where: { userId_materialId: { userId: req.user.id, materialId } },
      update: {},
      create: { userId: req.user.id, materialId },
    });

    return res.status(201).json({ message: 'Material saved to bookmarks.', bookmark });
  } catch (err) {
    return next(err);
  }
}

export async function removeBookmark(req, res, next) {
  try {
    const idParam = Number(req.params.id);
    if (!Number.isInteger(idParam)) {
      return res.status(400).json({ message: 'Invalid ID.' });
    }

    // Allow deleting by materialId or bookmark.id for convenience
    await prisma.bookmark.deleteMany({
      where: {
        userId: req.user.id,
        OR: [{ materialId: idParam }, { id: idParam }],
      },
    });

    return res.json({ message: 'Bookmark removed.' });
  } catch (err) {
    return next(err);
  }
}

export async function listDownloads(req, res, next) {
  try {
    const downloads = await prisma.download.findMany({
      where: { userId: req.user.id },
      orderBy: { downloadedAt: 'desc' },
      take: 50,
      include: {
        material: {
          select: {
            id: true,
            title: true,
            slug: true,
            pageCount: true,
            category: { select: { name: true } },
          },
        },
      },
    });
    return res.json({ downloads });
  } catch (err) {
    return next(err);
  }
}

export async function listQuizHistory(req, res, next) {
  try {
    const attempts = await prisma.quizAttempt.findMany({
      where: { userId: req.user.id, status: { in: ['SUBMITTED', 'AUTO_SUBMITTED'] } },
      orderBy: { submittedAt: 'desc' },
      include: {
        quiz: {
          select: {
            id: true,
            title: true,
            passingPercentage: true,
            category: { select: { name: true } },
          },
        },
      },
    });
    return res.json({ attempts });
  } catch (err) {
    return next(err);
  }
}
