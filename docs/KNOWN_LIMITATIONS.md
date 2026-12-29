# Known Limitations

**Updated:** 2026-12-29  
Items marked **[BLOCKER]** must be resolved before accepting real user data or processing payments.

---

## Security & Authentication

| # | Limitation | Severity | Notes |
|---|-----------|----------|-------|
| S1 | ~~In-memory rate limiting~~ | ~~BLOCKER~~ | **FIXED** — DB-backed `RateLimitEntry` model, survives restarts |
| S2 | No login rate limiting / account lockout after failed attempts | **High** | Must add rate limit to NextAuth `authorize` callback |
| S3 | No CSRF token beyond NextAuth's built-in `SameSite=Lax` | Medium | Baseline protection is adequate; full CSRF tokens for extra hardness |
| S4 | Email verification not enforced before profile creation | Medium | Advisory only; can be tightened to gate `PUBLISH_PROFILE` |
| S5 | Photo upload MIME type relies on client `Content-Type` header | Medium | Add magic-bytes check (`file-type` package) server-side |
| S6 | No two-factor authentication | Medium | Recommended for high-trust actions (contact sharing, subscriptions) |
| S7 | Profile photos publicly accessible by URL (local disk) | High | Use S3 with presigned URLs or a permissioned `/api/photos` route |
| S8 | Passwords not checked against HIBP | Low | Optional; adds friction-to-breach significantly |
| S9 | HTTP security headers not configured (`CSP`, `X-Frame-Options`, etc.) | Medium | Add to `next.config.js` before launch |

---

## Data Privacy & Legal

| # | Limitation | Severity | Notes |
|---|-----------|----------|-------|
| L1 | DPDP Act 2023 (India) compliance not independently verified | **[BLOCKER]** | Requires Indian legal counsel before any real user data is collected |
| L2 | ~~No data deletion workflow~~ | ~~BLOCKER~~ | **FIXED** — `DELETE /api/account/delete` cascades personal data |
| L3 | ~~No data export endpoint~~ | ~~High~~ | **FIXED** — `GET /api/account/export` returns full JSON archive |
| L4 | Consent records not surfaced in user-downloadable audit trail | Medium | Consent records exist in DB; not included in export yet |
| L5 | Privacy Policy content not reviewed by legal counsel | **[BLOCKER]** | A placeholder page cannot constitute legal compliance |

---

## Infrastructure & Performance

| # | Limitation | Severity | Notes |
|---|-----------|----------|-------|
| I1 | SQLite database — not for production use | **[BLOCKER]** | Switch `DATABASE_URL` to PostgreSQL; run `prisma migrate deploy` |
| I2 | File uploads on local disk — breaks in multi-server deploys | **[BLOCKER]** | Configure `STORAGE_PROVIDER=s3` before multi-instance deployment |
| I3 | Messaging requires page refresh — not real-time | Medium | Add WebSockets (Pusher) or SSE post-launch |
| I4 | No database connection pooling | High | Use PgBouncer or Prisma Accelerate in production |
| I5 | Email sending is synchronous in the request path | Medium | Move to async queue (BullMQ / Inngest) for reliability |
| I6 | No CDN for uploaded images | Medium | Configure CloudFront or Cloudflare R2 public URL |

---

## Payments

| # | Limitation | Severity | Notes |
|---|-----------|----------|-------|
| P1 | Razorpay not configured | **[BLOCKER]** if monetisation required | Set `RAZORPAY_*` env vars; test mode first |
| P2 | Subscription upgrade/downgrade flow not fully implemented | High | Plan switching requires proration logic |
| P3 | No invoice/receipt generation | Medium | Required under Indian GST regulations |

---

## Product Completeness

| # | Limitation | Severity | Notes |
|---|-----------|----------|-------|
| F1 | Match-score algorithm returns simple preference-based score | Medium | Could be enhanced with ML-based compatibility scoring |
| F2 | No video verification for matchmakers or profiles | High | Schema exists; upload flow not built |
| F3 | No push notifications (browser/mobile) | Medium | In-app and email notifications only |
| F4 | No advanced search filters (income, profession exact match) | Medium | Basic filters work; more facets needed for power users |
| F5 | ~~Introduction expiry not enforced automatically~~ | ~~Low~~ | **FIXED** — cron endpoint at `POST /api/cron/expire-introductions` |
| F6 | No document/ID upload for identity verification | High | `VerificationDocument` schema exists; upload flow not built |
| F7 | No real-time message delivery | Medium | Requires page refresh currently |
| F8 | No mobile app | Low | Web-only; responsive design works on mobile browser |

---

## Testing

| # | Limitation | Severity | Notes |
|---|-----------|----------|-------|
| T1 | ~~Zero automated tests~~ | ~~BLOCKER~~ | **FIXED** — 70 tests across 6 files, all passing |
| T2 | No end-to-end browser tests (Playwright/Cypress) | High | Critical flows should be e2e tested before launch |
| T3 | No load testing | Medium | Required before accepting significant traffic |
| T4 | Integration tests (with real DB) not written | Medium | Current tests use mocks; real DB tests give higher confidence |

---

*Items struck through are fixed. This document was last updated 2026-12-29.*
