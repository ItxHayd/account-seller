-- ==============================================================================
-- ACCOUNT SELLER / ASSETORA SUPABASE SCHEMA MIGRATION
-- ==============================================================================

-- Enable UUID extension if not enabled
create extension if not exists "uuid-ossp";

-- 1. ENUMS & CUSTOM TYPES
create type user_role as enum ('buyer', 'seller', 'admin');
create type user_status as enum ('active', 'suspended');
create type asset_status as enum ('draft', 'submitted', 'under_review', 'approved', 'published', 'sold', 'suspended');
create type eligibility_status as enum ('eligible', 'ineligible', 'restricted');
create type verification_status as enum ('pending', 'verified', 'rejected', 'expired');
create type transaction_status as enum (
  'purchase_requested',
  'seller_accepted',
  'awaiting_payment',
  'payment_confirmed',
  'transfer_in_progress',
  'awaiting_buyer_verification',
  'completed',
  'disputed',
  'cancelled',
  'refund_pending',
  'refunded'
);
create type claim_status as enum ('submitted', 'under_review', 'evidence_requested', 'resolved', 'rejected', 'escalated');
create type document_kind as enum ('analytics', 'ownership', 'financial', 'other');

-- 2. TABLES

-- Categories
create table if not exists categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique,
  description text,
  parent_category_id uuid references categories(id) on delete set null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Users (Extends auth.users)
create table if not exists users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role user_role not null default 'buyer',
  status user_status not null default 'active',
  email_verified boolean not null default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- User Profiles
create table if not exists user_profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade unique,
  first_name text,
  last_name text,
  business_name text,
  phone_number text,
  website text,
  location text,
  bio text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Seller Verifications
create table if not exists seller_verifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade unique,
  status verification_status not null default 'pending',
  identity_document text,
  contact_verified boolean not null default false,
  ownership_authority text,
  verification_level text,
  documents_required integer not null default 2,
  documents_submitted integer not null default 0,
  reviewed_by uuid references users(id) on delete set null,
  reviewed_at timestamp with time zone,
  review_notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Assets
