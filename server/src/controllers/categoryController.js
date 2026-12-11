import { prisma } from '../config/db.js';
import { slugify } from '../utils/security.js';
import { categorySchema } from '../validators/schemas.js';

export async function listCategories(req, res, next) {
  try {
    const type = req.query.type;
    const where = {};
    if (type === 'MATERIAL') {
      where.type = { in: ['MATERIAL', 'BOTH'] };
    } else if (type === 'QUIZ') {
      where.type = { in: ['QUIZ', 'BOTH'] };
    }

    const categories = await prisma.category.findMany({
      where,
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { materials: true, quizzes: true },
        },
      },
    });

    return res.json({ categories });
  } catch (err) {
    return next(err);
  }
}

export async function createCategory(req, res, next) {
  try {
    const data = categorySchema.parse(req.body);
    const baseSlug = slugify(data.name) || 'category';
    let slug = baseSlug;
    let counter = 1;
    while (await prisma.category.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`;
    }

    const category = await prisma.category.create({
      data: {
        name: data.name,
        slug,
        description: data.description || null,
        type: data.type,
      },
    });

    return res.status(201).json({ message: 'Category created.', category });
  } catch (err) {
    return next(err);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = categorySchema.parse(req.body);

    const category = await prisma.category.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description || null,
        type: data.type,
      },
    });

    return res.json({ message: 'Category updated.', category });
  } catch (err) {
    return next(err);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    const id = Number(req.params.id);
    const counts = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { materials: true, quizzes: true } } },
    });

    if (!counts) {
      return res.status(404).json({ message: 'Category not found.' });
    }
    if (counts._count.materials > 0 || counts._count.quizzes > 0) {
      return res.status(400).json({
        message: 'Cannot delete category while materials or quizzes are assigned to it.',
      });
    }

    await prisma.category.delete({ where: { id } });
    return res.json({ message: 'Category deleted.' });
  } catch (err) {
    return next(err);
  }
}
