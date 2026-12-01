-- =====================================================================
-- "Visitors" in the admin panel: who opens the public pages (landing, Gita library, login), where
-- they came from, which pages, and how many go on to make an account. Same idea as RepUp.
--
--  - site_visits: one row per page view. No cookies, no names, no IP addresses: `visitor` is a
--    one-way code made on our server from the network + browser that changes every day (India
--    time), so nobody can be followed from one day to the next.
--  - log_visit(): the only way in. The app never holds the database master key, so instead every
--    visit carries a signature our server makes with a secret that only the server and the
--    database know (private.app_secrets) — anyone else calling the function directly is ignored.
--    Limits: 300 views a day per visitor, 200,000 a day in total.
--  - admin_visitors(): the numbers for the admin panel (admins only).
--  - Rows older than 90 days are deleted every night.
-- =====================================================================

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.app_secrets (
  name  text primary key,
  value text not null check (char_length(value) >= 32)
);
revoke all on private.app_secrets from public, anon, authenticated;

create table private.visit_counter (
  day date primary key,
  n   int not null default 0
);
revoke all on private.visit_counter from public, anon, authenticated;

create table public.site_visits (
  id      bigint generated always as identity primary key,
  at      timestamptz not null default now(),
  visitor text not null check (visitor ~ '^[0-9a-f]{32}$'),
  path    text not null check (char_length(path) between 1 and 200 and path ~ '^/[a-z0-9/_.-]*$'),
  source  text not null check (char_length(source) between 1 and 40),
  country text check (country is null or country ~ '^[A-Z]{2}$'),
  device  text not null check (device in ('mobile', 'tablet', 'desktop'))
);
create index site_visits_at_idx on public.site_visits (at);
create index site_visits_visitor_idx on public.site_visits (visitor, at);

alter table public.site_visits enable row level security;
-- No policies: nobody reads or writes it directly; the functions below do.
revoke all on public.site_visits from anon, authenticated;
grant all on public.site_visits to service_role;

create function public.log_visit(
  p_visitor text, p_path text, p_source text, p_country text, p_device text, p_day text, p_sig text
) returns boolean
language plpgsql volatile security definer set search_path = '' as $$
declare
  secret text := (select s.value from private.app_secrets s where s.name = 'visits');
  today  date := (now() at time zone 'Asia/Kolkata')::date;
  total  int;
begin
  if secret is null then
    return false;
  end if;
  -- Only visits signed by our server, for today (India time, ±1 day for clocks near midnight).
  if p_day is null or p_day !~ '^\d{4}-\d{2}-\d{2}$' or abs(p_day::date - today) > 1 then
    return false;
  end if;
  if p_sig is distinct from encode(extensions.hmac(p_visitor || '|' || p_path || '|' || p_day, secret, 'sha256'), 'hex') then
    return false;
  end if;
  if p_visitor !~ '^[0-9a-f]{32}$' or p_device not in ('mobile', 'tablet', 'desktop') then
    return false;
  end if;

  if (select count(*) from public.site_visits v where v.visitor = p_visitor and v.at > now() - interval '1 day') >= 300 then
    return false;
  end if;
  insert into private.visit_counter (day, n) values (today, 1)
  on conflict (day) do update set n = private.visit_counter.n + 1
  returning n into total;
  if total > 200000 then
    return false;
  end if;

  insert into public.site_visits (visitor, path, source, country, device)
  values (p_visitor, left(p_path, 200), left(coalesce(nullif(btrim(p_source), ''), 'Direct'), 40), p_country, p_device);
  return true;
exception when others then
  return false; -- a bad value never becomes an error page
end $$;
revoke execute on function public.log_visit(text, text, text, text, text, text, text) from public;
grant execute on function public.log_visit(text, text, text, text, text, text, text) to anon, authenticated, service_role;

-- Admin: the last `p_days` days (India time, today included) in numbers.
create function public.admin_visitors(p_days integer default 7)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  d         int  := least(greatest(coalesce(p_days, 7), 1), 90);
  today     date := (now() at time zone 'Asia/Kolkata')::date;
  first_day date := today - (d - 1);
  since     timestamptz := first_day::timestamp at time zone 'Asia/Kolkata';
  result    jsonb;
begin
  perform public._admin_guard();

  with v as (
    select visitor, path, source, country, device, (at at time zone 'Asia/Kolkata')::date as day
      from public.site_visits
     where at >= since
  ),
  joined as (
    select u.id from auth.users u where u.created_at >= since
  ),
  per_day as (
    select day, count(distinct visitor) as visitors, count(*) as views from v group by day
  )
  select jsonb_build_object(
    'days', d,
    'visitors', (select count(distinct visitor) from v),
    'views', (select count(*) from v),
    'login_visitors', (select count(distinct visitor) from v where path = '/login' or path = '/hi/login'),
    'signups', (select count(*) from joined),
    'active_signups', (select count(*) from joined j where exists (select 1 from public.shlok_reads r where r.user_id = j.id)),
    'daily', (
      select coalesce(jsonb_agg(jsonb_build_object('day', g.day::date, 'visitors', coalesce(p.visitors, 0), 'views', coalesce(p.views, 0)) order by g.day), '[]'::jsonb)
        from generate_series(first_day::timestamp, today::timestamp, interval '1 day') as g(day)
        left join per_day p on p.day = g.day::date
    ),
    'sources', (
      select coalesce(jsonb_agg(jsonb_build_object('name', s.source, 'visitors', s.n) order by s.n desc, s.source), '[]'::jsonb)
        from (select source, count(distinct visitor) as n from v group by source order by n desc, source limit 10) s
    ),
    'countries', (
      select coalesce(jsonb_agg(jsonb_build_object('code', c.country, 'visitors', c.n) order by c.n desc, c.country), '[]'::jsonb)
        from (select country, count(distinct visitor) as n from v group by country order by n desc, country nulls last limit 10) c
    ),
    'pages', (
      select coalesce(jsonb_agg(jsonb_build_object('path', pg.path, 'views', pg.views, 'visitors', pg.n) order by pg.views desc, pg.path), '[]'::jsonb)
        from (select path, count(*) as views, count(distinct visitor) as n from v group by path order by views desc, path limit 12) pg
    ),
    'devices', (
      select coalesce(jsonb_agg(jsonb_build_object('name', dv.device, 'visitors', dv.n) order by dv.n desc), '[]'::jsonb)
        from (select device, count(distinct visitor) as n from v group by device) dv
    )
  ) into result;
  return result;
end $$;
revoke execute on function public.admin_visitors(integer) from public, anon;
grant execute on function public.admin_visitors(integer) to authenticated;

-- Nightly clean-up: keep 90 days of visits and counters.
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'gita-visits-cleanup';
    perform cron.schedule('gita-visits-cleanup', '23 3 * * *',
      $job$ delete from public.site_visits where at < now() - interval '90 days'; delete from private.visit_counter where day < current_date - 90 $job$);
  else
    raise notice 'pg_cron not available: visits clean-up not scheduled';
  end if;
end $$;

notify pgrst, 'reload schema';
