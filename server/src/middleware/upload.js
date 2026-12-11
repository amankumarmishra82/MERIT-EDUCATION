import multer from 'multer';
import { env } from '../config/env.js';

const maxPdfBytes = env.MAX_PDF_SIZE_MB * 1024 * 1024;

export const uploadMaterialFiles = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: maxPdfBytes,
    files: 3,
  },
}).fields([
  { name: 'originalPdf', maxCount: 1 },
  { name: 'samplePdf', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 },
]);

export const uploadSingleImage = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.MAX_IMAGE_SIZE_MB * 1024 * 1024,
    files: 1,
  },
}).single('image');
