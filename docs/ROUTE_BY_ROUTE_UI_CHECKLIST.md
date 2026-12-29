# Route-by-Route UI Checklist — Rishta Platform

**Date:** 2026-12-29  
Legend: ✅ Pass · ⚠️ Minor note · ❌ Fail (none remaining after this session's fixes)

---

## Public Routes

### `/` — Landing page
- [x] Hero renders correctly with brand gradient background
- [x] "Create Your Profile" CTA links to `/register`
- [x] "For Matchmakers" CTA links to `/for-matchmakers` (now exists)
- [x] Trust signals bar renders all 4 items
- [x] "How Rishta works" 3-step grid renders
- [x] Audience cards (Individuals, Matchmakers, Communities) render correctly
  - [x] Individuals card: UserRound icon (not custom SVG)
  - [x] Matchmakers card: Award icon; "Learn More" links to `/for-matchmakers`
  - [x] Communities card: Layers icon; "Explore Communities" links to `/communities`
- [x] Privacy section renders with bullet list
- [x] "Read our Privacy Policy" links to `/privacy`
- [x] CTA section: "Get Started" links to `/register`; "Learn More" links to `/how-it-works`
- [x] Mobile: hero text readable, buttons full-width on small screens

### `/for-matchmakers` — Matchmaker programme
- [x] Page exists (created this session)
- [x] "Professional Matchmaker Programme" badge
- [x] Hero CTA links to `/register`
- [x] 4-step "How it works" grid
- [x] 6-feature grid
- [x] Registration note visible

### `/communities` — Community programme
- [x] Page exists (created this session)
- [x] Himachali launch notice banner
- [x] 3-step "How it works" grid
- [x] Member benefits + administrator benefits sections
- [x] "Register Interest" CTA links to `/register`

### `/about`
- [x] Page renders without errors

### `/how-it-works`
- [x] Individual 6-step grid
- [x] Matchmaker 4-step grid in muted section
- [x] Privacy 3-card grid
- [x] "Get Started" CTA links to `/register`

### `/pricing`
- [x] `force-dynamic` export — fetches plans from DB
- [x] "Most Popular" badge on INDIVIDUAL_BASIC plan
- [x] Free plan shows "Free" (not ₹0)
- [x] Paid plans show ₹ price with correct duration label
- [x] CTA button for each plan links to `/register`
- [x] Demo mode disclaimer present

### `/contact`
- [x] Contact info (email addresses) rendered
- [x] Form has name, email, subject, message fields
- [x] Submit shows loading state
- [x] Success state shows "Message sent!" after submission
- [x] Form is intentionally mock in dev (no real email sending)

### `/privacy` and `/terms`
- [x] Static pages render without errors

---

## Auth Routes

### `/login`
- [x] Email + password fields with correct autocomplete
- [x] Show/hide password toggle
- [x] Loading state on submit
- [x] Error toast on failed login
- [x] "Forgot password" link to `/forgot-password`
- [x] "Create account" link to `/register`
- [x] "Brand" CTA button variant

### `/register`
- [x] Name, email, password fields
- [x] Role selection: INDIVIDUAL, FAMILY_MEMBER, MATCHMAKER
- [x] Password strength validation (8 chars, uppercase, number, special)
- [x] Loading state on submit
- [x] Error toast on failure
- [x] "Already have an account" link to `/login`

### `/forgot-password`
- [x] Email field only
- [x] Loading state on submit
- [x] Success state: "Check your email" with CheckCircle2 icon
- [x] "Try again" resets to form
- [x] "Back to sign in" link

### `/reset-password`
- [x] Token + userId read from query params
- [x] Invalid link state if params missing
- [x] Password requirements listed below form
- [x] Show/hide password toggle
- [x] Success state with redirect to `/login` after 3 seconds
- [x] Suspense boundary for `useSearchParams`

### `/verify-email`
- [x] Auto-fetches verification on mount
- [x] Loading spinner state
- [x] Success state with "Go to dashboard" button
- [x] Error state with descriptive message
- [x] Suspense boundary for `useSearchParams`

---

## Dashboard Routes

### `/dashboard` (home)
- [x] Stats cards (matches, introductions sent/received)
- [x] Quick action buttons
- [x] Role-appropriate welcome message

### `/dashboard/profile`
- [x] Tabbed view: Profile, Edit, Managers, Consent
- [x] Consent toggle with explicit confirmation
- [x] Profile completeness indicator
- [x] "Edit Profile" CTA

### `/dashboard/profile/create`
- [x] 6-step wizard with progress bar
- [x] Step 1: Basic Details
- [x] Step 2: Location
- [x] Step 3: Background
- [x] Step 4: Education & Career
- [x] Step 5: Appearance & Lifestyle
- [x] Step 6: About You
- [x] Back/Next navigation between steps
- [x] Final submit creates profile

### `/dashboard/profile/edit`
- [x] 6 tabs: Basic, Location, Education, Background, Family, Privacy
- [x] Each tab saves independently to `/api/profiles/[id]` PUT
- [x] DOB and Gender disabled (cannot be changed)
- [x] Privacy tab: visibility dropdown + 3 toggles (phone, email, location)
- [x] Match preferences section below tabs via `PreferencesClient`
- [x] URL `?tab=` query param syncs active tab

### `/dashboard/matches`
- [x] Match grid with score badges
- [x] Filter controls
- [x] Empty state message

### `/dashboard/shortlist`
- [x] Shortlisted profiles grid
- [x] Remove from shortlist action

### `/dashboard/introductions`
- [x] Introduction pipeline with status filters
- [x] 9-state lifecycle (PENDING, SEEKER_APPROVED, TARGET_PENDING, BOTH_APPROVED, CONTACT_SHARED, DECLINED, WITHDRAWN, EXPIRED, CLOSED)
- [x] Approve/decline actions where applicable

### `/dashboard/messages`
- [x] Conversation list
- [x] "Only available after introduction accepted" gate

### `/dashboard/community`
- [x] Community browse list
- [x] Join request flow

### `/dashboard/notifications`
- [x] Notification list
- [x] Mark read actions

### `/dashboard/subscription`
- [x] Current plan displayed
- [x] Upgrade/downgrade buttons show "Coming Soon" (no payment configured)
- [x] Accurate pre-launch messaging

### `/dashboard/settings`
- [x] Account settings form
- [x] Change password section
- [x] Danger zone: delete account with confirmation

### `/dashboard/onboarding`
- [x] Step list with completion state
- [x] Links to relevant pages

---

## Matchmaker Routes

### `/dashboard/matchmaker`
- [x] Matchmaker hub overview
- [x] Verification status badge

### `/dashboard/matchmaker/clients`
- [x] Client list
- [x] Invitation status

### `/dashboard/matchmaker/clients/[profileId]`
- [x] Client profile view
- [x] Permission summary

### `/dashboard/matchmaker/collaboration`
- [x] Incoming/outgoing collaboration requests
- [x] Accept/decline actions

---

## Admin Routes

### `/dashboard/admin`
- [x] Stats overview (users, profiles, introductions, reports)
- [x] Quick links to sub-sections

### `/dashboard/admin/users`
- [x] User table with search
- [x] Status badges (ACTIVE, SUSPENDED)

### `/dashboard/admin/users/[userId]`
- [x] Account overview card
- [x] Roles & moderation card
- [x] Matrimonial profiles section
- [x] Matchmaker profile section (if applicable)
- [x] Subscription history
- [x] Audit log (last 20 events)
- [x] Suspend/unsuspend action via `AdminUserActions` component

### `/dashboard/admin/profiles`
- [x] Profile moderation queue
- [x] Status filter

### `/dashboard/admin/matchmakers`
- [x] Matchmaker verification queue
- [x] Approve/reject with reason

### `/dashboard/admin/reports`
- [x] Report list
- [x] Resolution workflow

### `/dashboard/admin/communities`
- [x] Community list
- [x] Activation toggle

### `/dashboard/admin/audit-log`
- [x] Full audit trail with action/entity/actor/time

### `/dashboard/admin/settings`
- [x] Platform configuration fields

---

## Mobile Layout (all routes)

### Dashboard mobile
- [x] Mobile top bar (56px) with hamburger button and logo
- [x] Sidebar hidden by default on mobile
- [x] Hamburger opens full-height sidebar drawer
- [x] Black overlay closes sidebar on click
- [x] Navigating to any link auto-closes the sidebar
- [x] Desktop sidebar not affected by mobile changes

### Public pages mobile
- [x] Landing hero buttons stack vertically on small screens
- [x] Marketing grids collapse to 1 column on mobile
- [x] Nav links accessible via hamburger menu (public layout nav)

### Auth pages mobile
- [x] Card-based layout centred and readable on 375px viewport
