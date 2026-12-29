# Design System — Rishta Platform

**Date:** 2026-12-29

---

## Brand Identity

| Property | Value |
|---|---|
| Brand name | Rishta |
| Primary colour | Saffron / amber-brown (`#FF6B2B` / `brand-600`) |
| Colour family | Warm amber — `brand-50` through `brand-950` |
| Primary typeface | Inter (sans-serif body text) |
| Display typeface | Playfair Display (headings, wordmarks) |
| Border radius | `rounded-md` default; `rounded-xl`/`rounded-2xl` for cards |

---

## Colour Tokens

Defined in `tailwind.config.ts` and `app/globals.css`.

### Brand palette (amber / warm brown)
```
brand-50:  #FFF8F0   (page backgrounds, subtle highlights)
brand-100: #FFE8CC   (icon backgrounds, muted fills)
brand-200: #FFD199   (decorative elements)
brand-300: #FFB966   (borders, accents)
brand-400: #FF9F33   (secondary actions)
brand-500: #FF8C00   (icons, primary brand)
brand-600: #E67A00   (primary CTA bg, logo text)
brand-700: #CC6900   (hover states, dark text on light bg)
brand-800: #994F00   (deep brand)
brand-900: #663500   (very dark brand)
brand-950: #331A00   (almost black brand)
```

### Semantic CSS variables
```css
--background          Page background
--foreground          Primary text
--card                Card/surface background
--card-foreground     Card text
--primary             Primary action colour
--primary-foreground  Text on primary
--secondary           Secondary fill
--muted               Subtle backgrounds
--muted-foreground    Subdued text
--accent              Accent fill
--border              Default border colour
--input               Input border
--ring                Focus ring
--destructive         Error/danger colour
--brand               Brand primary (--brand-600)
```

---

## Typography

### Font loading (`app/layout.tsx`)
```tsx
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });
// Applied to <body>: `${inter.variable} ${playfair.variable} font-sans antialiased`
```

### Tailwind font families (`tailwind.config.ts`)
```
font-sans    → Inter (--font-inter)
font-display → Playfair Display (--font-playfair)
font-serif   → Georgia, serif (fallback)
```

### Usage patterns
| Class | Usage |
|---|---|
| `font-display font-bold` | Brand wordmark, section hero headings |
| `font-bold tracking-tight` | Page H1/H2 headings |
| `font-semibold` | Card titles, section headings |
| `font-medium` | Nav items, labels |
| `text-muted-foreground` | Descriptive secondary text |
| `text-xs` / `text-sm` | Supporting content, metadata |

---

## Component Library

### shadcn/ui components in use
Located in `components/ui/`:
- `button` — with custom `brand` and `brand-outline` variants
- `badge` — with `success`, `warning`, `info`, `brand` variants
- `card`, `card-header`, `card-content`, `card-title`, `card-description`
- `input`, `label`, `textarea`
- `select`, `select-trigger`, `select-content`, `select-item`
- `dialog`, `sheet`
- `tabs`, `tabs-list`, `tabs-trigger`, `tabs-content`
- `avatar`, `avatar-image`, `avatar-fallback`
- `separator`
- `switch`
- `progress`
- `toast` / `toaster`
- `dropdown-menu`
- `tooltip`

### Button variants (`components/ui/button.tsx`)
```
default        Primary action (uses CSS --primary)
destructive    Danger action (red)
outline        Secondary bordered
secondary      Subtle fill
ghost          No border, hover only
link           Underline-on-hover text link
brand          Filled brand colour (amber)
brand-outline  Bordered brand colour
```

### Badge variants (`components/ui/badge.tsx`)
```
default      Neutral
secondary    Subtle grey
destructive  Red
outline      Bordered no fill
success      Green
warning      Amber
info         Blue
brand        Brand amber
```

---

## Layout System

### Public pages
- Wrapper: `<PublicLayout>` in `app/(public)/layout.tsx`
- Max width: `container` (default) or `container-narrow` (marketing pages)
- Nav: sticky top nav with logo, links, sign in / register CTA
- Footer: 4-column links grid + legal bar

### Auth pages
- Wrapper: `<AuthLayout>` in `app/(auth)/layout.tsx`
- Centred card layout, max-width `sm`
- Logo at top

### Dashboard pages
- Wrapper: `<DashboardShell>` in `components/dashboard/shell.tsx` (client)
- Desktop: persistent collapsible sidebar (64px collapsed / 256px expanded) + main content area
- Mobile: hidden sidebar with hamburger trigger, full-height drawer, black overlay backdrop
- Mobile top bar: 56px fixed header with hamburger + wordmark
- Main content: `flex-1 overflow-y-auto p-4 md:p-6`

---

## Spacing & Sizing

| Token | Value | Usage |
|---|---|---|
| `h-14` | 56px | Mobile dashboard header |
| `h-16` | 64px | Sidebar header |
| `w-16` | 64px | Sidebar collapsed width |
| `w-64` | 256px | Sidebar expanded width |
| `p-4 md:p-6` | 16px / 24px | Dashboard page padding |
| `space-y-5` / `space-y-6` | 20px / 24px | Card stack gaps |
| `gap-4` / `gap-6` | 16px / 24px | Grid gutters |

---

## Iconography

Library: `lucide-react`

| Context | Size | Class |
|---|---|---|
| Sidebar navigation | 16px | `h-4 w-4` |
| Card icons, inline text | 16px | `h-4 w-4` |
| Feature icons, section markers | 20–24px | `h-5 w-5` / `h-6 w-6` |
| Large decorative / success states | 40–56px | `h-10 w-10` / `h-14 w-14` |

---

## Animation

| Class | Effect |
|---|---|
| `animate-fade-in` | Hero section entrance (custom keyframe in `globals.css`) |
| `animate-spin` | Loading spinners on `Loader2` icon |
| `transition-colors` | Hover state transitions on interactive elements |
| `transition-all duration-300 ease-in-out` | Sidebar collapse/expand |
| `transition-transform duration-300 ease-in-out` | Mobile sidebar drawer slide |

---

## Responsive Breakpoints

| Breakpoint | Width | Behaviour |
|---|---|---|
| (default) | 0px+ | Single column, mobile-first |
| `sm:` | 640px+ | Flex row for hero buttons, etc. |
| `md:` | 768px+ | Desktop sidebar appears; 2-col grids |
| `lg:` | 1024px+ | 3-col grids; wider containers |

---

## Form Patterns

All forms use `react-hook-form` + `zod` resolver.

Standard pattern:
```tsx
const schema = z.object({ field: z.string().min(1) });
const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });
// Error: <p className="text-xs text-destructive">{errors.field?.message}</p>
// Loading: <Loader2 className="mr-2 h-4 w-4 animate-spin" />
```

Toast notifications used for all success/error feedback via `useToast()`.
