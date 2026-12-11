import { Router } from 'express';
import { prisma } from '../config/db.js';
import { env } from '../config/env.js';

const router = Router();

router.get('/robots.txt', (_req, res) => {
  const baseUrl = env.APP_URL.replace(/\/$/, '');
  res.type('text/plain').send(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /dashboard',
      'Disallow: /api',
      'Disallow: /storage/private',
      `Sitemap: ${baseUrl}/sitemap.xml`,
    ].join('\n')
  );
});

router.get('/sitemap.xml', async (_req, res, next) => {
  try {
    const baseUrl = env.APP_URL.replace(/\/$/, '');
    const staticPaths = [
      '/',
      '/about',
      '/materials',
      '/quizzes',
      '/updates',
      '/contact',
      '/privacy-policy',
      '/terms',
    ];

    const [materials, announcements] = await Promise.all([
      prisma.material.findMany({
        where: { status: 'PUBLISHED' },
        select: { slug: true, updatedAt: true },
      }),
      prisma.announcement.findMany({
        where: { status: 'PUBLISHED' },
        select: { id: true, updatedAt: true },
      }),
    ]);

    const urls = [
      ...staticPaths.map((p) => `<url><loc>${baseUrl}${p}</loc></url>`),
      ...materials.map(
        (m) =>
          `<url><loc>${baseUrl}/materials/${m.slug}</loc><lastmod>${m.updatedAt.toISOString()}</lastmod></url>`
      ),
      ...announcements.map(
        (a) =>
          `<url><loc>${baseUrl}/updates/${a.id}</loc><lastmod>${a.updatedAt.toISOString()}</lastmod></url>`
      ),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;

    res.type('application/xml').send(xml);
  } catch (err) {
    next(err);
  }
});

export default router;
