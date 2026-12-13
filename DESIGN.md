# Design

<!-- impeccable:design-schema 1 -->

## World

trustworthy-marketplace

## Direction

**Cobalt & Warm Ivory** — an editorial, light-only design system for a high-trust
digital-asset marketplace. Warm ivory paper surfaces (`#FFFDF9` cards on a
`#F4EFE6` canvas) with crisp 1px borders, deep Cobalt primary actions, Verified
Teal trust signals, and Warm Amber featured highlights. Spec:
`cobalt_warm_ivory_design_system.md` (the source of truth for palette, type,
and motion values). Dark mode and the brand-mark emblem are deferred.

## Tokens

All values live in the single `@theme` block in `src/index.css`. The
`slate-*` and `neutral-*` ramps are deliberate duplicates of one ivory ramp
so that ~190 hardcoded default-palette usages reskin via `@theme` value
remaps without file edits; `red-*`, `green-*`, and `amber-*` default ramps
are likewise remapped onto the semantic palette.

### Color

#### Brand (Cobalt)

| Token | Value | Role |
|-------|-------|------|
| `--color-primary-50` | `#dde1ff` | Cobalt-90 tint |
| `--color-primary-100` | `#b8c4ff` | Cobalt-80 |
| `--color-primary-200` | `#a5b4f5` | |
| `--color-primary-300` | `#6d89fa` | Cobalt-60 |
| `--color-primary-400` | `#3755c3` | Cobalt-40 |
| `--color-primary-500` | `#1e40af` | Cobalt-30 — single primary action color |
| `--color-primary-600` | `#1e40af` | Collapsed with 500 (no cobalt step in spec) |
| `--color-primary-700` | `#002584` | Cobalt-20, hover/strong |
| `--color-primary-800` | `#001453` | Cobalt-10 |
| `--color-primary-900` | `#001453` | Collapsed with 800 |
| `--color-primary-950` | `#000d33` | Deepest cobalt |
| `--color-primary` | `#1e40af` | Default |
| `--color-primary-foreground` | `#ffffff` | On-primary |
| `--color-primary-dark` | `#002584` | Hover |

#### Accent (Warm Amber)

| Token | Value | Role |
|-------|-------|------|
| `--color-accent` | `#ffdcc3` | Spec amber highlight fill |
| `--color-accent-400` / `500` | `#ffdcc3` | Collapsed (spec value) |
| `--color-accent-700` | `#532a00` | On-amber text |
| `--color-accent-foreground` | `#532a00` | |

Accent is used in fills and gradients only — never as text on light
backgrounds (its 500/600+ steps fail AA at text sizes).

#### Neutral (Warm Ivory)

| Token | Value | Role |
|-------|-------|------|
| `--color-neutral-50` | `#f4efe6` | Page canvas / sunken surface |
| `--color-neutral-100` | `#efe7d9` | Tonal fill |
| `--color-neutral-200` / `300` | `#dfd7c8` | Collapsed — single border tone |
| `--color-neutral-400` | `#c6b99f` | |
| `--color-neutral-500` / `600` | `#6f6349` | Collapsed — AA body/secondary text (4.81:1 worst case on neutral-100) |
| `--color-neutral-700` | `#444653` | text-secondary |
| `--color-neutral-800` | `#2e3541` | border-dark (reserved for dark mode) |
| `--color-neutral-900` | `#151c27` | on-surface (ink) |
| `--color-neutral-950` | `#0c141f` | |

The `slate-*` ramp mirrors these exact values.

#### Semantic

| Token | Value | Role |
|-------|-------|------|
| `--color-white` | `#fffdf9` | Card surface (never pure white) |
| `--color-surface` | `#fffdf9` | |
| `--color-surface-sunken` | `#f4efe6` | Tonal field background |
| `--color-secondary` | `#f4efe6` | Secondary surface |
| `--color-ink` | `#151c27` | Body/heading text |
| `--color-muted` | `#444653` | Secondary text |
| `--color-line` | `#dfd7c8` | Single border/divider tone |
| `--color-success` | `#006a63` | Verified Teal |
| `--color-escrow` | `#99efe5` | Escrow pill background |
| `--color-on-escrow` | `#003733` | Escrow pill text |
| `--color-warning` | `#8a4b08` | Caution (amber-600 = same value) |
| `--color-danger` | `#ba1a1a` | Spec error (red-600 = same value) |

