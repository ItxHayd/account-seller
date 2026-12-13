# Assetora

![Assetora Hero](docs/hero.png)

## Overview
Assetora is a premium, secure marketplace platform built for the buying and selling of verified digital assets, including SaaS businesses, e-commerce stores, mobile applications, domains, and content libraries.

## Why Assetora?
In an industry often plagued by opacity and risk, Assetora provides:
* **Rigorous Verification:** Every asset listing undergoes a mandatory eligibility and transferability review before going live.
* **Transparent Metrics:** Uncompromising clarity on asset financials, revenue history, and operational performance.
* **Secure Transactions:** Built-in escrow protection and structured transfer processes to ensure safe ownership handovers.

## Features
* **Marketplace:** Robust search and filtering by category, revenue, and asset type.
* **Dashboards:** Dedicated workspaces for buyers (saved listings, transaction management) and sellers (listing management, verification status).
* **Admin Tools:** Moderation suite for listing approval, claim resolution, and user oversight.
* **Premium UX:** High-performance, accessible interface with smooth transitions and editorial-grade design.

## How It Was Made
Assetora was engineered with a "quality-first" approach using a modern, scalable web stack:
* **Frontend:** React 19 and Vite, styled with Tailwind CSS 4 using a bespoke design token system.
* **Interaction:** GSAP for high-fidelity animations, Lenis for silky-smooth custom scroll, and React Router 7 for performant client-side navigation.
* **Architecture:** Component-driven development with strict TypeScript type-safety (`tsconfig.app.json` gate) and WCAG 2.2 AA accessibility standards.
* **Data Layer:** A clean domain-object API client currently powered by a robust mock service layer, with a NestJS/Prisma backend architecture planned and ready for integration.

## Backend — Supabase
The frontend is wired to a live Supabase project (Postgres + Auth + Row Level Security):

* **Client:** `src/utils/api.ts` uses `@supabase/supabase-js`. Set `VITE_USE_MOCK_API=false` in `.env` (see `.env.example`) to switch from the in-memory mock API to live data.
* **Schema:** `supabase/migrations/20260330000000_initial_schema.sql` creates all tables, enums, a `handle_new_user` trigger (syncs `auth.users` → `users`/`user_profiles`), and RLS policies. Run it in Supabase SQL Editor or via the CLI before disabling the mock API.
* **Auth:** Email + password via Supabase Auth; sign-up roles/names are passed as user metadata. If "Confirm email" is enabled, registration ends with a "check your inbox" state and the user activates the account from the emailed link.
* **Seeding:** Categories are required before listings can be created (FK constraint) — insert at least one row into `categories` first.

### Known limitations (follow-up)
System-level writes — payment capture/settlement, commission calculation, notification delivery, and audit log entries — are restricted by RLS to admins/service role. These flows should move into **Supabase Edge Functions** (service_role) or database triggers before production. The current frontend implements user-initiated flows only (purchase requests, enquiries, saves, claims).
