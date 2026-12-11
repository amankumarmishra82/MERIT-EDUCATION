# MERIT EDUCATION — Free English Learning & Educational Resource Platform

**Institute:** MERIT EDUCATION  
**Faculty Mentor:** Naval Sir  
**Tagline:** *Learn Today, Lead Tomorrow*  
**Address:** Shanti Nagar, Dumra, Sitamarhi, Bihar, India (Near SBI Bank)  
**Contact:** 7323939353

MERIT EDUCATION is a full-stack, 100% free English learning platform built with React, Vite, Tailwind CSS, Express.js, SQLite, and Prisma ORM. It provides free PDF study materials (with public sample previews and authenticated full PDF downloads), interactive timed MCQ quizzes with server-side scoring, educational announcements, a student learning dashboard, and a two-tier administrator panel (`OWNER_ADMIN` and `TEACHER_ADMIN`).

---

## Project Structure

```text
merit/
├── client/                 # React + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── components/     # Reusable Navbar, Footer, PdfViewer, Cards, ProtectedRoute
│   │   ├── contexts/       # AuthContext & SiteSettingsContext
│   │   ├── hooks/          # SEO metadata hook
│   │   ├── layouts/        # PublicLayout & AdminLayout
│   │   ├── pages/          # Public pages, Student Dashboard, Admin Panel
│   │   └── services/       # Cookie-authenticated API client
├── server/                 # Node.js + Express + Prisma + SQLite backend
│   ├── prisma/             # schema.prisma, migrations/, seed.js
│   ├── src/
│   │   ├── config/         # Environment & Prisma singleton
│   │   ├── controllers/    # Auth, Materials, Quizzes, Student, Admin, Settings
│   │   ├── middleware/     # JWT cookie auth, RBAC, CSRF, Multer, error handling
│   │   ├── routes/         # Modular Express routers + sitemap/robots SEO routes
│   │   ├── scripts/        # CLI first-admin initialization (`initAdmins.js`)
│   │   ├── services/       # Nodemailer SMTP + private/public file storage
│   │   └── validators/     # Zod request validation schemas
│   └── storage/            # Persistent disk storage (private/ never exposed statically)
└── deploy/                 # PM2 ecosystem, Nginx reverse proxy, SQLite backup script
```

---

## Local Development Guide

### 1. Prerequisites
- Node.js 20+ (tested on Node 24)
- npm

### 2. Install Dependencies
```bash
npm install --prefix client
npm install --prefix server
```

### 3. Configure Environment Variables
Copy `.env.example` to `server/.env` and customize values:
```bash
cp .env.example server/.env
```
Key variables:
- `DATABASE_URL="file:./dev.db"`
- `JWT_SECRET` and `COOKIE_SECRET` (set strong random strings)
- `COOKIE_SECURE=false` for local HTTP development (`true` behind HTTPS in production)
- `SMTP_*` (optional locally — when unset in development, verification and password-reset links are logged to the server console and shown as dev preview links)

### 4. Run Database Migrations & Initialize Administrators
```bash
# Apply Prisma migrations
npm run prisma:migrate

# Create the two initial administrators (Owner Admin & Teacher Admin) via secure CLI
npm run init-admins

# Seed default categories, institute settings, sample PDFs, quizzes, and notices
npm run prisma:seed
```
> Note: `init-admins` accepts interactive prompts or CLI flags (`--owner-name`, `--owner-email`, `--owner-password`, `--teacher-name`, `--teacher-email`, `--teacher-password`). Never commit credentials to Git.

### 5. Start Development Servers
Run backend and frontend in separate terminals:
```bash
# Terminal 1: Express API (http://localhost:5000)
npm run dev:server

# Terminal 2: Vite React client (http://localhost:5173)
npm run dev:client
```

---

## Two-Administrator Setup & Permissions

MERIT EDUCATION separates administrative responsibilities into two roles:

1. **Owner Admin (`OWNER_ADMIN`)**
   - Full management of PDFs, categories, quizzes, questions, announcements, students, and teacher profile.
   - **Exclusive access** to `/admin/settings` to edit institute settings, toggle student active status, create/remove administrators, and change admin roles.

2. **Teacher Admin (`TEACHER_ADMIN` — Naval Sir)**
   - Manage PDFs, sample previews, thumbnails, categories, quizzes, questions, announcements, and view student performance & download statistics.
   - Edit teacher profile (`/admin/teacher-profile`).
   - Cannot access Owner Admin role-management or institute settings APIs.

There is **no public admin registration endpoint**; public signups always receive the `STUDENT` role.

---

## VPS Deployment Guide (Ubuntu + Nginx + PM2 + Persistent Disk)

1. **Provision a VPS** with persistent SSD storage (avoid ephemeral serverless filesystems so SQLite and `server/storage/` persist across restarts).
2. **Install Node.js 20+, Nginx, PM2, and SQLite3**:
   ```bash
   sudo apt update && sudo apt install -y nginx sqlite3 certbot python3-certbot-nginx
   npm install -g pm2
   ```
3. **Clone & Install**:
   ```bash
   git clone <your-repo-url> /var/www/merit-education
   cd /var/www/merit-education
   npm ci --prefix client
   npm ci --prefix server --omit=dev
   ```
4. **Configure Production Environment**:
   Create `/var/www/merit-education/server/.env` from `.env.example`:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `CLIENT_URL=https://yourdomain.com`
   - `APP_URL=https://yourdomain.com`
   - `COOKIE_SECURE=true`
   - Strong random `JWT_SECRET` and `COOKIE_SECRET`
   - Production `SMTP_*` credentials for verification & password-reset emails
5. **Migrate, Initialize Admins, and Build Frontend**:
   ```bash
   npm --prefix server run prisma:deploy
   npm --prefix server run prisma:generate
   npm run init-admins
   npm run prisma:seed
   npm run build:client
   ```
6. **Start with PM2**:
   ```bash
   pm2 start deploy/ecosystem.config.cjs
   pm2 save
   pm2 startup
   ```

---

## Domain Connection & HTTPS Guide (Hostinger)

1. In your **Hostinger DNS Zone Editor**, create `A` records pointing `@` and `www` to your VPS public IPv4 address.
2. Copy `deploy/nginx.conf` to `/etc/nginx/sites-available/merit-education`, update `server_name` with your domain, and enable it:
   ```bash
   sudo ln -s /etc/nginx/sites-available/merit-education /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   ```
3. Issue a free Let's Encrypt SSL certificate with Certbot:
   ```bash
   sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
   ```
4. Ensure `COOKIE_SECURE=true` and `APP_URL=https://yourdomain.com` are set in `server/.env`, then restart PM2 (`pm2 restart merit-education-api`).

---

## Database Backup & Restore Guide

### Automated Backup
Make `deploy/backup-sqlite.sh` executable and schedule a daily cron job:
```bash
chmod +x /var/www/merit-education/deploy/backup-sqlite.sh
# Add to crontab (`crontab -e`):
0 2 * * * /var/www/merit-education/deploy/backup-sqlite.sh >> /var/log/merit-backup.log 2>&1
```

### Restore from Backup
```bash
pm2 stop merit-education-api
cp /var/backups/merit-education/db_YYYY-MM-DD_HH-MM-SS.sqlite /var/www/merit-education/server/prisma/dev.db
tar -xzf /var/backups/merit-education/storage_YYYY-MM-DD_HH-MM-SS.tar.gz -C /var/www/merit-education/server
pm2 start merit-education-api
```
