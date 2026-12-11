#!/usr/bin/env bash
set -euo pipefail

# SQLite + Storage Backup Script for MERIT EDUCATION VPS
APP_DIR="${APP_DIR:-/var/www/merit-education}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/merit-education}"
DATE=$(date +"%Y-%m-%d_%H-%M-%S")

mkdir -p "$BACKUP_DIR"

# Safe online SQLite backup using sqlite3 .backup
if command -v sqlite3 >/dev/null 2>&1; then
  sqlite3 "$APP_DIR/server/prisma/dev.db" ".backup '$BACKUP_DIR/db_$DATE.sqlite'"
else
  cp "$APP_DIR/server/prisma/dev.db" "$BACKUP_DIR/db_$DATE.sqlite"
fi

# Archive uploaded PDFs and public assets
tar -czf "$BACKUP_DIR/storage_$DATE.tar.gz" -C "$APP_DIR/server" storage

# Retain backups for 14 days
find "$BACKUP_DIR" -type f -mtime +14 -delete

echo "Backup completed: $BACKUP_DIR/db_$DATE.sqlite and storage_$DATE.tar.gz"
