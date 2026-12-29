# Interaction Audit — Rishta Platform

**Date:** 2026-12-29  
**Scope:** All interactive elements — buttons, forms, links, toggles, navigation, state machines

---

## Navigation Interactions

### Public nav
| Interaction | Destination | Status |
|---|---|---|
| Logo click | `/` | ✅ |
| "Home" | `/` | ✅ |
| "How It Works" | `/how-it-works` | ✅ |
| "For Matchmakers" | `/for-matchmakers` | ✅ (page created) |
| "Communities" | `/communities` | ✅ (page created) |
| "Pricing" | `/pricing` | ✅ |
| "About" | `/about` | ✅ |
| "Sign In" | `/login` | ✅ |
| "Register" | `/register` | ✅ |

### Footer nav
| Link | Destination | Status |
|---|---|---|
| Privacy Policy | `/privacy` | ✅ |
| Terms of Service | `/terms` | ✅ |
| Contact | `/contact` | ✅ |
| For Matchmakers | `/for-matchmakers` | ✅ |
| Communities | `/communities` | ✅ |

### Dashboard sidebar
| Interaction | Behaviour | Status |
|---|---|---|
| Logo click | Routes to `/` | ✅ |
| Nav link click (desktop) | Routes, stays open | ✅ |
| Nav link click (mobile) | Routes, closes drawer | ✅ |
| Collapse toggle (desktop) | Toggles 256px ↔ 64px with animation | ✅ |
| Hamburger (mobile) | Opens full-height drawer | ✅ |
| Overlay click (mobile) | Closes drawer | ✅ |
| Close button in sidebar (mobile) | Closes drawer | ✅ |
| "Sign Out" button | Signs out via NextAuth, redirects to `/` | ✅ |
| Active link | Highlighted with `bg-brand-50 text-brand-700` | ✅ |
| Collapsed nav items | Icon only, label as `title` tooltip | ✅ |

---

## Form Interactions

### Login (`/login`)
| Interaction | Behaviour | Status |
|---|---|---|
| Email field | Validates format on blur | ✅ |
| Password field | Required, min 1 | ✅ |
| Eye icon | Toggles `type="text"` / `type="password"` | ✅ |
| Submit with errors | Inline error messages shown | ✅ |
| Submit valid | Shows loading spinner, calls NextAuth signIn | ✅ |
| Wrong credentials | Error toast with message | ✅ |
| Success | Redirects to `/dashboard` | ✅ |

### Register (`/register`)
| Interaction | Behaviour | Status |
|---|---|---|
| Role cards | Toggle selection, only one at a time | ✅ |
| Password requirements | Listed; Zod validates all 4 rules | ✅ |
| Submit valid | POST `/api/auth/register`, then auto-sign-in | ✅ |
| Duplicate email | Error toast | ✅ |

### Forgot password (`/forgot-password`)
| Interaction | Behaviour | Status |
|---|---|---|
| Submit | POST `/api/auth/forgot-password` | ✅ |
| Success | "Check your email" card (regardless of whether email exists — no enumeration) | ✅ |
| "Try again" | Resets to form | ✅ |

### Reset password (`/reset-password`)
| Interaction | Behaviour | Status |
|---|---|---|
| Invalid token in URL | Shows "Invalid link" card immediately | ✅ |
| Password mismatch | "Passwords do not match" on confirmPassword | ✅ |
| Submit valid | POST `/api/auth/reset-password`, shows success, auto-redirect in 3s | ✅ |
| "Sign in now" | Navigates to `/login` | ✅ |

### Profile create wizard (`/dashboard/profile/create`)
| Interaction | Behaviour | Status |
|---|---|---|
| "Next" with invalid step | Zod validates current step fields before advancing | ✅ |
| "Back" | Returns to previous step without data loss | ✅ |
| Step indicators | Clickable to jump to completed steps | ✅ |
| Final submit | POST `/api/profiles`, redirect to `/dashboard/profile` | ✅ |

