# UI Known Issues — Rishta Platform

**Date:** 2026-12-29  
**Status:** All critical issues fixed this session. Items below are low-priority or by-design.

---

## Fixed This Session (no longer issues)

| ID | Issue | Fix |
|---|---|---|
| UI-01 | `/for-matchmakers` returns 404 | Created `app/(public)/for-matchmakers/page.tsx` |
| UI-02 | `/communities` returns 404 | Created `app/(public)/communities/page.tsx` |
| UI-03 | Playfair Display font not loaded | Added `Playfair_Display` to `app/layout.tsx` |
| UI-04 | Dashboard mobile: no navigation | Created `DashboardShell` with drawer and top bar |
| UI-05 | Landing page: custom `User` SVG instead of design system icon | Replaced with `UserRound` from lucide-react |

---

## Open Issues

### Low priority

#### UI-06: Password toggle missing aria-label
**Severity:** Low (accessibility)  
**Files:** `app/(auth)/login/page.tsx`, `app/(auth)/reset-password/page.tsx`  
**Description:** The show/hide password eye-icon button has no `aria-label`. Screen reader users cannot determine the button's purpose.  
**Fix:** Add `aria-label={showPassword ? "Hide password" : "Show password"}` to the toggle button.

#### UI-07: No "skip to main content" link
**Severity:** Low (accessibility)  
**Files:** `app/(public)/layout.tsx`, `components/dashboard/shell.tsx`  
**Description:** Keyboard-only and screen reader users must tab through the entire navigation before reaching page content.  
**Fix:** Add a visually hidden skip link as the first focusable element: `<a href="#main-content" className="sr-only focus:not-sr-only">Skip to main content</a>`

#### UI-08: Mobile sidebar drawer does not close on Escape key
**Severity:** Low  
**File:** `components/dashboard/shell.tsx`  
**Description:** The mobile sidebar drawer closes on overlay click and close-button click, but not on `Escape` key press.  
**Fix:** Add a `useEffect` keydown listener:
```tsx
useEffect(() => {
  const handler = (e: KeyboardEvent) => {
    if (e.key === "Escape") setMobileSidebarOpen(false);
  };
  document.addEventListener("keydown", handler);
  return () => document.removeEventListener("keydown", handler);
}, []);
```

#### UI-09: Pricing cards at sm/md breakpoint — compact layout
**Severity:** Low  
**File:** `app/(public)/pricing/page.tsx`  
**Description:** `grid lg:grid-cols-5` with 5 plans creates very compact cards on 768–1023px viewports. Cards are readable but tight.  
**Fix:** Consider `md:grid-cols-2 lg:grid-cols-3` with the remaining two plans wrapping, or a horizontal scroll container on mobile.

#### UI-10: Profile edit tabs wrap to two rows on small screens
**Severity:** Low  
**File:** `app/(dashboard)/dashboard/profile/edit/client.tsx`  
**Description:** 6 tabs at < 480px viewport width wrap to two rows. Visually functional but slightly awkward.  
**Fix:** Acceptable as-is for pre-launch; consider a Select dropdown fallback for very small viewports in future.

#### UI-11: Admin data tables lack mobile layout
**Severity:** Low (admin is desktop-primary)  
**Files:** Admin user/profile/report list pages  
**Description:** Data tables overflow horizontally on mobile. No explicit mobile alternative provided.  
**Note:** Admin pages are explicitly for platform administrators and are desktop-primary. Horizontal scroll is acceptable for internal tooling.

---

## By-Design (not bugs)

| Item | Explanation |
|---|---|
| Subscription upgrade buttons show "Coming Soon" | No payment processor configured. Accurate for pre-launch state. |
| Contact form does not send real emails | `setTimeout` mock in dev. Email provider not configured. |
| Pricing page shows "Payment processing is in demo mode" | Intentional pre-launch disclaimer |
| Profile DOB and Gender cannot be edited | Privacy/data integrity requirement: these are set at profile creation only |
| Profile not published without explicit consent | Core platform principle — not a bug |
| Matchmaker features hidden from non-matchmaker users | Role-based navigation; working as designed |
| Admin section hidden from non-admin users | Role-based navigation; working as designed |

---

## Deferred (post-launch)

| Feature | Notes |
|---|---|
| Dark mode | CSS variables are set up for theming but no dark mode toggle exists yet |
| Profile photos | Photo upload API exists but UI is minimal |
| Real-time notifications | Currently polling-based; WebSocket/SSE not yet implemented |
| Advanced search filters | Basic filters exist; expanded filter panel is a Phase 1 feature |
| Community-specific matching | Infrastructure present but matching rules not community-aware yet |
| Mobile native app | Out of scope for web platform phase |
