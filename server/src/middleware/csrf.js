import { env } from '../config/env.js';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function csrfProtection(req, res, next) {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return next();
  }

  // Verify Origin / Referer if provided
  const origin = req.get('origin');
  const allowedOrigins = new Set([
    env.CLIENT_URL,
    env.APP_URL,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:5174',
    'http://127.0.0.1:5174',
    `http://localhost:${env.PORT}`,
    `http://127.0.0.1:${env.PORT}`,
  ]);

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