### Profile edit (`/dashboard/profile/edit`)
| Interaction | Behaviour | Status |
|---|---|---|
| Tab switch | Preserves unsaved changes within session | ✅ |
| URL `?tab=` | Syncs to active tab on load and navigation | ✅ |
| "Save" per tab | PUT `/api/profiles/[id]`, shows success/error toast | ✅ |
| DOB/Gender | Disabled inputs; explanatory note shown | ✅ |
| Privacy toggles | Immediate visual feedback; saved on button click | ✅ |

### Contact form (`/contact`)
| Interaction | Behaviour | Status |
|---|---|---|
| Required fields empty | Browser + HTML validation | ✅ |
| Submit | 800ms mock delay, then success state | ✅ |
| Success state | "Message sent!" with confirmation copy | ✅ |

---

## Dashboard Action Interactions

### Consent toggle (profile view)
| Interaction | Behaviour | Status |
|---|---|---|
| Toggle to publish | Confirmation dialog; POST consent API | ✅ |
| Toggle to unpublish | Confirmation; updates status immediately | ✅ |
| Status badge updates | Reflects new state without page reload | ✅ |

### Introduction actions
| Interaction | Behaviour | Status |
|---|---|---|
| Send introduction | POST `/api/introductions`; moves to PENDING | ✅ |
| Accept (target) | PUT to BOTH_APPROVED; contact shared if seeker also approved | ✅ |
| Decline | PUT to DECLINED | ✅ |
| Withdraw | PUT to WITHDRAWN | ✅ |

### Shortlist
| Interaction | Behaviour | Status |
|---|---|---|
| Add to shortlist | POST `/api/shortlist` | ✅ |
| Remove from shortlist | DELETE `/api/shortlist/[profileId]` | ✅ |
| Optimistic update | Card disappears immediately on remove | ✅ |

### Admin user actions (`AdminUserActions`)
| Interaction | Behaviour | Status |
|---|---|---|
| Suspend user | POST to admin user API with reason | ✅ |
| Unsuspend user | POST to clear suspension | ✅ |
| Confirm dialog | Required before destructive actions | ✅ |

---

## Loading States

All async operations show a loading indicator. Standard patterns:

| Pattern | Usage |
|---|---|
| `<Loader2 className="animate-spin" />` on button | Form submits |
| `disabled` on button during submit | Prevents double-submit |
| `useState("loading")` | Page-level loading (e.g. verify-email) |
| Skeleton placeholders | Server component pages with loading.tsx |

---

## Error States

| Scenario | UI response |
|---|---|
| API returns non-OK | Toast with `variant="destructive"` |
| Form validation failure | Inline red text below field |
| 404 route | Next.js `notFound()` → 404 page |
| Unauthenticated on dashboard | `redirect("/login")` from layout |
| Non-admin on admin page | `redirect("/dashboard")` from page |
| Missing token on reset-password | "Invalid link" card, no crash |

---

## Empty States

All list/grid pages have empty state messaging:

| Page | Empty state |
|---|---|
| Matches | "No matches yet" with onboarding prompt |
| Shortlist | "Nothing shortlisted yet" |
| Introductions | "No introductions sent or received" |
| Messages | "No conversations yet" |
| Notifications | "You're all caught up" |
| Admin audit log | "No audit events for this user" |

---

## Toast Notifications

Using `useToast()` from `hooks/use-toast.ts`.

| Event | Toast |
|---|---|
| Profile saved | "Basic details saved" (etc. per tab) |
| Login failed | Destructive with error message |
| Registration failed | Destructive with error message |
| Password reset sent | (success state card, not toast) |
| Contact form sent | "Message sent! We'll get back to you within 2 business days." |
| API error (generic) | "Something went wrong" + error message |

---

## Transition and Animation Quality

| Element | Quality |
|---|---|
| Sidebar collapse | Smooth 300ms ease-in-out; no layout shift |
| Mobile sidebar drawer | 300ms transition-transform |
| CTA hover states | `transition-colors` on all buttons |
| Landing hero | `animate-fade-in` entrance |
| Loading spinners | Smooth `animate-spin` rotation |
