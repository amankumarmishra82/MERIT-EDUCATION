import { prisma } from '../config/db.js';

export async function listAnnouncements(req, res, next) {
  try {
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const search = String(req.query.search || '').trim();
    const importantOnly = req.query.important === 'true';

    const now = new Date();
    const where = {
      status: 'PUBLISHED',
      publishDate: { lte: now },
      OR: [{ expiryDate: null }, { expiryDate: { gte: now } }],
    };

    if (importantOnly) {
      where.isImportant = true;
    }

    if (search) {
      where.AND = [
        {
          OR: [{ title: { contains: search } }, { description: { contains: search } }],
        },
      ];
    }

    const announcements = await prisma.announcement.findMany({
      where,
      orderBy: [{ isImportant: 'desc' }, { publishDate: 'desc' }],
      take: limit,
      select: {
        id: true,
        title: true,
        description: true,
        isImportant: true,
        publishDate: true,
        expiryDate: true,
        createdAt: true,
      },
    });

    return res.json({ announcements });
  } catch (err) {
    return next(err);
  }
}

export async function getAnnouncementDetail(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: 'Invalid announcement ID.' });
    }

    const announcement = await prisma.announcement.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        isImportant: true,
        status: true,
        publishDate: true,
        expiryDate: true,
        createdAt: true,
      },
    });

    const isAdmin = req.user && (req.user.role === 'OWNER_ADMIN' || req.user.role === 'TEACHER_ADMIN');
    if (!announcement || (announcement.status !== 'PUBLISHED' && !isAdmin)) {
      return res.status(404).json({ message: 'Announcement not found.' });
    }

    return res.json({ announcement });
  } catch (err) {
    return next(err);
  }
}
