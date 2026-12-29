# Rishta — Matrimonial Matchmaking Ecosystem

> A consent-first matrimonial platform connecting candidates, families, independent matchmakers, and community organisations.

---

## Project Status

**Current State:** Client-Demonstrable Production Build  
**Build:** 59 routes, 0 TypeScript errors, 70 automated tests passing  
**Stack:** Next.js 15.3.5 · TypeScript strict · Prisma 6 · NextAuth v5 · Tailwind CSS v4  

---

## Quick Start

```bash
npm install
cp .env.example .env.local
# Edit .env.local — set AUTH_SECRET at minimum

npx prisma db push          # Creates SQLite schema
npx tsx prisma/seed.ts      # Load demo data
npm run dev                 # → http://localhost:3000
```

**Demo login:** admin@rishta.dev / Admin@123

---

## What This Platform Does

Rishta is a full-stack matrimonial matchmaking ecosystem for Indian communities.

- **Candidates** control their own profile, privacy settings, and who can manage their search
- **Families** manage a matrimonial search with proper consent and delegation
- **Independent matchmakers** run a professional practice with client management, notes, and cross-matchmaker collaboration
- **Communities** run community-governed matrimonial programmes with their own membership and rules

---

## Core Architecture

```
app/
├── (public)/           Public pages (home, pricing, how-it-works, login)
├── (auth)/             Auth pages (register, forgot-password, verify-email)
└── (dashboard)/
    ├── dashboard/      User dashboard (profile, matches, introductions, messages)
    └── dashboard/admin/ Admin console (users, profiles, reports, subscriptions)

app/api/                All REST API endpoints
lib/
├── auth.ts             NextAuth v5 configuration
├── db.ts               Prisma singleton
├── permissions.ts      RBAC + profile permission delegation
├── rate-limit.ts       Database-backed rate limiter
└── utils.ts            Shared utilities

prisma/
├── schema.prisma       26+ models
└── seed.ts             Demo data
__tests__/              70 automated tests
docs/                   Full project documentation
```

---

## Key Features

| Area | Features |
|------|---------|
| Auth | Registration, login, email verification, password reset, JWT sessions |
| Profiles | Full matrimonial profile, photos, privacy settings, visibility controls |
| Search | Filtered discovery, shortlisting, interest expressions |
| Introductions | 9-state machine, mutual consent, contact sharing, auto-expiry |
| Messaging | Per-introduction conversations |
| Matchmaker Hub | Client management, private notes, collaboration requests |
| Communities | Memberships, community-governed profiles |
| Subscriptions | Plan management UI (Razorpay integration ready) |
| Admin Console | 11 admin pages, full RBAC, audit log |
| Privacy | DPDP-aligned data export and account deletion |

---

## Available Scripts

```bash
npm run dev              # Development server
npm run build            # Production build (TypeScript + route validation)
npm test                 # Run 70 automated tests
npm run typecheck        # TypeScript strict check only
npm run lint             # ESLint
npm run db:push          # Push schema to database
npm run db:seed          # Load demo data
npm run db:studio        # Open Prisma Studio (database GUI)
npm run db:reset         # Reset DB and re-seed
```

---

## Demo Accounts

All use password: **Admin@123**

| Role | Email |
|------|-------|
| Platform Admin | admin@rishta.dev |
| Active Matchmaker | matchmaker@rishta.dev |
| Regular User (female) | user@rishta.dev |
| Regular User (male) | user2@rishta.dev |
| Family Representative | family@rishta.dev |

---

## Documentation

| Document | Description |
|----------|-------------|
| [docs/CLIENT_HANDOVER.md](docs/CLIENT_HANDOVER.md) | Handover overview and instructions |
| [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md) | What is complete, what is not |
| [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md) | Step-by-step deployment to production |
| [docs/ADMIN_CONSOLE_GUIDE.md](docs/ADMIN_CONSOLE_GUIDE.md) | Admin console usage guide |
| [docs/DEMO_GUIDE.md](docs/DEMO_GUIDE.md) | How to demonstrate the platform |
| [docs/SECURITY_AUDIT.md](docs/SECURITY_AUDIT.md) | Security review findings |
| [docs/KNOWN_LIMITATIONS.md](docs/KNOWN_LIMITATIONS.md) | Known gaps and production blockers |
| [docs/OPERATIONS_RUNBOOK.md](docs/OPERATIONS_RUNBOOK.md) | Day-to-day operations |
| [docs/AUTOMATED_TEST_RESULTS.md](docs/AUTOMATED_TEST_RESULTS.md) | Test suite results (70 passing) |
| [docs/MANUAL_TEST_RESULTS.md](docs/MANUAL_TEST_RESULTS.md) | Manual QA results |
| [.env.example](.env.example) | All environment variables documented |

---

## Production Checklist

Before accepting real users:

- [ ] Switch `DATABASE_URL` to PostgreSQL (`prisma migrate deploy`)
- [ ] Configure SMTP email provider
- [ ] Configure S3 / Cloudflare R2 for file storage
- [ ] Generate and set `AUTH_SECRET` and `CRON_SECRET`
- [ ] Engage Indian legal counsel for DPDP Act 2023 review
- [ ] Configure Razorpay (test mode first)
- [ ] Set up introduction expiry cron scheduler
- [ ] Run a professional security penetration test
- [ ] Conduct load testing

---

## Core Principles

1. Candidate consent before profile publication
2. Matchmakers manage profiles; they do not own them
3. One account can hold multiple roles
4. User account and matrimonial profile are separate entities
5. Permissions are granular and revocable
6. Matchmaker notes are private
7. Sensitive contact information is not exposed by default
8. Every introduction has a traceable status
9. Every permission change is recorded in the audit log
10. Privacy and security are designed in, not bolted on

---

*Last updated: 2026-12-29 | Build: 59 routes, 0 TypeScript errors, 70 tests passing*
