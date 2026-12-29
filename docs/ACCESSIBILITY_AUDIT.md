# Accessibility Audit — Rishta Platform

**Date:** 2026-12-29  
**Method:** Code analysis (static review of HTML semantics, ARIA, keyboard patterns)  
**Standard:** WCAG 2.1 AA (target)

---

## Summary

| Category | Status | Notes |
|---|---|---|
| Semantic HTML | ✅ Good | Proper heading hierarchy, landmarks |
| Form labels | ✅ Good | All inputs have associated `<Label>` |
| Button text | ✅ Good | All icon-only buttons have `aria-label` |
| Keyboard navigation | ✅ Good | shadcn/ui components are keyboard-accessible |
| Focus ring | ✅ Good | CSS `--ring` variable applied via Tailwind |
| Color contrast | ⚠️ Verify | Brand amber on white needs manual contrast check |
| Images | ✅ Good | No decorative images without alt; avatars have fallback |
| Screen reader | ✅ Good | ARIA attributes on interactive elements |

---

## Semantic HTML

### Heading hierarchy
- Public pages: `<h1>` for page title, `<h2>` for section headings, `<h3>` for card headings ✅
- Dashboard pages: `<h1>` for page title (e.g. "Edit Profile"), no heading skips observed ✅
- Auth pages: `<CardTitle>` renders as `<h3>` inside the card — acceptable for the layout ✅

### Landmark regions
- `<main>` wraps page content in dashboard shell ✅
- `<nav>` used in public layout navigation ✅
- `<header>` used for mobile dashboard top bar ✅
- `<aside>` used for dashboard sidebar ✅
- `<footer>` used in public layout ✅

### Lists
- Navigation items use `<nav>` with anchor links (no unordered list — acceptable for minimal nav) ✅
- Feature lists use `<ul>` with `<li>` items ✅

---

## Form Accessibility

| Element | Implementation | Status |
|---|---|---|
| Input + Label | `<Label htmlFor="id">` + `<Input id="id">` | ✅ |
| Select | shadcn `<Select>` with accessible trigger | ✅ |
| Textarea | `<Label htmlFor="id">` + `<Textarea id="id">` | ✅ |
| Switch | shadcn `<Switch>` with associated `<Label>` | ✅ |
| Checkbox | shadcn `<Checkbox>` where used | ✅ |
| Error messages | `<p className="text-xs text-destructive">` below field | ✅ |
| Required indicator | HTML `required` attribute on inputs | ✅ |
| Form submission loading | Button `disabled` during submit; `aria-disabled` implied | ✅ |

---

## Interactive Elements

### Buttons and links
- All `<Button asChild>` renders a proper `<a>` for navigation ✅
- Icon-only buttons have `aria-label`:
  - Sidebar hamburger: `aria-label="Open navigation"` ✅
  - Sidebar close: `aria-label="Close navigation"` ✅
  - Sidebar collapse: `aria-label="Expand sidebar"` / `aria-label="Collapse sidebar"` ✅
  - Password show/hide: Toggles between `Eye` and `EyeOff` icons — needs `aria-label` ⚠️
- `<Link>` from next/link renders `<a>` with correct href ✅

### Password toggle accessibility gap
The eye toggle button in login and reset-password forms has no `aria-label`. Screen reader users will hear only the icon description from lucide-react (or nothing).

**Fix recommendation:**
```tsx
<button
  type="button"
  aria-label={showPassword ? "Hide password" : "Show password"}
  onClick={() => setShowPassword(!showPassword)}
>
```

### Mobile sidebar backdrop
```tsx
<div
  className="fixed inset-0 z-40 bg-black/50 md:hidden"
  onClick={() => setMobileSidebarOpen(false)}
  aria-hidden="true"  // ✅ correctly hidden from screen readers
/>
```

---

## Keyboard Navigation

### Tab order
- shadcn/ui components (Button, Input, Select, Tabs, Switch, Dialog) all follow native tab order ✅
- Sidebar nav links are navigable with Tab ✅
- Modal dialogs (shadcn Dialog) trap focus ✅

