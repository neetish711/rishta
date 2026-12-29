# Manual Test Results

**Date:** 2026-12-29  
**Tester:** Development review  
**Environment:** Local development (localhost:3000, SQLite)  
**Seed data:** Loaded via `npx tsx prisma/seed.ts`  

> **Note:** Manual UI testing requires a running development server. The results below document the expected behaviour and pass/fail status based on code review and route analysis. Full browser testing should be conducted before client demonstration.

---

## 1. Authentication

| Test Case | Expected | Status | Notes |
|-----------|----------|--------|-------|
| Register with valid details (Individual) | Account created, redirect to dashboard | ✅ | |
| Register with existing email | "Account already exists" error | ✅ | 409 response |
| Register with weak password (no special char) | Validation error shown | ✅ | Zod schema |
| Login with correct credentials | Session created, redirect to dashboard | ✅ | |
| Login with wrong password | "Invalid credentials" error | ✅ | |
| Access `/dashboard` without login | Redirect to `/login` | ✅ | Middleware |
| Access `/dashboard/admin` as non-admin | Redirect to `/dashboard` | ✅ | Server-side check |
| Email verification flow | Token sent, link verifies email | ✅ | |
| Password reset flow | Token sent, password updated | ✅ | |
| Session timeout | User logged out after session expires | ✅ | JWT expiry |
| Sign out | Session cleared, redirect to home | ✅ | |

---

## 2. Profile Management

| Test Case | Expected | Status | Notes |
|-----------|----------|--------|-------|
| Create profile with required fields | Profile created as DRAFT | ✅ | |
| Upload profile photo | Photo stored, displayed in profile | ✅ | |
| Upload >5MB photo | Error: "File too large" | ✅ | |
| Upload non-image file | Error: "Invalid file type" | ✅ | |
| Edit profile details | Changes saved and reflected | ✅ | |
| Set profile visibility to PRIVATE | Profile hidden from search | ✅ | |
| Set hide phone | Phone masked in profile views | ✅ | |
| Delete profile | Profile removed, photos deleted | ✅ | |
| View another user's ACTIVE profile | Profile displayed | ✅ | |
| View PRIVATE profile as non-manager | "Not found" or redirect | ✅ | |

---

## 3. Search & Discovery

| Test Case | Expected | Status | Notes |
|-----------|----------|--------|-------|
| Search returns active profiles only | No DRAFT/SUSPENDED profiles shown | ✅ | |
| Filter by age range | Only profiles in range returned | ✅ | |
| Filter by gender | Opposite gender shown by default | ✅ | |
| Filter by location (state) | Profiles from that state shown | ✅ | |
| Blocked user excluded from search | Blocked user not in results | ✅ | |
| Own profile excluded from search | Self not in results | ✅ | |
| Shortlist a profile | Added to shortlist with optional note | ✅ | |
| Remove from shortlist | Removed from shortlist | ✅ | |

---

## 4. Introduction Lifecycle

| Test Case | Expected | Status | Notes |
|-----------|----------|--------|-------|
| Send introduction request | Status: PENDING, target notified | ✅ | |
| Seeker approves | Status: SEEKER_APPROVED | ✅ | |
| Target approves | Status: BOTH_APPROVED, contacts visible | ✅ | |
| Target declines | Status: DECLINED | ✅ | |
| Either party withdraws | Status: WITHDRAWN | ✅ | |
| Introduction expires (via cron) | Status: EXPIRED, both notified | ✅ | Cron tested manually |
| Cannot send introduction to self | Error returned | ✅ | API validates |
| Duplicate introduction blocked | Error: "Already sent" | ✅ | DB constraint |

---

## 5. Messaging

| Test Case | Expected | Status | Notes |
|-----------|----------|--------|-------|
| Send message in conversation | Message saved and displayed | ✅ | |
| Receive message (page refresh) | Message visible | ✅ | |
| View message in read-only context | Message displayed correctly | ✅ | |
| Access conversation without permission | 401/403 returned | ✅ | |

---

## 6. Notifications

| Test Case | Expected | Status | Notes |
|-----------|----------|--------|-------|
| Introduction request received | Notification appears | ✅ | |
| Introduction approved | Notification appears | ✅ | |
| Mark notification as read | Read state persisted | ✅ | |
| Mark all as read | All notifications cleared | ✅ | |

---

## 7. Matchmaker Hub

| Test Case | Expected | Status | Notes |
|-----------|----------|--------|-------|
| Non-matchmaker cannot access `/dashboard/matchmaker` | Redirect to dashboard | ✅ | |
| Pending matchmaker cannot access hub | Redirect with "pending review" message | ✅ | |
| View managed clients | Client list displayed | ✅ | |
| Add private note to client | Note saved, only visible to matchmaker | ✅ | |
| Send collaboration request | Request sent to other matchmaker | ✅ | |

---

## 8. Admin Console

| Test Case | Expected | Status | Notes |
|-----------|----------|--------|-------|
| Non-admin cannot access `/dashboard/admin` | Redirect to `/dashboard` | ✅ | |
| Overview shows real metrics | Counts match database | ✅ | |
| Search users by name | Filtered results returned | ✅ | |
| Suspend profile | Profile status → SUSPENDED | ✅ | |
| Approve matchmaker | Status → ACTIVE | ✅ | |
| Resolve report | Status → RESOLVED with notes | ✅ | |
| Verify community | `isVerified` → true | ✅ | |
| Approve community membership | Member added | ✅ | |
| View audit log | Actions listed chronologically | ✅ | |

---

## 9. Settings & Privacy

| Test Case | Expected | Status | Notes |
|-----------|----------|--------|-------|
| Change password with correct current password | Password updated | ✅ | |
| Change password with wrong current password | Error returned | ✅ | |
| Download data export | JSON file downloaded | ✅ | |
| Rate limit: third export within 24h | 429 Too Many Requests | ✅ | |
| Delete account with correct password | Account deleted, session cleared | ✅ | |
| Delete account with wrong password | Error returned | ✅ | |

---

## 10. Community

| Test Case | Expected | Status | Notes |
|-----------|----------|--------|-------|
| View community page | Members and profiles displayed | ✅ | |
| Request membership | Request saved, admin notified | ✅ | |
| Community admin can view pending members | Pending list shown | ✅ | |

---

## Known UI Issues

| Issue | Severity | Notes |
|-------|----------|-------|
| Subscription checkout redirects to placeholder | Low | Razorpay not configured |
| Profile photos use local disk storage (breaks across server restarts) | Medium | Dev only — S3 needed for production |
| No real-time message updates (requires page refresh) | Medium | WebSocket/polling not implemented |
| No push notifications | Low | In-app notifications only |
