#!/bin/sh
set -e

echo "Running Prisma db push..."
npx prisma db push --skip-generate
echo "Prisma schema synced."

exec node server.js
