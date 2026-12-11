import fs from 'fs';
import path from 'path';
import { env } from './config/env.js';
import { prisma } from './config/db.js';
import { createApp } from './app.js';

// Ensure storage directories exist on boot
const requiredDirs = [
  path.join(env.PRIVATE_STORAGE, 'pdfs'),
  path.join(env.PUBLIC_STORAGE, 'samples'),
  path.join(env.PUBLIC_STORAGE, 'thumbnails'),
  path.join(env.PUBLIC_STORAGE, 'uploads'),
];

for (const dir of requiredDirs) {
  fs.mkdirSync(dir, { recursive: true });
}

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`MERIT EDUCATION API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
});

async function shutdown(signal) {
  console.log(`\nReceived ${signal}. Closing server...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
