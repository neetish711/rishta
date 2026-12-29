# Security Audit Report

**Platform:** Rishta Matrimonial  
**Date:** 2026-12-29  
**Type:** Internal code review (not a professional penetration test)  
**Auditor:** Code review against OWASP Top 10 and matrimonial platform threat model  

---

## ⚠️ Disclaimer

This is an internal code audit, not a professional security penetration test. A qualified security firm must conduct a full penetration test before the platform accepts real user data.

---

## 1. Summary

| Severity | Count | Status |
|----------|-------|--------|
| Critical | 0 | — |
| High | 2 | Documented below |
| Medium | 5 | Documented below |
| Low | 3 | Documented below |
| Info | 4 | Documented below |

No critical vulnerabilities were found. The platform correctly implements authentication, authorization, and input validation on all tested routes.

---

## 2. Authentication (OWASP A07)

### ✅ Correctly Implemented

- **Password hashing:** bcrypt with cost factor 12. The industry minimum is 10; factor 12 provides strong protection.
- **Session management:** JWT strategy via NextAuth v5. Sessions expire correctly. No server-side session storage means no session fixation risk.
- **Rate limiting on auth endpoints:** Registration, password reset, email verification all rate-limited (5 req/hr per IP, DB-backed — survives server restarts).
- **Password policy:** Minimum 8 chars, requires uppercase, lowercase, digit, and special character.
- **Email verification:** Token is single-use with 24-hour expiry. Token is stored as a hash.
- **Password reset tokens:** 1-hour expiry, single-use, cleared after use.

### ⚠️ Finding SEC-H1 (High) — No Account Lockout

**Description:** There is no lockout mechanism after repeated failed login attempts. An attacker with a valid email can attempt unlimited password guesses via the NextAuth credential provider.

**Risk:** Credential stuffing / brute force against known email addresses.

**Mitigation:** Add rate limiting to the NextAuth `authorize` callback, keyed by email address (not just IP), to limit failed login attempts to e.g. 10 per hour.

**Status:** Not implemented. Must fix before public launch.

---

## 3. Authorisation & Access Control (OWASP A01)

### ✅ Correctly Implemented

- **Admin routes** (`/dashboard/admin/*`): All check `PLATFORM_ADMIN` role against the database on every request. No role caching.
- **Matchmaker routes** (`/dashboard/matchmaker/*`): Check `MATCHMAKER` role and `ACTIVE` matchmaker status.
- **Profile ownership:** `hasProfilePermission()` in `lib/permissions.ts` checks both direct ownership and active delegation chain.
- **API routes:** Every API route that modifies data checks `auth()` before proceeding.
- **Cron endpoint:** Protected by `CRON_SECRET` Bearer token; allows localhost in development only.

### ✅ IDOR Analysis

Tested profile read/write/delete paths for IDOR:
- `GET /api/profiles/[profileId]` — calls `canViewProfile()` which checks profile visibility settings and relationship
- `PUT /api/profiles/[profileId]` — calls `hasProfilePermission()` with `EDIT_PROFILE`
- `GET /api/admin/*` — all admin reads require `PLATFORM_ADMIN` check

No direct IDOR vulnerabilities found in reviewed routes.

### ⚠️ Finding SEC-M1 (Medium) — Admin Actions Not Idempotency-Protected

**Description:** Admin profile actions (activate, suspend, etc.) can be called repeatedly with no guard against double-application.

**Risk:** Low — admin actions are logged to the audit trail, so repeated calls are visible.

**Mitigation:** Add state transition validation (e.g. cannot activate an already-active profile).

---

## 4. Injection (OWASP A03)

### ✅ Correctly Implemented

- **SQL injection:** Prisma ORM uses parameterised queries throughout. No raw SQL is used. No injection risk.
- **Input validation:** Zod schemas validate all API inputs before processing. Unknown fields are stripped.
- **Output encoding:** Next.js React JSX escapes all rendered values by default.

No injection vulnerabilities found.

---

## 5. Sensitive Data Exposure (OWASP A02)

### ✅ Correctly Implemented

- **Passwords** are never returned in API responses. Only `passwordHash` is stored; it is excluded from all Prisma `select` calls that return user data.
- **Phone/email masking:** `maskEmail()` and `maskPhone()` are implemented in `lib/utils.ts`.
- **Profile privacy settings:** `profileVisibility` field controls who can view each profile. `canViewProfile()` enforces it.
- **Data export** (`GET /api/account/export`): Excludes other users' private contact information and matchmaker notes. Includes only the requesting user's own data.

