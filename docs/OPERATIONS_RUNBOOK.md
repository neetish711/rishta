# Operations Runbook

**Platform:** Rishta Matrimonial  
**Updated:** 2026-12-29  

This runbook documents routine operational procedures for the Rishta platform.

---

## Daily Operations Checklist

- [ ] Check uptime monitor — `/api/health` should return `200`
- [ ] Review error tracking (Sentry) for new errors
- [ ] Check pending report queue (`/dashboard/admin/reports`)
- [ ] Confirm introduction expiry cron ran (`/api/cron/expire-introductions` dry-run)
- [ ] Review new matchmaker applications (`/dashboard/admin/matchmakers`)

---

## Health Check

```bash
# Check API health
curl https://your-domain.com/api/health

# Expected response:
{ "status": "ok", "timestamp": "...", "db": "connected" }
```

If `db: "error"` is returned, the database is unreachable. See "Database Recovery" below.

---

## Introduction Expiry Cron

The cron job expires introductions that have passed their expiry date. It must be called daily.

### Manual Run
```bash
# Dry run (count only, no changes)
curl -X GET https://your-domain.com/api/cron/expire-introductions \
  -H "Authorization: Bearer $CRON_SECRET"

# Execute expiry
curl -X POST https://your-domain.com/api/cron/expire-introductions \
  -H "Authorization: Bearer $CRON_SECRET"

# Expected response:
{ "expired": 3, "ids": ["..."], "message": "3 introductions expired." }
```

### Automated (Vercel Cron)
Add to `vercel.json`:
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

---

## Pruning Rate Limit Entries

Old rate limit entries accumulate in the `RateLimitEntry` table. Run this monthly:

```sql
-- PostgreSQL — delete all expired entries
DELETE FROM rate_limit_entries WHERE reset_at < NOW();
```

Or via the Prisma client:
```typescript
await db.rateLimitEntry.deleteMany({
  where: { resetAt: { lt: new Date() } }
});
```

The `pruneExpiredRateLimits()` function in `lib/rate-limit.ts` can be called from a scheduled endpoint.

---

## Database Backup (PostgreSQL)

```bash
# Full backup
pg_dump -h $DB_HOST -U $DB_USER -d rishta_prod \
  --no-owner --no-acl | gzip > backup-$(date +%Y%m%d-%H%M%S).sql.gz

# Restore from backup
gunzip -c backup.sql.gz | psql -h $DB_HOST -U $DB_USER -d rishta_prod

# Test restore to separate DB
createdb rishta_restore
gunzip -c backup.sql.gz | psql -h $DB_HOST -U $DB_USER -d rishta_restore
```

---

## User Account Actions

### Suspend a User Account
1. Log in as admin
2. Go to `/dashboard/admin/users`
3. Find the user, click their name
4. Use the suspend action (or directly update in DB if no UI action exists)

Via database:
```sql
UPDATE users SET is_active = false WHERE email = 'user@example.com';
-- Also suspend their profiles:
UPDATE matrimonial_profiles SET status = 'SUSPENDED' WHERE owner_id = (SELECT id FROM users WHERE email = 'user@example.com');
```

### Reset a User's Password
If SMTP is configured, users can self-serve via `/forgot-password`.

Emergency admin reset via database:
```bash
# Generate a new bcrypt hash (cost 12)
node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('TempPass1@', 12).then(h => console.log(h))"

# Update in database
UPDATE users SET password_hash = '$2b$12$...' WHERE email = 'user@example.com';
```

### Process an Account Deletion Request
If a user cannot delete their own account (account locked, etc.):

1. Verify identity of the requester
2. Create an audit log entry
3. Run the account deletion via API or directly:

```sql
-- Soft delete (preserves anonymous data)
UPDATE users SET 
  is_active = false,
  email = 'deleted_' || id || '@deleted.rishta',
  name = 'Deleted User',
  phone = NULL,
  password_hash = 'DELETED'
WHERE id = 'USER_ID';

UPDATE matrimonial_profiles SET status = 'INACTIVE' WHERE owner_id = 'USER_ID';
```

The proper account deletion uses the API endpoint `DELETE /api/account/delete` which cascades correctly.

---

## Granting / Revoking Admin Access

### Grant Admin
```sql
INSERT INTO user_roles (id, user_id, role, granted_by, is_active, created_at)
VALUES (gen_random_uuid(), 'USER_ID', 'PLATFORM_ADMIN', 'CURRENT_ADMIN_ID', true, now());
```

### Revoke Admin
```sql
UPDATE user_roles SET is_active = false
WHERE user_id = 'USER_ID' AND role = 'PLATFORM_ADMIN';
```

User must log out and back in for the change to take effect.

---

## Approving a Matchmaker Application

1. Log in as admin
2. Go to `/dashboard/admin/matchmakers`
3. Find the pending application
4. Click "Approve" — the matchmaker receives an in-app notification
5. Their status changes to `ACTIVE` and they can access the matchmaker hub

---

## Database Recovery

If `db: "error"` is returned from the health check:

1. **Check database server** — Verify PostgreSQL is running and accepting connections
2. **Check `DATABASE_URL`** — Confirm the connection string is correct and the password hasn't rotated
3. **Check SSL** — PostgreSQL may require `?sslmode=require` in the connection string
4. **Check connection pool** — If using PgBouncer or Prisma connection pooling, check pool limits
5. **Restart application** — A simple restart resolves transient connection errors
6. **Check disk space** — Full disk on the database server causes connection failures

---

## Rotating Secrets

### Rotate `AUTH_SECRET`
⚠️ Rotating this secret will invalidate ALL active sessions — all users will be logged out.

```bash
# Generate new secret
openssl rand -base64 32

# Update in production environment
# Vercel: Dashboard → Project → Settings → Environment Variables
# Then: Trigger a new deployment
```

### Rotate `CRON_SECRET`
```bash
openssl rand -base64 32
# Update CRON_SECRET in environment variables
# Update any external schedulers that call the cron endpoint
```

---

## Incident Response

### Security Incident (Suspected Breach)
1. Take the application offline immediately (set maintenance mode or stop the service)
2. Rotate all secrets (`AUTH_SECRET`, `CRON_SECRET`, database password, Razorpay keys)
3. Review the audit log for suspicious activity
4. Notify affected users per DPDP Act requirements
5. Contact your Indian legal counsel

### Data Request from Law Enforcement
1. Do not comply without written legal process served through proper channels
2. Consult legal counsel before disclosing any data
3. Document all requests in the audit log

### DPDP Data Subject Request
Under the Digital Personal Data Protection Act 2023, users may request:
- **Data portability** — Fulfilled via `/api/account/export` (self-service)
- **Erasure** — Fulfilled via `/api/account/delete` (self-service) or manual admin deletion
- **Correction** — Users edit their own profiles; admin can update via admin console

All requests must be processed within the timeframes specified by the DPDP Act (consult legal counsel for exact timelines).
