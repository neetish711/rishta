# Demo Guide — Rishta Platform

**Updated:** 2026-12-29  
**Purpose:** Step-by-step guide for demonstrating the Rishta platform to prospective clients or stakeholders.

---

## Prerequisites

1. The application is running (`npm run dev` → `http://localhost:3000`)
2. The database has been seeded (`npx tsx prisma/seed.ts`)
3. A browser is open in an incognito/private window (to control sessions)

---

## Demo Accounts

All accounts use password: **Admin@123**

| Account | Email | Role | Use for |
|---------|-------|------|---------|
| Admin | admin@rishta.dev | Platform Admin | Admin console demo |
| Matchmaker | matchmaker@rishta.dev | Active Matchmaker | Matchmaker hub demo |
| Priya Sharma | user@rishta.dev | Individual (female) | User journey demo |
| Rahul Verma | user2@rishta.dev | Individual (male) | Introduction recipient |
| Amit Singh | user3@rishta.dev | Individual (male) | Third user |
| Sharma Family | family@rishta.dev | Family Representative | Family-managed profile |

---

## Demo Flow 1: User Journey (12 minutes)

This demonstrates the core matrimonial candidate experience.

### 1a. Registration (2 min)
1. Open the app at `/`
2. Click "Get Started" or "Register"
3. Fill in name, email, and password (show password policy validation)
4. Select "Individual" as registration type
5. Submit — user is created and redirected to onboarding

### 1b. Profile Creation (3 min)
1. Navigate to **My Profile** → **Create Profile**
2. Fill in personal details (name, DOB, education, occupation)
3. Upload a profile photo
4. Set privacy settings (show the visibility options)
5. Click Publish

### 1c. Search & Shortlist (2 min)
1. Navigate to **Matches**
2. Show the search results with profiles
3. Apply a filter (age range, location)
4. Click a profile to view full details
5. Click "Shortlist" to save it

### 1d. Send an Introduction (3 min)
1. On a profile view, click "Send Introduction"
2. Write a personalised message
3. Submit the introduction request
4. Navigate to **Introductions** to see the sent request
5. Switch to `user2@rishta.dev` account
6. Show the introduction request on their dashboard
7. Have them accept it — status moves to BOTH_APPROVED
8. Show contact details now visible to both parties

### 1e. Messaging (2 min)
1. Navigate to **Messages** after introduction is approved
2. Send a message in the conversation
3. Switch accounts and show the message received

---

## Demo Flow 2: Admin Console (8 minutes)

Log in as **admin@rishta.dev**.

### 2a. Overview Dashboard (2 min)
1. Navigate to `/dashboard/admin`
2. Walk through the metric cards (users, profiles, introductions, revenue)
3. Point to the Pending Reports section and Recent Audit Activity
4. Click Quick Actions links to show the navigation

### 2b. User Management (2 min)
1. Navigate to **Admin → Users**
2. Search for "Priya" — show real-time filter
3. Switch to "MATCHMAKER" role tab
4. Click on a user to show the detail view with full history

### 2c. Report Review (2 min)
1. Navigate to **Admin → Reports**
2. Show the report queue
3. Open a report to show the full review workflow
4. Demonstrate the resolve/dismiss flow

### 2d. Audit Log (2 min)
1. Navigate to **Admin → Audit Log**
2. Show all the actions recorded (registration, login, profile changes)
3. Explain that this is append-only and cannot be edited

---

## Demo Flow 3: Matchmaker Hub (5 minutes)

Log in as **matchmaker@rishta.dev**.

### 3a. Client Management (2 min)
1. Navigate to **Matchmaker Hub → Clients**
2. Show the list of managed profiles
3. Click a client to view their profile with matchmaker notes

### 3b. Matchmaker Notes (2 min)
1. Add a private note to a client profile
2. Show that notes are only visible to the matchmaker (not the user)

### 3c. Collaboration (1 min)
1. Navigate to **Collaboration**
2. Show the collaboration request system (matchmaker-to-matchmaker referrals)

---

## Demo Flow 4: Account & Privacy (3 minutes)

Log in as **user@rishta.dev**.

### 4a. Settings & Data Export (2 min)
1. Navigate to **Settings**
2. Show email verification status
3. Click "Download My Data" — a JSON file downloads with all account data
4. Explain this is the DPDP Act data portability feature

### 4b. Account Deletion (1 min)
1. Show the "Delete Account" section
2. Explain the DPDP right to erasure
3. Show that it requires password confirmation (don't actually delete)

---

## Demo Tips

**Before the demo:**
- Clear browser history and cookies
- Pre-load the demo accounts so images are cached
- Keep the admin account in a separate browser window
- Have the seed data freshly loaded for clean state

**Key talking points:**
- "This is a consent-first platform — the user controls who sees their profile"
- "Every admin action is permanently logged — full audit trail"
- "Matchmaker notes are private — the candidate never sees them"
- "Indian privacy law (DPDP Act 2023) compliance is built in from the start"
- "The introduction workflow is the core engagement loop — both parties must approve before contact details are shared"

**Common questions:**
- Q: "Is this production-ready?" — A: "It's client-demonstrable and production-structured. Before going live it needs PostgreSQL, configured email, and a legal review for DPDP compliance."
- Q: "Can it scale?" — A: "SQLite is for development. The switch to PostgreSQL is a one-line environment variable change — Prisma abstracts the database."
- Q: "How do payments work?" — A: "Razorpay integration is built in; the payment credentials just need to be configured."
