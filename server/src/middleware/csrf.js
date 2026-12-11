import { env } from '../config/env.js';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function csrfProtection(req, res, next) {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return next();
  }

  // Verify Origin if provided
  const origin = req.get('origin');
  const allowedOrigins = new Set(env.ALLOWED_ORIGINS);

  if (origin && !allowedOrigins.has(origin)) {
    return res.status(403).json({ message: 'Cross-origin request blocked.' });
  }

  // Require custom header for browser-originated requests
  const xRequestedWith = req.get('x-requested-with');
  if (origin && xRequestedWith !== 'XMLHttpRequest') {
    return res.status(403).json({ message: 'Invalid CSRF verification header.' });
  }

  return next();
}
