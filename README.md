# Assetora

![Assetora Hero](<img width="1913" height="947" alt="image" src="https://github.com/user-attachments/assets/6ee55b68-9599-4126-b137-9594a0647656" />)

A premium, secure marketplace platform built for the buying and selling of verified digital assets, including SaaS businesses, e-commerce stores, mobile applications, domains, and content libraries.

---

## 🌟 Why Assetora?

In an industry often plagued by opacity and risk, Assetora provides:

- **Rigorous Verification:** Every asset listing undergoes a mandatory eligibility and transferability review before going live.
- **Transparent Metrics:** Uncompromising clarity on asset financials, revenue history, and operational performance.
- **Secure Transactions:** Built-in escrow protection and structured transfer processes to ensure safe ownership handovers.

---

## ✨ Key Features

- **Marketplace:** Robust search and filtering by category, revenue, and asset type.
- **Dashboards:** Dedicated workspaces for buyers (saved listings, transaction management) and sellers (listing management, verification status).
- **Admin Tools:** Moderation suite for listing approval, claim resolution, and user oversight.
- **Premium UX:** High-performance, accessible interface with smooth transitions and editorial-grade design.

---

## 🛠 Tech Stack

Assetora was engineered with a "quality-first" approach:

- **Frontend:** React 19, Vite, Tailwind CSS 4.
- **Interaction:** GSAP (animations), Lenis (smooth scroll).
- **Architecture:** Component-driven with TypeScript type-safety (`noUnusedLocals`, `noUnusedParameters`), WCAG 2.2 AA accessibility target.
- **Data Layer:** Domain-object API client with mock service support.
- **Backend:** Supabase (Postgres + Auth + RLS).

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- Supabase account (or local development instance)

### Installation

```bash
# Clone the repository
git clone git@github.com:ItxHayd/account-seller.git
cd account-seller

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Set your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env
```

### Development

```bash
# Start development server
npm run dev
```

### Building for Production

```bash
npm run build
npm run preview
```

---

## 📂 Folder Structure

```text
src/
├── components/   # UI components, layout, SEO, Schema
├── context/      # Authentication and state
├── hooks/        # Data queries and mutations
├── lib/          # Utilities, brand, animations
├── pages/        # Application screens
├── utils/        # Formatters, helpers
supabase/         # SQL Migrations and schema definition
```

---

## 📝 Backend & Database

The project is designed to run against Supabase.

1. **Schema Setup:** Run `supabase/migrations/20260330000000_initial_schema.sql` to initialize tables, triggers, and RLS.
2. **Seeding:** Ensure `categories` table is populated before creating assets, as it is a foreign key dependency.
3. **API Integration:** Set `VITE_USE_MOCK_API=false` in `.env` to connect to your live database.

---

## 📜 License

This project is proprietary. All rights reserved.

---

## 💡 Future Improvements

- Migrate high-concurrency flows (commission/settlements) to Supabase Edge Functions.
- Implement full automated notification delivery.
- Audit log infrastructure for admin audit trails.
