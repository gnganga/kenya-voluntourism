-- One-time donations (Stripe / PayPal). Service role writes via serverless; admins read/update in CMS.

create type public.donation_payment_status as enum (
  'pending',
  'completed',
  'failed',
  'refunded'
);

create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  donor_email text not null,
  donor_name text,
  amount_cents int not null check (amount_cents > 0),
  currency text not null default 'USD',
  designation text not null default 'general'
    check (designation in ('general', 'program', 'custom')),
  program_slug text,
  program_title_snapshot text,
  purpose_note text,
  payment_provider text not null check (payment_provider in ('stripe', 'paypal')),
  provider_reference text,
  payment_status public.donation_payment_status not null default 'pending',
  receipt_sent_at timestamptz,
  metadata jsonb not null default '{}'::jsonb
);

create index if not exists donations_created_at_idx on public.donations (created_at desc);
create index if not exists donations_email_idx on public.donations (donor_email);
create index if not exists donations_status_idx on public.donations (payment_status);

drop trigger if exists donations_set_updated_at on public.donations;
create trigger donations_set_updated_at
  before update on public.donations
  for each row execute function public.set_updated_at();

alter table public.donations enable row level security;

drop policy if exists "donations_deny_anon" on public.donations;
create policy "donations_deny_anon"
  on public.donations for all
  to anon
  using (false)
  with check (false);

drop policy if exists "donations_admin_all" on public.donations;
create policy "donations_admin_all"
  on public.donations for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