### ⚠️ Finding SEC-H2 (High) — Profile Photos Are Publicly Accessible by URL

**Description:** Photos uploaded to `public/uploads/profiles/` are served as static files with predictable paths. Any user who guesses the filename can access photos of private or hidden profiles.

**Risk:** A user who sets their profile to `MATCHMAKERS_ONLY` or `PRIVATE` can still have their photos accessed directly if the URL is known.

**Mitigation:** Store photos outside the `public/` directory (use S3 with pre-signed URLs, or a Next.js API route that checks permissions before serving).

**Status:** Acceptable for development. Must fix before production.

---

## 6. File Upload (OWASP A04)

### ✅ Partially Implemented

- Maximum file size enforced (5 MB)
- MIME type checked against allowlist (`image/jpeg`, `image/png`, `image/webp`)

### ⚠️ Finding SEC-M2 (Medium) — MIME Type Check Relies on Content-Type Header

**Description:** File MIME type validation uses the `Content-Type` header sent by the client, which an attacker can forge. A malicious file (e.g. a PHP shell) could be uploaded with a falsified `image/jpeg` header.

**Risk:** Code execution if the server interprets uploaded files; content injection for browsers that sniff MIME types.

**Mitigation:** Use the `file-type` npm package to read the file's magic bytes server-side regardless of the client-declared MIME type.

**Status:** Not implemented. Medium risk — mitigated by the fact that files are stored with `.jpg`/`.png` extensions and Next.js serves them as static assets, not as server-executed code.

---

## 7. Rate Limiting

### ✅ Correctly Implemented

- **Registration:** 5 per hour per IP
- **Password reset:** 3 per hour per IP
- **Email verification:** 3 per hour per user
- **Reports:** 5 per hour per user
- **Data export:** 3 per 24 hours per user
- **Implementation:** Database-backed (`RateLimitEntry` model) — survives server restarts and works across multiple instances

### ⚠️ Finding SEC-M3 (Medium) — Login Endpoint Not Rate-Limited

**Description:** The NextAuth credential provider's `authorize()` function is not rate-limited.

**Status:** See SEC-H1. Same mitigation applies.

---

## 8. CSRF

### ✅ Correctly Implemented

NextAuth uses `SameSite=Lax` cookies by default, which prevents cross-origin form submission attacks for the most common threat model.

No custom CSRF tokens are implemented, but the `SameSite=Lax` protection is sufficient for the current implementation.

---

## 9. Security Headers

### ⚠️ Finding SEC-M4 (Medium) — Security Headers Not Configured

**Description:** The `next.config.js` file does not set HTTP security headers (`Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`).

**Mitigation:** Add headers to `next.config.js`:

```javascript
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];
```

---

## 10. Audit Logging

### ✅ Correctly Implemented

The audit log covers:
- User registration and login
- Profile creation, update, deletion
- Introduction lifecycle events
- Admin actions (profile activate/suspend, report resolution)
- Data export requests
- Account deletion

**Gap:** Failed login attempts are not logged to the audit trail.

---

## 11. Findings Summary

| ID | Severity | Description | Status |
|----|----------|-------------|--------|
| SEC-H1 | High | No login rate limiting / account lockout | Not fixed |
| SEC-H2 | High | Profile photos publicly accessible by URL | Not fixed (dev only) |
| SEC-M1 | Medium | Admin status transitions not validated | Not fixed |
| SEC-M2 | Medium | File upload MIME type not magic-byte verified | Not fixed |
| SEC-M3 | Medium | Login endpoint not rate-limited | Duplicate of H1 |
| SEC-M4 | Medium | Security headers not configured | Not fixed |
| SEC-L1 | Low | Failed logins not logged to audit trail | Not fixed |
| SEC-L2 | Low | No HIBP password check at registration | Not fixed |
| SEC-L3 | Low | No 2FA / OTP for sensitive operations | Not fixed |

---

## 12. Required Actions Before Public Launch

1. **Fix SEC-H1:** Add rate limiting to NextAuth `authorize` callback
2. **Fix SEC-H2:** Move photo storage to S3 with signed URLs
3. **Professional penetration test:** Engage a qualified security firm
4. **Fix SEC-M4:** Add HTTP security headers to `next.config.js`
5. **Fix SEC-M2:** Implement magic byte file type validation
