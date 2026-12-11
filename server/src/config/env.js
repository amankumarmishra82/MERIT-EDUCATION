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

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT) || 5000,
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  APP_URL: process.env.APP_URL || process.env.CLIENT_URL || 'http://localhost:5173',
  JWT_SECRET:
    process.env.JWT_SECRET || 'merit_dev_only_jwt_secret_replace_before_production_deployment',
  COOKIE_SECRET:
    process.env.COOKIE_SECRET || 'merit_dev_only_cookie_secret_replace_before_production',
  COOKIE_SECURE: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production',
  SMTP_HOST: process.env.SMTP_HOST || '',
  SMTP_PORT: Number(process.env.SMTP_PORT) || 587,
  SMTP_SECURE: process.env.SMTP_SECURE === 'true',
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  SMTP_FROM: process.env.SMTP_FROM || 'Merit Education <no-reply@meriteducation.in>',
  MAX_PDF_SIZE_MB: Number(process.env.MAX_PDF_SIZE_MB) || 20,
  MAX_IMAGE_SIZE_MB: Number(process.env.MAX_IMAGE_SIZE_MB) || 5,
  STORAGE_ROOT: path.join(serverRoot, 'storage'),
  PRIVATE_STORAGE: path.join(serverRoot, 'storage', 'private'),
  PUBLIC_STORAGE: path.join(serverRoot, 'storage', 'public'),
};