create table if not exists assets (
  id uuid primary key default uuid_generate_v4(),
  category_id uuid not null references categories(id) on delete restrict,
  seller_id uuid not null references users(id) on delete cascade,
  title text not null,
  slug text not null unique,
  short_description text not null,
  long_description text,
  asking_price numeric(12, 2) not null,
  price_negotiable boolean not null default true,
  currency text not null default 'USD',
  status asset_status not null default 'draft',
  transferable boolean not null default true,
  eligibility_status eligibility_status,
  monthly_revenue numeric(12, 2),
  years_operating numeric(4, 1),
  location text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Asset Images
create table if not exists asset_images (
  id uuid primary key default uuid_generate_v4(),
  asset_id uuid not null references assets(id) on delete cascade,
  url text not null,
  alt_text text,
  sort_order integer not null default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Asset Documents
create table if not exists asset_documents (
  id uuid primary key default uuid_generate_v4(),
  asset_id uuid not null references assets(id) on delete cascade,
  label text not null,
  kind document_kind not null default 'other',
  url text,
  verified boolean not null default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Listings
create table if not exists listings (
  id uuid primary key default uuid_generate_v4(),
  asset_id uuid not null references assets(id) on delete cascade unique,
  seller_id uuid not null references users(id) on delete cascade,
  status asset_status not null default 'draft',
  visibility text not null default 'public',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Transactions (Escrow)
create table if not exists transactions (
  id uuid primary key default uuid_generate_v4(),
  asset_id uuid not null references assets(id) on delete restrict,
  buyer_id uuid not null references users(id) on delete restrict,
  seller_id uuid not null references users(id) on delete restrict,
  agreed_price numeric(12, 2) not null,
  commission_rate numeric(5, 4) not null default 0.0500,
  platform_commission numeric(12, 2) not null,
  seller_payout numeric(12, 2) not null,
  payment_status text not null default 'pending',
  transaction_status transaction_status not null default 'purchase_requested',
  transfer_initiated boolean not null default false,
  transfer_completed boolean not null default false,
  buyer_verified boolean not null default false,
  completed_at timestamp with time zone,
  cancelled_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enquiries
create table if not exists enquiries (
  id uuid primary key default uuid_generate_v4(),
  buyer_id uuid not null references users(id) on delete cascade,
  asset_id uuid not null references assets(id) on delete cascade,
  message text not null,
  status text not null default 'open',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  read_at timestamp with time zone
);

-- Claims / Disputes
create table if not exists claims (
  id uuid primary key default uuid_generate_v4(),
  transaction_id uuid not null references transactions(id) on delete cascade,
  claimant_id uuid not null references users(id) on delete cascade,
  type text not null,
  title text not null,
  description text not null,
  status claim_status not null default 'submitted',
  evidence_required boolean not null default true,
  evidence_deadline timestamp with time zone,
  resolution text,
  resolution_notes text,
  resolved_at timestamp with time zone,
  administrator_id uuid references users(id) on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Notifications
create table if not exists notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  type text not null,
  title text not null,
  message text not null,
  read boolean not null default false,
  action_url text,
  data jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Saved Listings
create table if not exists saved_listings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  asset_id uuid not null references assets(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, asset_id)
);

-- Audit Logs
create table if not exists audit_logs (
  id uuid primary key default uuid_generate_v4(),
  action text not null,
  entity_type text not null,
  entity_id uuid not null,
  actor_id uuid references users(id) on delete set null,
  metadata jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. AUTOMATIC USER CREATION TRIGGER ON AUTH.USERS
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.users (id, email, role, email_verified, status)
  values (
    new.id,
    new.email,
    coalesce((new.raw_user_meta_data->>'role')::public.user_role, 'buyer'),
    coalesce(new.email_confirmed_at is not null, false),
    'active'
  );

  insert into public.user_profiles (user_id, first_name, last_name)
  values (
    new.id,
    new.raw_user_meta_data->>'firstName',
    new.raw_user_meta_data->>'lastName'
  );

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 4. ROW LEVEL SECURITY (RLS) POLICIES

alter table categories enable row level security;
alter table users enable row level security;
alter table user_profiles enable row level security;
alter table seller_verifications enable row level security;
alter table assets enable row level security;
alter table asset_images enable row level security;
alter table asset_documents enable row level security;
alter table listings enable row level security;
alter table transactions enable row level security;
alter table enquiries enable row level security;
alter table claims enable row level security;
alter table notifications enable row level security;
alter table saved_listings enable row level security;
alter table audit_logs enable row level security;

-- Categories: Public read
create policy "Categories are viewable by everyone" on categories for select using (true);
create policy "Categories are modifiable by admins only" on categories for all using (
  exists (select 1 from users where users.id = auth.uid() and users.role = 'admin')
);

-- Users: Read public info, update own
create policy "Users are viewable by everyone" on users for select using (true);
create policy "Users can update own record" on users for update using (auth.uid() = id);

-- User Profiles: Read all, update own
create policy "User profiles viewable by everyone" on user_profiles for select using (true);
create policy "Users can update own profile" on user_profiles for update using (auth.uid() = user_id);
create policy "Users can insert own profile" on user_profiles for insert with check (auth.uid() = user_id);

-- Seller Verifications: View own or admin
create policy "Verifications viewable by owner or admin" on seller_verifications for select using (
  auth.uid() = user_id or exists (select 1 from users where users.id = auth.uid() and users.role = 'admin')
);
create policy "Users can insert own verification" on seller_verifications for insert with check (auth.uid() = user_id);
create policy "Users can update own verification" on seller_verifications for update using (auth.uid() = user_id);
create policy "Admins update verifications" on seller_verifications for update using (
  exists (select 1 from users where users.id = auth.uid() and users.role = 'admin')
);

-- Assets: Published or owner/admin viewable
create policy "Published assets viewable by everyone" on assets for select using (
  status = 'published' or seller_id = auth.uid() or exists (select 1 from users where users.id = auth.uid() and users.role = 'admin')
);
create policy "Sellers can create assets" on assets for insert with check (auth.uid() = seller_id);
create policy "Sellers can update own assets" on assets for update using (auth.uid() = seller_id or exists (select 1 from users where users.id = auth.uid() and users.role = 'admin'));

-- Asset Images & Documents: View with asset
create policy "Asset images viewable by everyone" on asset_images for select using (true);
create policy "Sellers manage own asset images" on asset_images for all using (
  exists (select 1 from assets where assets.id = asset_images.asset_id and assets.seller_id = auth.uid())
);
create policy "Admins manage asset images" on asset_images for all using (
  exists (select 1 from users where users.id = auth.uid() and users.role = 'admin')
);

create policy "Asset documents viewable by authenticated or owner" on asset_documents for select using (
  exists (select 1 from assets where assets.id = asset_documents.asset_id and (assets.status = 'published' or assets.seller_id = auth.uid()))
);
create policy "Sellers manage own asset documents" on asset_documents for all using (
  exists (select 1 from assets where assets.id = asset_documents.asset_id and assets.seller_id = auth.uid())
);
create policy "Admins manage asset documents" on asset_documents for all using (
  exists (select 1 from users where users.id = auth.uid() and users.role = 'admin')
);

-- Listings: Publicly viewable if published
create policy "Listings viewable by everyone" on listings for select using (visibility = 'public' or seller_id = auth.uid());
create policy "Sellers manage own listings" on listings for all using (auth.uid() = seller_id);
create policy "Admins update listings" on listings for update using (
  exists (select 1 from users where users.id = auth.uid() and users.role = 'admin')
);

-- Transactions: Viewable by buyer, seller, or admin
create policy "Transactions viewable by involved parties" on transactions for select using (
  auth.uid() = buyer_id or auth.uid() = seller_id or exists (select 1 from users where users.id = auth.uid() and users.role = 'admin')
);
create policy "Buyers can create transactions" on transactions for insert with check (auth.uid() = buyer_id);
create policy "Involved parties can update transactions" on transactions for update using (
  auth.uid() = buyer_id or auth.uid() = seller_id or exists (select 1 from users where users.id = auth.uid() and users.role = 'admin')
);

-- Enquiries: Viewable by participant
create policy "Enquiries viewable by participant" on enquiries for select using (
  auth.uid() = buyer_id or exists (select 1 from assets where assets.id = enquiries.asset_id and assets.seller_id = auth.uid())
);
create policy "Buyers can create enquiries" on enquiries for insert with check (auth.uid() = buyer_id);
create policy "Participants can update enquiries" on enquiries for update using (
  auth.uid() = buyer_id or exists (select 1 from assets where assets.id = enquiries.asset_id and assets.seller_id = auth.uid())
);

-- Claims: Viewable by claimant or admin
create policy "Claims viewable by claimant or admin" on claims for select using (
  auth.uid() = claimant_id or exists (select 1 from users where users.id = auth.uid() and users.role = 'admin')
);
create policy "Users can create claims" on claims for insert with check (auth.uid() = claimant_id);
create policy "Admins and claimants update claims" on claims for update using (
  auth.uid() = claimant_id or exists (select 1 from users where users.id = auth.uid() and users.role = 'admin')
);

-- Notifications: Owner only
create policy "Notifications viewable by owner" on notifications for select using (auth.uid() = user_id);
create policy "Notifications updatable by owner" on notifications for update using (auth.uid() = user_id);
create policy "Admins insert notifications" on notifications for insert with check (
  exists (select 1 from users where users.id = auth.uid() and users.role = 'admin')
);

-- Saved Listings: Owner only
create policy "Saved listings viewable by owner" on saved_listings for select using (auth.uid() = user_id);
create policy "Saved listings manageable by owner" on saved_listings for all using (auth.uid() = user_id);

-- Audit Logs: Admin only
create policy "Audit logs viewable by admins" on audit_logs for select using (
  exists (select 1 from users where users.id = auth.uid() and users.role = 'admin')
);
create policy "Admins insert audit logs" on audit_logs for insert with check (
  exists (select 1 from users where users.id = auth.uid() and users.role = 'admin')
);

-- ==============================================================================
-- 5. PRIVILEGES
-- Supabase's default grants only cover tables that existed at project
-- creation. Tables created later (via SQL editor / migrations) must be
-- granted explicitly or every REST/PostgREST call fails with
-- 401 / 42501 "permission denied for table ...".
-- RLS still applies on top of these grants — they only let the role
-- attempt the operation; policies decide which rows are visible.
-- ==============================================================================

grant usage on schema public to anon, authenticated, service_role;

grant select, insert, update, delete on all tables in schema public to anon, authenticated, service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;

-- Keep granting for tables created in the future
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated, service_role;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated, service_role;
