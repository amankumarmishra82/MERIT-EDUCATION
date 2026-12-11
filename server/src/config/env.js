import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const serverRoot = path.resolve(__dirname, '../..');
const repoRoot = path.resolve(serverRoot, '..');

// Load server/.env first if present, otherwise root .env
const serverEnvPath = path.join(serverRoot, '.env');
const rootEnvPath = path.join(repoRoot, '.env');

if (fs.existsSync(serverEnvPath)) {
  dotenv.config({ path: serverEnvPath });
} else if (fs.existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath });
} else {
  dotenv.config();
}

const storageRoot = process.env.STORAGE_ROOT
  ? path.resolve(process.env.STORAGE_ROOT)
  : path.join(serverRoot, 'storage');

const clientUrls = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((u) => u.trim())
  .filter(Boolean);

const port = Number(process.env.PORT) || 5000;
const appUrl = process.env.APP_URL || clientUrls[0] || 'http://localhost:5173';

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: port,
  CLIENT_URL: clientUrls[0] || 'http://localhost:5173',
  APP_URL: appUrl,
  ALLOWED_ORIGINS: Array.from(
    new Set([
      ...clientUrls,
      appUrl,
      'https://easyenglish-edu.vercel.app',
      'https://merit-education-ten.vercel.app',
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      'http://localhost:5174',
      'http://127.0.0.1:5174',
      `http://localhost:${port}`,
      `http://127.0.0.1:${port}`,
    ])
  ),
  JWT_SECRET:
    process.env.JWT_SECRET || 'easyenglish_dev_only_jwt_secret_replace_before_production_deployment',
  COOKIE_SECRET:
    process.env.COOKIE_SECRET || 'easyenglish_dev_only_cookie_secret_replace_before_production',
  COOKIE_SECURE: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production',
  COOKIE_SAMESITE: process.env.COOKIE_SAMESITE || 'lax',
  SMTP_HOST: process.env.SMTP_HOST || '',
  SMTP_PORT: Number(process.env.SMTP_PORT) || 587,
  SMTP_SECURE: process.env.SMTP_SECURE === 'true',
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  SMTP_FROM: process.env.SMTP_FROM || 'EasyEnglish <no-reply@easyenglish.in>',
  MAX_PDF_SIZE_MB: Number(process.env.MAX_PDF_SIZE_MB) || 20,
  MAX_IMAGE_SIZE_MB: Number(process.env.MAX_IMAGE_SIZE_MB) || 5,
  STORAGE_ROOT: storageRoot,
  PRIVATE_STORAGE: path.join(storageRoot, 'private'),
  PUBLIC_STORAGE: path.join(storageRoot, 'public'),
};