### Typography

Three families, loaded via `<link>` in `index.html` (Outfit 400–800, Inter
400–700, IBM Plex Mono 400–600):

| Token / style | Family | Size/line | Weight | Tracking |
|---------------|--------|-----------|--------|----------|
| `--font-display` | Outfit | 44/50 (mobile 32/38) | 700 | −0.02em |
| headline-lg | Outfit | 28/34 | 700 | −0.02em |
| headline-md | Outfit | 20/26 | 700 | −0.02em |
| title-md | Outfit | 16/22 | 700 | −0.01em |
| `--font-sans` (body) | Inter | 14/20 | 400 | 0 |
| body-sm | Inter | 12.5/18 | 400 | 0 |
| label | Inter | 13/18 | 600 | 0 |
| `--font-mono` prices | IBM Plex Mono | 16/22 | 600 | 0 |
| `--font-mono` badges | IBM Plex Mono | 12/16 | 600, uppercase | −0.02em |

Minimum readable size: 12px. Prices, counts, and badges set in mono with
`tabular-nums`. Status badges are uppercase mono (`ESCROW PROTECTED`,
`FEATURED`).

### Spacing & Layout

- 4px/8px spatial rhythm; section spacing 48px.
- Container: `--container-max: 75rem` (1200px) with 24px padding
  (`--container-padding`).
- Mobile: fluid grid, 16px margins.

### Radii

| Token | Value | Used by |
|-------|-------|---------|
| `--radius-card` | 0.75rem (12px) | Cards, panels (`rounded-card`) |
| `--radius-button` | 0.5rem (8px) | Buttons, inputs |
| `--radius-badge` | 0.375rem (6px) | Badges, pills |

`rounded-xl` (Tailwind, 12px) equals `rounded-card`; both are the card tone.

### Shadows

Tonal separation over heavy shadows; ambient elevation reserved for hovers,
modals, and popovers:

- `shadow-sm` `0 1px 3px 0 rgb(21 28 39 / 0.05)` — resting cards
- `shadow-md` `0 2px 6px -1px rgb(21 28 39 / 0.06)` — hover
- `shadow-lg` / `xl` `0 10px 28px rgb(21 28 39 / 0.06)` — popovers, modals
- `shadow-glow` — 1px cobalt ring + 30px cobalt bloom (featured cards)
- `shadow-glow-accent` — same geometry in amber (featured highlights)

### Motion

| Token | Value | Use |
|-------|-------|-----|
| `--transition-fast` | 120ms ease-out | State changes (hover, press) |
| `--transition-base` | 220ms cubic-bezier(0.2,0,0,1) | Surface enter |
| `--transition-exit` | 150ms cubic-bezier(0.3,0,1,1) | Surface exit |
| `--transition-slow` | 300ms | Card hover lift |

Button press feedback is GSAP-driven (concrete `rgba()` shadow values,
intentionally not `var()` — GSAP tweens need interpolatable literals);
animation logic in the 12 GSAP files is untouched by the reskin.

### Z-index

`--z-dropdown` 100 → `--z-toast` 800 in 100-steps.

## Components

### Button

Variants: `primary`, `secondary`, `outline`, `ghost`, `danger`
(danger = `bg-red-600` = `#ba1a1a`). Sizes: `sm` h-9, `md` h-11, `lg` h-12.
Base: `rounded-xl font-semibold transition-all duration-150` + GSAP
press-lift. `LinkButton` wraps the same styles in a router anchor. Purchase
CTA label across the app: **"Buy Access"**.

### Badge

Default export (`import Badge` — not named). Mono uppercase base:
`rounded-md px-2 py-0.5 font-mono text-xs font-semibold uppercase
tracking-[-0.02em] ring-1 ring-inset`. Tones: `success`, `warning`, `danger`,
`info` (primary), `neutral`. `EscrowBadge` renders the spec escrow pill:
`bg-escrow text-on-escrow` (measured 9.93:1).

