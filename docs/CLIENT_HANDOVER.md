# Rishta Platform — Client Handover Document

**Date:** 2026-12-29  
**Platform Version:** 1.0.0-beta  
**Repository:** `c:/Users/ACER/Downloads/rishta`  
**Recipient:** Client / Product Owner  

---

## 1. What Has Been Delivered

The Rishta matrimonial matchmaking platform has been built as a complete, client-demonstrable web application. The scope delivered covers:

- **Full user-facing application** — 59 routes, all core matrimonial workflows
- **Complete admin console** — 11 admin pages with real database metrics
- **Security hardening** — database-backed rate limiting, full audit log, RBAC
- **Data privacy features** — DPDP-aligned data export and account deletion
- **Introduction lifecycle** — 9-state machine with cron-based expiry
- **Automated test suite** — 70 tests across 6 test files, all passing
- **Seed data** — 7 demo accounts covering all user roles

---

## 2. Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Next.js (App Router) | 15.3.5 |
| Language | TypeScript (strict mode) | 5.x |
| Database ORM | Prisma | 6.x |
| Database (dev) | SQLite | — |
| Authentication | NextAuth (Auth.js) | v5 beta |
| Styling | Tailwind CSS | v4 |
| UI Components | Radix UI + shadcn/ui | — |
| Forms | react-hook-form + Zod | — |
| Testing | Jest + Testing Library | 29.x |

---

## 3. How to Run the Application

### Prerequisites
- Node.js 20+
- npm or pnpm

### Quick Start
```bash
cd rishta
npm install
cp .env.example .env.local   # Then fill in AUTH_SECRET at minimum
npx prisma db push
npx tsx prisma/seed.ts        # Load demo data
npm run dev
```

Application runs at `http://localhost:3000`.

### Demo Login
Navigate to `/login` and use:
- **Admin:** admin@rishta.dev / Admin@123
- **User:** user@rishta.dev / Admin@123

---

## 4. Repository Structure

```
rishta/
├── app/                    Next.js App Router pages and API routes
│   ├── (public)/           Public pages (home, login, pricing, etc.)
│   ├── (auth)/             Auth pages (register, forgot-password, etc.)
│   ├── (dashboard)/        Authenticated dashboard pages
│   └── api/                All API route handlers
├── components/             Reusable UI components
│   ├── ui/                 Base shadcn/ui primitives
│   ├── dashboard/          Dashboard layout components
│   └── admin/              Admin-specific components
├── lib/                    Shared utilities and business logic
│   ├── auth.ts             NextAuth configuration
│   ├── db.ts               Prisma client singleton
│   ├── permissions.ts      RBAC and profile permission helpers
│   ├── rate-limit.ts       Database-backed rate limiter
│   └── utils.ts            Shared utility functions
├── prisma/
│   ├── schema.prisma       Database schema (26+ models)
│   ├── seed.ts             Demo data seed
│   └── dev.db              SQLite database (development)
├── __tests__/              Automated test suite (70 tests)
├── docs/                   All project documentation
└── public/                 Static assets, profile photo uploads
```

---

## 5. Key Credentials and Secrets

The following must be set in `.env.local` before running:

| Variable | Purpose | Required For |
|----------|---------|-------------|
| `AUTH_SECRET` | JWT signing key | All authentication |
| `DATABASE_URL` | Database connection | Everything |
| `SMTP_*` | Email delivery | Email verification, password reset |
| `RAZORPAY_*` | Payment processing | Paid subscriptions |
| `CRON_SECRET` | Cron endpoint auth | Introduction expiry |

**Generate `AUTH_SECRET`:** `openssl rand -base64 32`

---

## 6. What Requires Action Before Public Launch

### Critical (Must Do)
1. **Replace SQLite with PostgreSQL** — SQLite is not suitable for concurrent web traffic
2. **Configure SMTP email** — Email verification and password reset are non-functional without it
3. **Configure S3 file storage** — Local disk storage breaks in multi-server deployments
4. **Engage Indian legal counsel** — DPDP Act 2023 review required before collecting real user data
5. **Security penetration test** — Engage a qualified security firm
6. **Set strong secrets** — Rotate all placeholder secrets in `.env.example`

### Recommended (Before Beta)
7. **Configure Razorpay** — Test mode first, then production after legal clearance
8. **Set up `CRON_SECRET` and scheduler** — Wire POST `/api/cron/expire-introductions` to a daily cron
9. **Configure monitoring** — Add error tracking (Sentry) and uptime monitoring
10. **Load test** — Validate performance under realistic concurrent user load

---

## 7. Admin Console Access

The admin console is available at `/dashboard/admin` for users with the `PLATFORM_ADMIN` role.

**Demo admin:** admin@rishta.dev / Admin@123

The admin can:
- View platform-wide metrics and recent activity
- Manage users (search, suspend, view profiles)
- Manage matrimonial profiles (activate, suspend, deactivate)
- Review and resolve abuse reports
- Manage communities and memberships
- Monitor introductions across all users
- View subscription revenue data
- Review the full platform audit log
- Configure platform settings

---

## 8. Documentation Index

| Document | Location | Description |
|----------|----------|-------------|
| This document | `docs/CLIENT_HANDOVER.md` | Overview and handover instructions |
| Project status | `docs/PROJECT_STATUS.md` | What is complete, what is not |
| Deployment guide | `docs/DEPLOYMENT_GUIDE.md` | Step-by-step deployment instructions |
| Admin console guide | `docs/ADMIN_CONSOLE_GUIDE.md` | How to use the admin console |
| Demo guide | `docs/DEMO_GUIDE.md` | How to demonstrate the platform |
| Security audit | `docs/SECURITY_AUDIT.md` | Security review findings |
| Known limitations | `docs/KNOWN_LIMITATIONS.md` | Catalogue of known gaps |
| Operations runbook | `docs/OPERATIONS_RUNBOOK.md` | Day-to-day operations procedures |
| Automated test results | `docs/AUTOMATED_TEST_RESULTS.md` | Test suite results |
| Manual test results | `docs/MANUAL_TEST_RESULTS.md` | Manual QA results |
| Production readiness | `docs/PRODUCTION_READINESS_REPORT.md` | Production readiness assessment |
| Environment variables | `.env.example` | All environment variables documented |

---

## 9. Important Legal Notices

**DPDP Act 2023:** This platform collects sensitive personal information (name, date of birth, photos, religious background) from Indian users. The Digital Personal Data Protection Act 2023 applies. A qualified Indian lawyer must review data collection, consent flows, privacy policy, and data processing agreements before the platform accepts real user registrations.

**Payments:** The platform uses Razorpay for payment processing. No real payment credentials are configured in this delivery. Payment processing must be tested in Razorpay test mode before going live.

**This delivery is for client demonstration purposes.** It is not a production deployment.
