import { prisma } from '../config/db.js';
import { AUTH_COOKIE_NAME, verifyAuthToken } from '../utils/security.js';

export async function attachUser(req, _res, next) {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = verifyAuthToken(token);
    const user = await prisma.user.findUnique({
      where: { id: Number(decoded.sub) },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        emailVerified: true,
        isActive: true,
        phone: true,
        bio: true,
        createdAt: true,
      },
    });

    if (!user || !user.isActive) {
      req.user = null;
      return next();
    }

    req.user = user;
    return next();
  } catch {
    req.user = null;
    return next();
  }
}

export function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required. Please log in.' });
  }
  return next();
}

export function requireRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission to perform this action.' });
    }
    return next();
  };
}

export const requireAdmin = requireRoles('OWNER_ADMIN', 'TEACHER_ADMIN');
export const requireOwnerAdmin = requireRoles('OWNER_ADMIN');
