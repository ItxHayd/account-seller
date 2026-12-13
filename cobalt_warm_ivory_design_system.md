---
name: "Cobalt & Warm Ivory"
description: "Editorial SaaS & digital asset marketplace design system pairing deep cobalt and verified teal with warm ivory surfaces and amber highlights."
---

## Overview

**Cobalt & Warm Ivory** is a light-first, editorial design system built for a digital asset marketplace selling SaaS accounts, licenses, and software businesses. Buyers evaluating high-trust digital transfers need immediate clarity, verifiable signals, and zero visual clutter.

- **Brand Personality:** Credible, editorial, transparent, and sharp.
- **Target Audience:** Indie founders, agencies, and operators buying or selling verified SaaS accounts, licenses, and micro-SaaS assets.
- **Design Style:** Modern Editorial SaaS — warm ivory paper surfaces (`#FFFDF9` cards over `#F4EFE6` canvas panels) anchored by crisp 1px borders, deep Cobalt (`#1E40AF`) primary actions, Verified Teal (`#006A63`) trust indicators, and Warm Amber (`#FFDCC3`) featured highlights.
- **Brand Mark:** A geometric diamond-key rune emblem combining a portal diamond with a keystroke axis, rendered in Cobalt, Teal, and Amber.

## Colors

The palette uses **Cobalt** as the single primary action color, **Teal** for escrow and instant-verification trust signals, **Amber** for featured/lifetime highlights, and **Warm Ivory** neutrals for comfortable, low-glare reading.

- **Primary (Cobalt):** `#1E40AF` (light) / `#B8C4FF` (dark). Reserved for primary purchase CTAs ("Buy Access") and active brand anchors.
- **Teal (Verified Trust):** `#006A63` (light) / `#80D5CB` (dark), plus `#99EFE5` with `#003733` text for light-mode escrow pills.
- **Amber (Highlight):** Pale warm amber `#FFDCC3` with `#532A00` text in light mode; `#FFB77D` with `#2F1500` text in dark mode.
- **Surfaces & Neutrals:** `#FFFDF9` card surfaces on `#F4EFE6` page panels in light mode; `#0C141F` card surfaces in dark mode, with `#444653` secondary text and crisp `#DFD7C8` / `#2E3541` borders.

```yaml
colors:
  page-bg: "#F4EFE6"
  text-secondary: "#444653"
  border-light: "#DFD7C8"
  border-dark: "#2E3541"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  cobalt-10: "#001453"
  cobalt-20: "#002584"
  cobalt-30: "#1E40AF"
  cobalt-40: "#3755C3"
  cobalt-60: "#6D89FA"
  cobalt-80: "#B8C4FF"
  cobalt-90: "#DDE1FF"
  light:
    primary: "#1E40AF"
    on-primary: "#FFFFFF"
    teal: "#006A63"
    on-teal: "#FFFFFF"
    escrow-bg: "#99EFE5"
    on-escrow: "#003733"
    amber: "#FFDCC3"
    on-amber: "#532A00"
    surface: "#FFFDF9"
    on-surface: "#151C27"
  dark:
    primary: "#B8C4FF"
    on-primary: "#002584"
    teal: "#80D5CB"
    on-teal: "#003733"
    amber: "#FFB77D"
    on-amber: "#2F1500"
    surface: "#0C141F"
    on-surface: "#DCE2F3"
```

## Typography

A three-family hierarchy pairs **Outfit** for confident geometric headlines, **Inter** for clean UI and buyer transfer details, and **IBM Plex Mono** for prices, badges, and verification metadata. Minimum readable body/label size across the system is `12px`.

```yaml
typography:
  display-lg:
    fontFamily: "Outfit"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 50px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: "Outfit"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: "Outfit"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: "Outfit"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.02em
  title-md:
    fontFamily: "Outfit"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: -0.01em
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12.5px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
  mono-price:
    fontFamily: "IBM Plex Mono"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  mono-badge:
    fontFamily: "IBM Plex Mono"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: -0.02em
```

## Layout & Spacing

The layout uses a **Fluid Grid** on mobile (`< 768px`, 16px page margins) and a **Fixed-Max-Width 12-Column Grid** on desktop (`max-width: 1200px`, 24px gutters and margins). Built on a strict `4px` / `8px` spatial rhythm so cards, panels, and metadata rows align cleanly.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  section: 48px
```

## Elevation & Depth

Hierarchy relies on **tonal surface separation** and **crisp 1px borders** rather than heavy drop shadows:

- **Panel Framing:** Place `#FFFDF9` light listing cards inside `#F4EFE6` background panels so cards read with clear physical separation without heavy shadows.
- **Borders:** Use `1px solid #DFD7C8` in light mode and `1px solid #2E3541` in dark mode.
- **Ambient Shadow:** Reserve soft ambient elevation (`0 10px 28px rgba(21, 28, 39, 0.06)`) for top-level boards, modals, and floating popovers.

## Shapes

A restrained, modern geometric corner scale keeps cards approachable while keeping badges and buttons crisp.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, immediate, and understated—supporting high-trust commerce without decorative distractions. Always respect `prefers-reduced-motion` and animate only `transform` and `opacity`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, transparent, and trustworthy. State what transfers with the asset upfront—no hype or vague marketing claims.
- **Capitalisation:** Sentence case for titles, descriptions, and buttons; uppercase monospace for status badges (`ESCROW PROTECTED`, `FEATURED`, `INSTANT KEY`, `LIFETIME`).
- **Action Labels:** Use plain, consistent verb-noun labels across all listing surfaces—prefer **"Buy Access"** for purchase CTAs rather than mixing "Acquire" and "Purchase".
- **Buyer Information:** Every asset card surfaces at least one concrete transfer detail (e.g., seats included, admin login, billing transfer, or API keys) alongside clear pricing in monospace.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
