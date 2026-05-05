create table if not exists public.payment_rate_limit_counters (
  key text primary key,
  route_key text not null,
  identifier_hash text not null,
  window_start timestamptz not null,
  window_seconds integer not null check (window_seconds > 0),
  count integer not null default 0 check (count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists payment_rate_limit_counters_updated_at_idx
  on public.payment_rate_limit_counters (updated_at);

alter table public.payment_rate_limit_counters enable row level security;

drop policy if exists payment_rate_limit_no_client_access on public.payment_rate_limit_counters;
create policy payment_rate_limit_no_client_access
  on public.payment_rate_limit_counters
  for all
  to anon, authenticated
  using (false)
  with check (false);

create or replace function public.consume_payment_rate_limit(
  p_route_key text,
  p_identifier text,
  p_limit integer,
  p_window_seconds integer
)
returns table (
  allowed boolean,
  remaining integer,
  reset_epoch_ms bigint
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now timestamptz := now();
  v_window_seconds integer := greatest(10, least(3600, p_window_seconds));
  v_limit integer := greatest(1, least(500, p_limit));
  v_window_start timestamptz;
  v_reset timestamptz;
  v_bucket bigint;
  v_key text;
  v_count integer;
begin
  v_bucket := floor(extract(epoch from v_now) / v_window_seconds);
  v_window_start := to_timestamp(v_bucket * v_window_seconds);
  v_reset := v_window_start + make_interval(secs => v_window_seconds);
  v_key := p_route_key || ':' || encode(digest(coalesce(p_identifier, 'unknown'), 'sha256'), 'hex') || ':' || v_bucket::text;

  insert into public.payment_rate_limit_counters as c (
    key,
    route_key,
    identifier_hash,
    window_start,
    window_seconds,
    count,
    created_at,
    updated_at
  )
  values (
    v_key,
    p_route_key,
    encode(digest(coalesce(p_identifier, 'unknown'), 'sha256'), 'hex'),
    v_window_start,
    v_window_seconds,
    1,
    v_now,
    v_now
  )
  on conflict (key) do update
    set count = c.count + 1,
        updated_at = v_now
  returning c.count into v_count;

  allowed := v_count <= v_limit;
  remaining := greatest(v_limit - v_count, 0);
  reset_epoch_ms := floor(extract(epoch from v_reset) * 1000);
  return next;
end;
$$;

revoke all on function public.consume_payment_rate_limit(text, text, integer, integer) from public;
grant execute on function public.consume_payment_rate_limit(text, text, integer, integer) to service_role;
