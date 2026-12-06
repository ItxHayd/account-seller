# Design

<!-- impeccable:design-schema 1 -->

## World

trustworthy-marketplace

## Tokens

### Color

| Token | Value | Role |
|-------|-------|------|
| `--color-primary-50` | `#eef2ff` | Primary tint |
| `--color-primary-100` | `#e0e7ff` | Primary light |
| `--color-primary-200` | `#c7d2fe` | Primary lighter |
| `--color-primary-300` | `#a5b4fc` | Primary muted |
| `--color-primary-400` | `#818cf8` | Primary mid |
| `--color-primary-500` | `#6366f1` | Primary brand |
| `--color-primary-600` | `#4f46e5` | Primary strong |
| `--color-primary-700` | `#4338ca` | Primary darker |
| `--color-primary-800` | `#1e293b` | Primary deep |
| `--color-primary-900` | `#0f172a` | Primary darkest (ink) |
| `--color-primary` | `#0f172a` | Primary default |
| `--color-primary-foreground` | `#ffffff` | On-primary |
| `--color-primary-dark` | `#1e293b` | Primary hover |
| `--color-secondary` | `#f1f5f9` | Secondary surface |
| `--color-secondary-foreground` | `#0f172a` | On-secondary |
| `--color-ink` | `#0f172a` | Body text |
| `--color-muted` | `#64748b` | Muted text |
| `--color-line` | `#e2e8f0` | Borders/dividers |
| `--color-accent` | `#f97316` | Accent (editorial orange) |
| `--color-accent-foreground` | `#ffffff` | On-accent |
| `--color-success` | `#16a34a` | Success/positive |
| `--color-warning` | `#d97706` | Warning/caution |
| `--color-danger` | `#dc2626` | Error/destructive |

### Typography

| Token | Value |
|-------|-------|
| `--font-sans` | `"Inter", ui-sans-serif, system-ui, sans-serif` |
| Base size | `1rem` (16px) |
| Heading weights | `700` (bold) |
| Body weight | `400` (regular) |
| Semibold weight | `600` |

### Spacing

- Base unit: `4px` (Tailwind default)
- Card radius: `0.75rem` (`--radius-card`)
- Section vertical rhythm: `py-14` / `py-16` (3.5rem / 4rem)
- Container max-width: `max-w-7xl` (80rem / 1280px)

### Shadows

- Card default: `shadow-sm` (`0 1px 2px 0 rgb(0 0 0 / 0.05)`)
- Card hover: `shadow-md` (`0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)`)

## Components

### Button

Five variants: `primary`, `secondary`, `outline`, `ghost`, `danger`
Three sizes: `sm` (h-9), `md` (h-11), `lg` (h-12)
Base: `inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-55`

### LinkButton

Router-aware anchor styled identically to Button. Accepts same `variant` and `size` props.

### Card

- Base: `bg-white rounded-card border border-line shadow-sm`
- Interactive variant adds `transition hover:shadow-md hover:border-primary-200`
- Sub-components: `CardHeader`, `CardTitle`, `CardBody`, `CardFooter`

### Badge

Tones: `success` (green), `warning` (amber), `danger` (red), `info` (primary), `neutral` (slate)
Format: `inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset`

Domain badges:
- `EligibilityBadge`: `eligible` (success), `restricted` (warning), `ineligible` (danger), null (neutral "Pending review")
- `AssetStatusBadge`: maps asset status to tone/label
- `TransactionStatusBadge`: maps transaction journey statuses with contextual icons
- `VerificationBadge`: maps verification status

### ListingCard

Composite marketplace card used across home, marketplace, saved, and related rails.
Structure:
1. Cover image (h-40, gradient fallback with category initials)
2. Eligibility badge (top-left)
3. Optional bookmark (top-right)
4. Category label (uppercase, tracking-wide)
5. Title (line-clamp-2, group-hover:text-primary-700)
6. Description (line-clamp-2, text-slate-600)
7. Metrics row: revenue (TrendingUp + green), age, location
8. Price (bold, large) + "Offers considered" when negotiable
9. Verified seller badge (success) when applicable

Hover: border-primary-200 + shadow-md

### SectionHeading

Reusable section header with optional:
- Eyebrow/kicker (text-xs font-semibold uppercase tracking-widest text-primary-500)
- Title (text-2xl font-bold tracking-tight text-ink, sm:text-3xl)
- Description (text-slate-600)
- Trailing action

### Metric

Stat display used in asset detail:
- Icon in h-7 w-7 rounded-md bg-primary-50 text-primary-700
- Value: text-sm font-semibold text-ink tabular-nums
- Label: text-xs text-muted

### States

