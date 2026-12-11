import fs from 'fs/promises';
import fsSync from 'fs';
import path from 'path';
import crypto from 'crypto';
import { PDFDocument } from 'pdf-lib';
import { env } from '../config/env.js';
import { detectImageExtension, isValidPdfBuffer, slugify } from '../utils/security.js';

function randomSuffix() {
  return crypto.randomBytes(6).toString('hex');
}

export function resolveSafeStoragePath(baseDir, relativePath) {
  if (!relativePath) return null;
  const normalized = path.normalize(relativePath).replace(/^(\.\.(\/|\\|$))+/, '');
  const fullPath = path.resolve(baseDir, normalized);
  if (!fullPath.startsWith(path.resolve(baseDir))) {
    return null;
  }
  return fullPath;
}

export async function savePrivatePdf(file, categorySlug = 'other-materials') {
  if (!file || !file.buffer) {
    throw Object.assign(new Error('PDF file is required.'), { status: 400 });
  }
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (ext !== '.pdf' || file.mimetype !== 'application/pdf' || !isValidPdfBuffer(file.buffer)) {
    throw Object.assign(new Error('Invalid file. Please upload a valid PDF document.'), {
      status: 400,
    });
  }

  let pageCount = 1;
  try {
    const pdfDoc = await PDFDocument.load(file.buffer, { ignoreEncryption: true });
    pageCount = Math.max(1, pdfDoc.getPageCount());
  } catch {
    pageCount = 1;
  }

  const safeFolder = slugify(categorySlug) || 'general';
  const dir = path.join(env.PRIVATE_STORAGE, 'pdfs', safeFolder);
  await fs.mkdir(dir, { recursive: true });

  const baseName = slugify(path.basename(file.originalname, '.pdf')) || 'study-material';
  const fileName = `${baseName}-${Date.now()}-${randomSuffix()}.pdf`;
  const relativePath = path.posix.join('pdfs', safeFolder, fileName);
  const fullPath = path.join(env.PRIVATE_STORAGE, relativePath);

  await fs.writeFile(fullPath, file.buffer);

  return {
    relativePath,
    pageCount,
    fileSizeBytes: file.buffer.length,
  };
}

export async function savePublicSamplePdf(file) {
  if (!file || !file.buffer) return null;
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (ext !== '.pdf' || file.mimetype !== 'application/pdf' || !isValidPdfBuffer(file.buffer)) {
    throw Object.assign(new Error('Sample file must be a valid PDF document.'), { status: 400 });
  }

  const dir = path.join(env.PUBLIC_STORAGE, 'samples');
  await fs.mkdir(dir, { recursive: true });

  const baseName = slugify(path.basename(file.originalname, '.pdf')) || 'sample';
  const fileName = `${baseName}-${Date.now()}-${randomSuffix()}.pdf`;
  const relativePath = path.posix.join('samples', fileName);
  const fullPath = path.join(env.PUBLIC_STORAGE, relativePath);

  await fs.writeFile(fullPath, file.buffer);
  return relativePath;
}

export async function savePublicImage(file, subfolder = 'thumbnails') {
  if (!file || !file.buffer) return null;
  const detectedExt = detectImageExtension(file.buffer);
  if (!detectedExt) {
    throw Object.assign(new Error('Invalid image file. Only JPG, PNG, and WEBP are allowed.'), {
      status: 400,
    });
  }

  const safeFolder = subfolder === 'uploads' ? 'uploads' : 'thumbnails';
  const dir = path.join(env.PUBLIC_STORAGE, safeFolder);
  await fs.mkdir(dir, { recursive: true });

  const fileName = `img-${Date.now()}-${randomSuffix()}${detectedExt}`;
  const relativePath = path.posix.join(safeFolder, fileName);
  const fullPath = path.join(env.PUBLIC_STORAGE, relativePath);

  await fs.writeFile(fullPath, file.buffer);
  return relativePath;
}

export async function deleteStoredFile(baseDir, relativePath) {
  if (!relativePath) return;
  const fullPath = resolveSafeStoragePath(baseDir, relativePath);
  if (fullPath && fsSync.existsSync(fullPath)) {
    await fs.unlink(fullPath).catch(() => {});
  }
}
