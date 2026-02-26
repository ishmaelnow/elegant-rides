-- ============================================================
-- RideFlow — Supabase Schema
-- Run this entire file in the Supabase SQL Editor.
-- Project: https://pqefgjajrcaxqscapcmy.supabase.co
-- ============================================================

-- ── 1. Extensions ────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ── 2. Tables ────────────────────────────────────────────────

-- User profiles (mirrors auth.users)
create table if not exists public.profiles (
  id            uuid references auth.users on delete cascade primary key,
  email         text unique not null,
  full_name     text,
  phone         text,
  role          text not null default 'rider'
                  check (role in ('rider', 'driver', 'admin')),
  home_address  text,
  work_address  text,
  rating        numeric(3,2) default 5.0,
  total_ratings int default 0,
  created_at    timestamptz default now()
);

-- Driver profiles (one row per driver)
create table if not exists public.driver_profiles (
  id                       uuid references auth.users on delete cascade primary key,
  email                    text unique not null,
  vehicle_make             text,
  vehicle_model            text,
  vehicle_year             int,
  vehicle_color            text,
  license_plate            text,
  vehicle_type             text default 'standard',
  is_available             boolean default false,
  current_lat              numeric(10,7),
  current_lng              numeric(10,7),
  rating                   numeric(3,2) default 5.0,
  total_rides              int default 0,
  total_earnings           numeric(10,2) default 0,
  today_earnings           numeric(10,2) default 0,
  documents_verified       boolean default false,
  preferred_navigation_app text default 'google',
  alert_settings           jsonb default '{}',
  bank_account             jsonb default '{}',
  created_at               timestamptz default now()
);

-- Rides
create table if not exists public.rides (
  id                  uuid default gen_random_uuid() primary key,
  rider_id            uuid references auth.users not null,
  rider_email         text not null,
  rider_name          text,
  driver_id           uuid references auth.users,
  driver_email        text,
  driver_name         text,
  driver_rating       numeric(3,2),
  pickup              jsonb not null,   -- {address, lat, lng}
  destination         jsonb not null,   -- {address, lat, lng}
  status              text not null default 'requested'
                        check (status in ('requested','assigned','arriving','in_progress','completed','cancelled')),
  ride_type           text not null default 'standard'
                        check (ride_type in ('standard','comfort','xl')),
  payment_method      text not null default 'card'
                        check (payment_method in ('card','wallet')),
  estimated_fare      numeric(10,2),
  final_fare          numeric(10,2),
  distance_km         numeric(6,2),
  duration_min        int,
  surge_multiplier    numeric(4,2) default 1.0,
  preferences         jsonb,
  scheduled_time      timestamptz,
  rider_rating        int,
  rider_tip           numeric(10,2) default 0,
  rider_feedback      text,
  cancellation_reason text,
  cancelled_by        text,
  created_at          timestamptz default now(),
  updated_at          timestamptz default now()
);

-- Wallets (one per user)
create table if not exists public.wallets (
  id         uuid references auth.users on delete cascade primary key,
  balance    numeric(10,2) not null default 0,
  updated_at timestamptz default now()
);

-- Wallet transactions
create table if not exists public.wallet_transactions (
  id          uuid default gen_random_uuid() primary key,
  user_id     uuid references auth.users not null,
  type        text not null check (type in ('credit','debit')),
  amount      numeric(10,2) not null,
  description text,
  ride_id     uuid references public.rides,
  created_at  timestamptz default now()
);

-- ── 3. Trigger: auto-create profile + wallet on signup ────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  -- Create profile
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'role', 'rider')
  )
  on conflict (id) do nothing;

  -- Create wallet
  insert into public.wallets (id, balance)
  values (new.id, 0)
  on conflict (id) do nothing;

  -- If driver role, create driver profile
  if (new.raw_user_meta_data->>'role') = 'driver' then
    insert into public.driver_profiles (id, email)
    values (new.id, new.email)
    on conflict (id) do nothing;
  end if;

  return new;
end;
$$;

-- Drop trigger if exists then recreate
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── 4. Row Level Security ─────────────────────────────────────
alter table public.profiles          enable row level security;
alter table public.driver_profiles   enable row level security;
alter table public.rides             enable row level security;
alter table public.wallets           enable row level security;
alter table public.wallet_transactions enable row level security;

-- profiles: each user reads/updates their own; anyone can read basic info
create policy "profiles: read own" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles: update own" on public.profiles
  for update using (auth.uid() = id);

-- driver_profiles: drivers manage their own; riders can read any (for ride matching)
create policy "driver_profiles: read any" on public.driver_profiles
  for select using (auth.role() = 'authenticated');

create policy "driver_profiles: manage own" on public.driver_profiles
  for all using (auth.uid() = id);

-- rides: riders see own rides; drivers see rides assigned to them + available rides
create policy "rides: rider sees own" on public.rides
  for select using (auth.uid() = rider_id);

create policy "rides: rider creates" on public.rides
  for insert with check (auth.uid() = rider_id);

create policy "rides: rider updates own" on public.rides
  for update using (auth.uid() = rider_id);

create policy "rides: driver sees available" on public.rides
  for select using (status = 'requested');

create policy "rides: driver sees assigned" on public.rides
  for select using (auth.uid() = driver_id);

create policy "rides: driver updates assigned" on public.rides
  for update using (auth.uid() = driver_id);

-- wallets: own only
create policy "wallets: own only" on public.wallets
  for all using (auth.uid() = id);

-- wallet_transactions: own only
create policy "wallet_transactions: own only" on public.wallet_transactions
  for all using (auth.uid() = user_id);

-- ── 5. Indexes ────────────────────────────────────────────────
create index if not exists rides_rider_id_idx    on public.rides (rider_id);
create index if not exists rides_driver_id_idx   on public.rides (driver_id);
create index if not exists rides_status_idx      on public.rides (status);
create index if not exists rides_created_at_idx  on public.rides (created_at desc);
create index if not exists wt_user_id_idx        on public.wallet_transactions (user_id);
