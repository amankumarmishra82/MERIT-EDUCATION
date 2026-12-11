import multer from 'multer';
import { ZodError } from 'zod';
import { env } from '../config/env.js';

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: err.errors[0]?.message || 'Invalid input data.',
      errors: err.errors,
    });
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        message: `Uploaded file exceeds the maximum allowed size (${env.MAX_PDF_SIZE_MB} MB for PDFs).`,
      });
    }
    return res.status(400).json({ message: err.message || 'File upload failed.' });
  }

  if (err && err.code === 'P2002') {
    return res.status(409).json({ message: 'A record with this unique value already exists.' });
  }

  if (err && err.code === 'P2025') {
    return res.status(404).json({ message: 'Requested record was not found.' });
  }

  const status = err.status || 500;
  const message =
    status < 500 || env.NODE_ENV !== 'production'
      ? err.message || 'Internal server error.'
      : 'An unexpected server error occurred.';

  if (status >= 500) {
    console.error('[Server Error]', err);
  }

  return res.status(status).json({ message });
}
