-- Applications: payment provider + fee snapshot + PayPal order id; admin CMS access.

alter table public.applications
  add column if not exists registration_amount_cents int,
  add column if not exists currency text not null default 'USD',
  add column if not exists payment_provider text not null default 'stripe'
    check (payment_provider in ('stripe', 'paypal')),
  add column if not exists paypal_order_id text;

create unique index if not exists applications_paypal_order_id_key
  on public.applications (paypal_order_id)
  where paypal_order_id is not null;

-- Authenticated admins can manage applications in the CMS (service role still bypasses RLS).
drop policy if exists "applications_admin_all" on public.applications;
create policy "applications_admin_all"
  on public.applications for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