- `Spinner`: centered Loader2 + label
- `SkeletonGrid`: listing-shaped pulse animation grid
- `ErrorState`: red-50 card with TriangleAlert, title, message, retry button
- `EmptyState`: dashed border card with icon, title, message, optional action
- `NoListings`: marketplace-specific empty state with "Clear filters" + "List your asset"

### Pagination

Page number buttons with ellipsis, prev/next, active state highlighted.

### Form Controls

Consistent `CONTROL` class: `w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-200`

Checkbox: `h-4 w-4 rounded border-line text-primary focus:ring-primary-400`

Select: same as CONTROL

## Layout Patterns

### Page Container

`mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8`

### Section Dividers

`border-b border-line` or `border-y border-line` with alternating `bg-white` / `bg-slate-50` backgrounds

### Grid Systems

- 2-col mobile → 3-col tablet → 4-col desktop: `grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4`
- 1-col → 2-col → 3-col: `grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3`
- 2-col → 3-col → 5-col: `grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5`
- Sidebar + main: `grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]` with `lg:sticky lg:top-24 lg:self-start` sidebar

### Sticky Elements

- Marketplace filters: `lg:sticky lg:top-24 lg:self-start`
- Asset detail purchase panel: `lg:sticky lg:top-24 lg:self-start`

## Visual World Rationale

**Trust-oriented deep slate-indigo primary** communicates security, professionalism, and stability—essential for high-value digital asset transactions. The restrained palette (primary + neutral + semantic states) avoids distraction and keeps focus on listings and data.

**Inter font** provides excellent readability at all sizes, professional neutrality, and broad language support for an international marketplace.

**Card-based listings with consistent hover elevation** create a familiar, scannable marketplace rhythm. The h-40 cover image provides visual identification without overwhelming the data.

**Sticky filter sidebar and purchase panel** keep critical actions accessible during scroll, respecting the Operate mode of dashboard and detail pages.

**Verified badges (ShieldCheck, green tones) throughout** reinforce the core trust proposition at every decision point.

## Contrast Notes (Known Issues)

Detector findings reveal several contrast gaps requiring fixes:

1. **Hero search placeholder** (`text-slate-400` on white): 2.6:1 → needs ≥4.5:1
2. **Category card kickers** (text-primary-500 on white): 4.47:1 → needs ≥4.5:1
3. **ListingCard gradient overlay text** (text-primary-300 on gradient): 1.8:1 → needs ≥3:1 for large text
4. **ListingCard metric labels** (text-success on white): 3.3:1 → needs ≥4.5:1
5. **Footer links** (white on white): 1.0:1 → critical failure
6. **Marketplace filter placeholder** (text-slate-500 on white): 3.4:1 → needs ≥4.5:1
7. **Admin dashboard border text** (text-slate-500 on white): 2.6:1 → needs ≥4.5:1

## Anti-Patterns to Remove

1. **Kicker/eyebrow above heading** (banned): Used in 6 locations (SectionHeading eyebrow prop)
2. **Icon tile stacked above heading** (slop): 4 occurrences in TrustPillars
3. **Straggler words** (advisory): Multiple paragraph endings with single words

## Motion

- Page transitions: `scroll-behavior: smooth` on html
- Card hover: `transition` on border/shadow (default 150ms)
- Button/LinkButton: `transition-colors`
- Skeleton: `animate-pulse`
- Accordion chevron: `transition-transform rotate-180`
- Reduced motion respected via `@media (prefers-reduced-motion: reduce)`

## Icon System

Lucide React icons throughout, consistently sized:
- Inline with text: `h-4 w-4` or `h-3.5 w-3.5`
- In badge/icon containers: `h-3.5 w-3.5` to `h-4.5 w-4.5`
- Feature icons: 36x36px container (h-9 w-9) with h-4.5 w-4.5 icon

## Image Treatment

- Listing covers: object-cover, h-40, lazy-loaded
- Gradient fallback: `bg-gradient-to-br from-primary-50 to-slate-100` with category initials
- Hero image: none (uses typography + search)

## Accessibility

- Semantic HTML (nav, header, main, section, aside, article)
- ARIA labels on icon-only buttons
- Focus-visible outlines on all interactive elements
- `sr-only` labels for form inputs without visible labels
- `tabular-nums` on monetary values
- `text-wrap: balance` on headings
- `prefers-reduced-motion` media query disables animations

## Dark Mode

Not implemented. Light-only design per current token set.

## Responsive Breakpoints

- Mobile: `< 640px` (default)
- Tablet: `sm:` `≥ 640px`
- Desktop: `lg:` `≥ 1024px`
- Wide: `xl:` `≥ 1280px`

## Reference Image

`public/hero.png` (if present) or first viewport of deployed home page at 1440x900.