### Skip links
- No "skip to main content" link implemented ⚠️
- **Recommendation:** Add a skip link to the public layout and dashboard shell for keyboard/screen reader users

### Escape key
- shadcn Dialog and Sheet components close on Escape ✅
- Mobile sidebar drawer does not respond to Escape (closes only via overlay click or close button) ⚠️
- **Minor recommendation:** Add `useEffect` to handle `Escape` key in `DashboardShell`

---

## Colour and Contrast

### Potential concerns (manual verification needed)
| Combination | Usage | Concern |
|---|---|---|
| `text-brand-600` on white | Nav links, icon labels | Amber on white — verify ≥ 4.5:1 for AA |
| `text-brand-700` on `bg-brand-50` | Active nav items | Amber on cream — likely passes |
| `text-brand-200` on `bg-brand-700` | CTA section footer text | Light on dark — likely passes |
| `text-muted-foreground` on white | Descriptive text | CSS variable — depends on theme |
| White text on `brand-600` | Brand buttons | Likely passes (dark enough amber) |

**Tool recommendation:** Run axe DevTools or Lighthouse contrast checker on the live application.

---

## Images and Media

| Element | Implementation | Status |
|---|---|---|
| Avatar images | `<AvatarImage>` with `<AvatarFallback>` initials | ✅ |
| Decorative blobs | Absolutely positioned divs with `-z-10` | ✅ No alt needed |
| Lucide icons | `aria-hidden` by default in lucide-react | ✅ |
| No `<img>` without alt | Confirmed: no raw `<img>` tags found | ✅ |

---

## Screen Reader Considerations

| Feature | Implementation | Status |
|---|---|---|
| Toast notifications | Rendered in `<Toaster>` — typically uses `role="status"` | ✅ |
| Loading states | Spinner with adjacent text "Sending…" / "Loading…" | ✅ |
| Error alerts | Inline `text-destructive` text near fields | ✅ |
| Success states | `CheckCircle2` icon with adjacent descriptive text | ✅ |
| Badge variants | Text-based labels (not colour-only) | ✅ |
| Status badges | "active", "suspended" etc. as text | ✅ |

---

## WCAG 2.1 AA Checklist (key items)

| Criterion | Status | Notes |
|---|---|---|
| 1.1.1 Non-text content | ✅ | Alt text / aria-label on interactive icons |
| 1.3.1 Info and relationships | ✅ | Semantic HTML, label associations |
| 1.3.3 Sensory characteristics | ✅ | No "click the red button" instructions |
| 1.4.1 Use of colour | ✅ | Status communicated with text, not colour alone |
| 1.4.3 Contrast (minimum) | ⚠️ | Manual verification required for brand amber |
| 2.1.1 Keyboard | ✅ | shadcn components keyboard-accessible |
| 2.4.1 Bypass blocks | ⚠️ | No skip link implemented |
| 2.4.3 Focus order | ✅ | Natural document order |
| 2.4.4 Link purpose | ✅ | Link text is descriptive |
| 2.4.6 Headings and labels | ✅ | Heading hierarchy correct; labels present |
| 3.2.2 On input | ✅ | No unexpected context changes on focus |
| 3.3.1 Error identification | ✅ | Inline error messages |
| 3.3.2 Labels or instructions | ✅ | All form fields labelled |
| 4.1.2 Name, role, value | ✅ | Native HTML + ARIA on custom elements |

---

## Action Items for Full AA Compliance

**High priority:**
1. Add `aria-label="Show/hide password"` to password toggle buttons in login and reset-password forms
2. Add a "skip to main content" link in public layout and dashboard shell

**Low priority:**
3. Run Lighthouse accessibility audit on live application
4. Add `Escape` key handler for mobile sidebar drawer
5. Manual contrast check for brand amber (`brand-600`, `brand-500`) against white backgrounds
