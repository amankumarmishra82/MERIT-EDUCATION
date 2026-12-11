import fsSync from 'fs';
import { prisma } from '../config/db.js';
import { env } from '../config/env.js';
import { resolveSafeStoragePath } from '../services/fileService.js';

function formatPublicMaterial(m) {
  return {
    id: m.id,
    title: m.title,
    slug: m.slug,
    description: m.description,
    categoryId: m.categoryId,
    category: m.category ? { id: m.category.id, name: m.category.name, slug: m.category.slug } : null,
    thumbnailUrl: m.thumbnailPath ? `/storage/${m.thumbnailPath}` : null,
    hasSample: Boolean(m.sampleFilePath),
    pageCount: m.pageCount,
    fileSizeBytes: m.fileSizeBytes,
    status: m.status,
    uploaderName: m.uploader?.fullName || 'Merit Education',
    downloadCount: m._count?.downloads ?? 0,
    createdAt: m.createdAt,
    updatedAt: m.updatedAt,
  };
}

export async function listMaterials(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
    const search = String(req.query.search || '').trim();
    const categorySlug = String(req.query.category || '').trim();
    const sort = String(req.query.sort || 'newest');

    const where = {
      status: 'PUBLISHED',
    };

    if (categorySlug) {
      where.category = { slug: categorySlug };
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }

    let orderBy = { createdAt: 'desc' };
    if (sort === 'oldest') orderBy = { createdAt: 'asc' };
    else if (sort === 'title') orderBy = { title: 'asc' };
    else if (sort === 'popular') orderBy = { downloads: { _count: 'desc' } };

    const [total, items] = await Promise.all([
      prisma.material.count({ where }),
      prisma.material.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: true,
          uploader: { select: { fullName: true } },
          _count: { select: { downloads: true } },
        },
      }),
    ]);

    return res.json({
      materials: items.map(formatPublicMaterial),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMaterialDetail(req, res, next) {
  try {
    const idOrSlug = req.params.id;
    const isNumeric = /^\d+$/.test(idOrSlug);

    const material = await prisma.material.findUnique({
      where: isNumeric ? { id: Number(idOrSlug) } : { slug: idOrSlug },
      include: {
        category: true,
        uploader: { select: { fullName: true } },
        _count: { select: { downloads: true } },
      },
    });

    const isAdmin = req.user && (req.user.role === 'OWNER_ADMIN' || req.user.role === 'TEACHER_ADMIN');
    if (!material || (material.status !== 'PUBLISHED' && !isAdmin)) {
      return res.status(404).json({ message: 'Study material not found.' });
    }

    let isBookmarked = false;
    if (req.user) {
      const bm = await prisma.bookmark.findUnique({
        where: { userId_materialId: { userId: req.user.id, materialId: material.id } },
      });
      isBookmarked = Boolean(bm);
    }

    return res.json({
      material: formatPublicMaterial(material),
      isBookmarked,
    });
  } catch (err) {
    return next(err);
  }
}

export async function streamSamplePdf(req, res, next) {
  try {
    const materialId = Number(req.params.id);
    if (!Number.isInteger(materialId)) {
      return res.status(400).json({ message: 'Invalid material ID.' });
    }

    const material = await prisma.material.findUnique({ where: { id: materialId } });
    const isAdmin = req.user && (req.user.role === 'OWNER_ADMIN' || req.user.role === 'TEACHER_ADMIN');

    if (!material || (material.status !== 'PUBLISHED' && !isAdmin)) {
      return res.status(404).json({ message: 'Study material not found.' });
    }

    if (!material.sampleFilePath) {
      return res.status(404).json({ message: 'No sample preview is available for this material.' });
    }

    const fullPath = resolveSafeStoragePath(env.PUBLIC_STORAGE, material.sampleFilePath);
    if (!fullPath || !fsSync.existsSync(fullPath)) {
      return res.status(404).json({ message: 'Sample PDF file could not be found.' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${material.slug}-sample.pdf"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');

    return fsSync.createReadStream(fullPath).pipe(res);
  } catch (err) {
    return next(err);
  }
}

export async function streamFullPdf(req, res, next) {
  try {
    const materialId = Number(req.params.id);
    if (!Number.isInteger(materialId)) {
      return res.status(400).json({ message: 'Invalid material ID.' });
    }

    const material = await prisma.material.findUnique({ where: { id: materialId } });
    const isAdmin = req.user.role === 'OWNER_ADMIN' || req.user.role === 'TEACHER_ADMIN';

    if (!material || (material.status !== 'PUBLISHED' && !isAdmin)) {
      return res.status(404).json({ message: 'Study material not found.' });
    }

    const fullPath = resolveSafeStoragePath(env.PRIVATE_STORAGE, material.originalFilePath);
    if (!fullPath || !fsSync.existsSync(fullPath)) {
      return res.status(404).json({ message: 'Original PDF file could not be found.' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${material.slug}.pdf"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, no-store');

    return fsSync.createReadStream(fullPath).pipe(res);
  } catch (err) {
    return next(err);
  }
}

export async function downloadFullPdf(req, res, next) {
  try {
    const materialId = Number(req.params.id);
    if (!Number.isInteger(materialId)) {
      return res.status(400).json({ message: 'Invalid material ID.' });
    }

    const material = await prisma.material.findUnique({ where: { id: materialId } });
    const isAdmin = req.user.role === 'OWNER_ADMIN' || req.user.role === 'TEACHER_ADMIN';

    if (!material || (material.status !== 'PUBLISHED' && !isAdmin)) {
      return res.status(404).json({ message: 'Study material not found.' });
    }

    const fullPath = resolveSafeStoragePath(env.PRIVATE_STORAGE, material.originalFilePath);
    if (!fullPath || !fsSync.existsSync(fullPath)) {
      return res.status(404).json({ message: 'PDF file could not be found.' });
    }

    await prisma.download.create({
      data: {
        userId: req.user.id,
        materialId: material.id,
      },
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${material.slug}.pdf"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, no-store');

    return fsSync.createReadStream(fullPath).pipe(res);
  } catch (err) {
    return next(err);
  }
}
