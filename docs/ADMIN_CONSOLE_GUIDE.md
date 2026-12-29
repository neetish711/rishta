# Admin Console Guide

**Platform:** Rishta Matrimonial  
**Updated:** 2026-12-29  

The admin console is the central control panel for the Rishta platform. It is accessible only to users with the `PLATFORM_ADMIN` role.

**URL:** `/dashboard/admin`  
**Demo credentials:** admin@rishta.dev / Admin@123

---

## Accessing the Admin Console

1. Log in with an admin account
2. The dashboard sidebar will show an **Admin** section below your regular navigation
3. Click **Overview** to reach the admin dashboard

---

## Overview Dashboard (`/dashboard/admin`)

The overview shows platform-wide metrics in real time, pulled directly from the database on each page load.

### Metrics Displayed
- **Users:** Total users, active users, new users (last 7 days), verified users, suspended accounts
- **Profiles:** Active profiles, draft profiles
- **Matchmakers:** Total, active, pending review
- **Introductions:** Total, pending, active (BOTH_APPROVED), new this week, closed, expired
- **Subscriptions:** Active subscriptions, total revenue, revenue last 30 days
- **Reports:** Pending, open, under review
- **Communities:** Active communities, pending memberships

### Quick Actions Grid
9 direct links to all admin sub-pages for fast navigation.

### Pending Reports
The 5 most recent open/under-review reports with direct links to review them.

### Recent Audit Activity
The last 10 entries from the platform audit log, showing who did what and when.

---

## User Management (`/dashboard/admin/users`)

### Finding Users
- **Search bar:** Searches by name or email (case-insensitive)
- **Status tabs:** ALL / ACTIVE / SUSPENDED / INACTIVE
- **Role tabs:** ALL / INDIVIDUAL / FAMILY_REPRESENTATIVE / MATCHMAKER / COMMUNITY_ADMIN / PLATFORM_ADMIN

### User List
Each row shows:
- Name and email
- Role(s) with badges
- Email verification status
- Last login time (relative, e.g. "3 days ago")
- Owned profiles with their status

Rows link through to the user detail page.

### User Detail (`/dashboard/admin/users/[userId]`)
Full account view including:
- Account overview (ID, email, phone, status, created date)
- All roles assigned
- Reports filed by this user
- Reports filed against this user
- All matrimonial profiles with direct links
- Matchmaker profile (if applicable)
- Last 5 subscriptions
- Last 20 audit log entries for this user

---

## Profile Administration (`/dashboard/admin/profiles`)

### Finding Profiles
- **Search bar:** Searches by display name, city, or occupation
- **Status tabs:** ALL / DRAFT / ACTIVE / INACTIVE / SUSPENDED / PENDING_CONSENT

### Profile Actions
Each profile row has an action menu:
- **Activate** — Moves a DRAFT profile to ACTIVE
- **Suspend** — Moves an ACTIVE profile to SUSPENDED (profile hidden from search)
- **Restore** — Moves a SUSPENDED profile back to ACTIVE
- **Deactivate** — Moves a profile to INACTIVE

All actions are logged to the audit trail with the admin's user ID.

---

## Matchmaker Review (`/dashboard/admin/matchmakers`)

Shows all matchmaker applications with their status (PENDING_REVIEW, ACTIVE, SUSPENDED, REJECTED).

Admins can:
- **Approve** a pending matchmaker (sets status to ACTIVE)
- **Reject** a pending matchmaker
- **Suspend** an active matchmaker
- **Reinstate** a suspended matchmaker

Each action notifies the matchmaker by in-app notification.

---

## Report Management (`/dashboard/admin/reports`)

### Report Queue
Reports are shown in order of creation. Status tabs: OPEN / UNDER_REVIEW / RESOLVED / DISMISSED.

### Reviewing a Report
Click any report to open the detail view (`/dashboard/admin/reports/[reportId]`):
- Full report details (category, description, timestamp)
- Reporter's account information
- Reported profile or user (with links)
- Action history

### Resolving a Report
1. Click "Take Action" to assign the report to yourself (moves to UNDER_REVIEW)
2. Review the evidence (reported profile, messages if applicable)
3. Choose an outcome:
   - **Warn user** — Send a warning notification
   - **Suspend profile** — Suspend the reported profile
   - **Suspend account** — Suspend the user account
   - **Dismiss** — Close with no action (spam / false report)
4. Add a resolution note (required)
5. Click "Resolve"

All resolution actions are logged to the audit trail.

---

## Community Administration (`/dashboard/admin/communities`)

### Communities Tab
Shows all communities with:
- Member count, profile count
- Admins
- Verification and active status
- Actions: Verify, Activate, Deactivate

**Verifying a community** marks it as officially verified by the platform, displayed with a verification badge.

### Pending Memberships Tab
Membership requests that have been submitted but not yet approved by a community admin. Admins can:
- **Approve** — Grant membership directly
- **Reject** — Reject the request

---

## Introduction Administration (`/dashboard/admin/introductions`)

### Introduction List
Status filter tabs: ALL / PENDING / BOTH_APPROVED / CONTACT_SHARED / DECLINED / EXPIRED / CLOSED

Each row shows:
- Seeker profile name and email
- Target profile name and email
- Individual approval status (✓ Approved / ⌛ Pending)
- Current status badge
- Creation date and expiry date (highlighted in red if past)

This view is read-only. Introductions can be observed but not manually modified.

---

## Subscription & Revenue (`/dashboard/admin/subscriptions`)

### Revenue Summary Cards
- Total revenue (all time)
- Revenue last 30 days
- Currently active plans
- Expired plans

### Available Plans
Lists all subscription plans configured in the database with pricing and features. Shows a warning if no plans are configured.

### Subscriptions Tab
Full subscription list with user, plan type, status, and date.

### Payments Tab
All payment records with amount, provider, and status.

---

## Audit Log (`/dashboard/admin/audit-log`)

The complete history of every admin and sensitive user action on the platform.

**Columns:** Timestamp / User / Action / Entity Type / Entity ID / IP Address

**Filtering:** By action type or user (search params).

The audit log is append-only and cannot be modified through the UI.

---

## Platform Settings (`/dashboard/admin/settings`)

### Environment Configuration Panel
Read-only display of current environment variable status:
- Email provider (configured / not configured)
- Payment provider (demo / razorpay)
- Rate limiting (enabled / window sizes)
- Storage provider
- Database status (connected / error)

### Feature Flags
Toggle display (requires environment variable change to take effect):
- Registration open/closed
- Payments enabled
- Email verification required

### Introduction Expiry Settings
Configure the number of days before a pending introduction automatically expires (7–90 days). The current default is set by `INTRODUCTION_EXPIRY_DAYS` environment variable.

### Security Configuration
Display of current security settings:
- Session strategy
- bcrypt cost factor
- Secure cookies (HTTPS only)
- Rate limiting status

---

## Granting Admin Access to a User

There is no UI for granting admin roles — this must be done directly in the database:

```sql
-- PostgreSQL
INSERT INTO user_roles (id, user_id, role, granted_by, is_active, created_at)
VALUES (gen_random_uuid(), 'USER_ID', 'PLATFORM_ADMIN', 'ADMIN_USER_ID', true, now());
```

Or via Prisma Studio:
```bash
npx prisma studio
# Navigate to UserRole → Create new record
```

The user must log out and back in for the new role to take effect.
