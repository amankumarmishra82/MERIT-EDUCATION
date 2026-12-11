import { prisma } from '../config/db.js';
import { AUTH_COOKIE_NAME, verifyAuthToken } from '../utils/security.js';

const UPLOAD_ROUTE_PATTERN =
  /^\/api\/admin\/(materials(\/\d+)?|teacher-profile|quizzes\/\d+\/questions|questions\/\d+)$/;

export async function attachUser(req, _res, next) {
  try {
    let token = req.cookies?.[AUTH_COOKIE_NAME];
    let usingUploadBearer = false;

    if (!token) {
      const authHeader = req.get('authorization') || '';
      if (authHeader.startsWith('Bearer ') && UPLOAD_ROUTE_PATTERN.test(req.path)) {
        token = authHeader.slice(7).trim();
        usingUploadBearer = true;
      }
    }

    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = verifyAuthToken(token);
    if (usingUploadBearer && decoded.purpose !== 'admin-upload') {
      req.user = null;
      return next();
    }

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
