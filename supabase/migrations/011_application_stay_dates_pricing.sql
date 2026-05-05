-- Apply flow: explicit stay window + itemized fee snapshot (airport + daily rates).

alter table public.applications
  add column if not exists stay_start_date date,
  add column if not exists stay_end_date date,
  add column if not exists stay_billable_days int,
  add column if not exists stay_fee_cents int,
  add column if not exists stay_pricing_breakdown jsonb;

comment on column public.applications.registration_amount_cents is
  'Total amount charged at checkout (equals stay_fee_cents for date-based pricing).';
comment on column public.applications.stay_fee_cents is
  'Sum of airport transfer days ($50 each end) + $30 per full program day in between.';