### ListingCard / AnimatedListingCard

Composite card: cover (h-40, gradient + initials fallback), optional ESCROW
pill overlay, category eyebrow (mono uppercase), title (line-clamp-2),
description, metrics row, mono price, transfer detail line (seats / admin
login / billing / API keys — one concrete transfer fact per card), verified
seller badge, bookmark toggle (`aria-label` + `aria-hidden` icon).
Hover: `border-primary-200` + `shadow-md`. Animated variant adds staggered
entrance and `shadow-glow` on featured.

### Field

Tonal input: `rounded-lg border-line bg-surface-sunken` (inputs sit on the
ivory sunken tone, not white). Mobile `text-base` (16px) prevents iOS zoom;
`sm:text-sm` on larger screens. Shared `FieldShell` renders label +
`role="alert"` error + hint.

### States

`Spinner`, `SkeletonGrid` (ivory pulse), `ErrorState` (`red-50` card),
`EmptyState` (dashed `border-line`), `NoListings` ("Clear filters" +
"List your asset").

### Pagination

`aria-label`ed prev/next chevrons, `aria-current="page"` on the active
number, `opacity-45` disabled.

## Layout Patterns

- Page container: `mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8`
- Sections: `border-b border-line` with alternating `bg-white` /
  `bg-slate-50` (= `#f4efe6`) backgrounds
- Sticky sidebar / purchase panel: `lg:sticky lg:top-24 lg:self-start`
- Grids: 1→2→3 and 1→2→3→4 listing grids, 4/8px gutters

## Voice

Direct, transparent, no hype. Sentence case for titles and buttons; uppercase
mono for status badges. Purchase CTA is always **"Buy Access"** (the detail
page's purchase submit button); "List your asset" for the seller CTA.
Placeholders below AA are accepted (they are not content); all static text
meets WCAG 2.1 AA.

## Contrast (measured, WCAG 2.1)

| Pair | Ratio |
|------|-------|
| White on `#1e40af` (primary) | 8.72:1 |
| White on `#002584` (primary-700) | 13.14:1 |
| Ink `#151c27` on white / sunken | 16.84 / 14.94:1 |
| Muted `#444653` on white / 100 / 50 | 9.20 / 8.16 / 7.61:1 |
| `#6f6349` (500/600 step) on white / neutral-100 | 5.81 / 4.81:1 |
| On-escrow `#003733` on `#99efe5` | 9.93:1 |
| Success-700 on success-50 | 9.54:1 |
| Amber-900 on amber-50 | 16.06:1 |
| Accent-700 on accent-400 | 9.58:1 |
| Danger on red-50 | 5.61:1 |
| White on danger `#ba1a1a` | 6.46:1 |

Known accepted sub-AA cases: `red-500` `#d65454` on `red-50` = 3.47:1 —
used only for the decorative "Saved" heart **icon fill** (its label uses
`text-ink`); `neutral-400` in the dark footer (white hover context). All
body/secondary text passes 4.5:1 on every light surface.

## Accessibility

- Semantic landmarks (nav, header, main, section, aside, article)
- `aria-label` on all icon-only buttons (bookmark, notifications, mobile
  menu, pagination); decorative icons `aria-hidden`
- `focus-visible` outlines on interactive elements
- `tabular-nums` on prices/counts
- `prefers-reduced-motion` gate: all CSS animations/transitions collapse to
  0.01ms; GSAP checks the media query before animating

## Icon System

Lucide React throughout: `h-4 w-4` inline with text, `h-5 w-5` in 40px
controls. Filled state via `fill-current` + color token.

## Motion

Crisp and understated (spec). Animate `transform`/`opacity` only. Skeletons
use `animate-pulse`; page scroll is Lenis-smoothed (not CSS). Reduced motion
fully honored.

## Known Debt

- ~24 `transition-all` utilities (motion audit; narrow when components are
  next touched)
- `red-500` on `red-50` is AA-large-only — acceptable for icon fills, not
  text
- Dark mode + brand-mark emblem: deferred per spec (light-only ship)
