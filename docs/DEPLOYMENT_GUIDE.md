# Deployment Guide

**Platform:** Rishta Matrimonial  
**Updated:** 2026-12-29  

---

## Overview

This guide covers deploying Rishta to production. The recommended stack is:

| Component | Recommended Service |
|-----------|-------------------|
| Application hosting | Vercel (easiest) or any Node.js host |
| Database | Neon (PostgreSQL, serverless) or Supabase |
| File storage | Cloudflare R2 or AWS S3 |
| Email | Resend, SendGrid, or AWS SES |
| Payments | Razorpay |
| Cron | Vercel Cron, GitHub Actions, or cron.job |

---

## Prerequisites

- Node.js 20+
- PostgreSQL database (URL with SSL)
- S3-compatible object storage bucket
- SMTP or transactional email provider
- Domain name with SSL certificate

---

## Step 1: Prepare the Database

**Migrate from SQLite to PostgreSQL:**

```bash
# 1. Update DATABASE_URL in .env.local to your PostgreSQL connection string
DATABASE_URL="postgresql://user:password@host:5432/rishta_prod?sslmode=require"

# 2. Run migrations (creates all tables in the new database)
npx prisma migrate deploy

# 3. (Optional) Seed demo data
npx tsx prisma/seed.ts
```

If starting fresh without migrating from SQLite, run:
```bash
npx prisma db push    # Creates schema without migration history
```

---

## Step 2: Configure Environment Variables

Create `.env.local` (or set environment variables on your hosting platform):

```bash
# Required
DATABASE_URL="postgresql://..."
AUTH_SECRET="$(openssl rand -base64 32)"
NEXTAUTH_URL="https://your-domain.com"

# Email
EMAIL_PROVIDER="smtp"
SMTP_HOST="smtp.resend.com"
SMTP_PORT="465"
SMTP_SECURE="true"
SMTP_USER="resend"
SMTP_PASS="re_your_api_key"
EMAIL_FROM="Rishta <noreply@your-domain.com>"

# File Storage (Cloudflare R2 example)
STORAGE_PROVIDER="s3"
AWS_ACCESS_KEY_ID="your-r2-access-key"
AWS_SECRET_ACCESS_KEY="your-r2-secret-key"
AWS_REGION="auto"
AWS_S3_BUCKET="rishta-uploads"
S3_ENDPOINT="https://account-id.r2.cloudflarestorage.com"
S3_PUBLIC_URL="https://files.your-domain.com"

# Cron
CRON_SECRET="$(openssl rand -base64 32)"

# Payment (configure after legal review)
PAYMENT_PROVIDER="razorpay"
RAZORPAY_KEY_ID="rzp_live_..."
RAZORPAY_KEY_SECRET="..."
RAZORPAY_WEBHOOK_SECRET="..."
```

---

## Step 3: Deploy to Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Login and link
vercel login
vercel link

# Deploy to production
vercel --prod
```

Then:
1. Go to your Vercel project → Settings → Environment Variables
2. Add all variables from Step 2
3. Trigger a new deployment

### Vercel Cron Configuration

Add to `vercel.json` to automatically expire introductions daily:

```json
{
  "crons": [
    {
      "path": "/api/cron/expire-introductions",
      "schedule": "0 2 * * *"
    }
  ]
}
```

The cron endpoint uses `CRON_SECRET` for authentication. Vercel adds `Authorization: Bearer <CRON_SECRET>` automatically when you use their native cron feature.

---

## Step 4: Deploy to a VPS / Docker

### Build the Application

```bash
npm run build
npm start
```

Or use the included Dockerfile (create one if deploying to Docker):

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
ENV DATABASE_URL=$DATABASE_URL
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
EXPOSE 3000
CMD ["npm", "start"]
```

### Configure a Reverse Proxy (Nginx)

```nginx
server {
    listen 443 ssl;
    server_name your-domain.com;
    
    ssl_certificate /etc/ssl/your-domain.com.crt;
    ssl_certificate_key /etc/ssl/your-domain.com.key;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## Step 5: Post-Deployment Verification

Run these checks after every deployment:

```bash
# 1. Check health endpoint
curl https://your-domain.com/api/health

# 2. Verify database connectivity (should return 200)
# Health endpoint queries the DB

# 3. Test registration flow
# - Register a new account
# - Verify email arrives
# - Log in and create a profile

# 4. Test admin console
# - Log in as admin
# - Verify metrics on overview page

# 5. Test introduction expiry (dry run)
curl -X GET https://your-domain.com/api/cron/expire-introductions \
  -H "Authorization: Bearer $CRON_SECRET"
```

---

## Step 6: Configure Monitoring

### Error Tracking (Sentry)
```bash
npm install @sentry/nextjs
npx @sentry/wizard@latest -i nextjs
```

### Uptime Monitoring
Add `https://your-domain.com/api/health` to your uptime monitor (Better Uptime, UptimeRobot, etc.)

### Log Collection
Vercel provides log streaming natively. For VPS deployments, consider Grafana Loki or Datadog.

---

## Rollback Procedure

### Vercel
```bash
# List recent deployments
vercel ls

# Roll back to a specific deployment
vercel rollback <deployment-url>
```

### VPS / Docker
```bash
# Roll back to previous Docker image
docker tag rishta:previous rishta:latest
docker-compose up -d
```

---

## Database Backup

**PostgreSQL (automated):**
```bash
# Daily backup with pg_dump
pg_dump -h host -U user -d rishta_prod | gzip > backup-$(date +%Y%m%d).sql.gz

# Restore
gunzip -c backup.sql.gz | psql -h host -U user -d rishta_prod
```

Most managed PostgreSQL services (Neon, Supabase, Railway) provide automated backups.

---

## Security Checklist Before Go-Live

- [ ] `AUTH_SECRET` is a randomly generated 32+ byte value
- [ ] `CRON_SECRET` is a randomly generated secret
- [ ] Database connection uses SSL (`?sslmode=require`)
- [ ] `NODE_ENV=production` is set
- [ ] No `.env.local` file is committed to version control
- [ ] Admin account password has been changed from demo value
- [ ] SMTP credentials are for the production email account
- [ ] Razorpay is in live mode (not test mode)
- [ ] File upload bucket is not publicly listed (only specific files are public)
- [ ] Security headers are configured (see `next.config.js`)
- [ ] Indian legal counsel has reviewed and approved the DPDP compliance posture
