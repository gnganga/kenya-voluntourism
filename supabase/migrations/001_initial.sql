-- Applications and Stripe webhook idempotency (service role from API bypasses RLS)

create extension if not exists "pgcrypto";

create type public.payment_status as enum (
  'pending',
  'registration_paid',
  'failed',
  'refunded'
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  program_slug text not null,
  program_title text,
  stripe_price_id text,
  email text not null,
  first_name text not null,
  last_name text not null,
  phone text,
  start_preference text,
  notes text,
  payment_status public.payment_status not null default 'pending',
  stripe_checkout_session_id text unique,
  stripe_customer_id text,
  metadata jsonb not null default '{}'::jsonb
);

create index if not exists applications_program_slug_idx on public.applications (program_slug);
create index if not exists applications_email_idx on public.applications (email);

create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  stripe_event_id text not null unique,
  type text not null,
  received_at timestamptz not null default now(),
  payload jsonb
);

alter table public.applications enable row level security;
alter table public.webhook_events enable row level security;

-- No public policies: only service_role used from serverless. Add read policies when volunteer auth ships.

drop policy if exists "deny_all_anon_applications" on public.applications;
create policy "deny_all_anon_applications"
  on public.applications
  for all
  to anon
  using (false)
  with check (false);

drop policy if exists "deny_all_anon_webhook_events" on public.webhook_events;
create policy "deny_all_anon_webhook_events"
  on public.webhook_events
  for all
  to anon
  using (false)
  with check (false);

-- Authenticated volunteers (future): example policy scaffold (commented)
-- create policy "read_own_applications" on public.applications
--   for select to authenticated using (auth.uid() = user_id);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists applications_set_updated_at on public.applications;
create trigger applications_set_updated_at
  before update on public.applications
  for each row execute function public.set_updated_at();
