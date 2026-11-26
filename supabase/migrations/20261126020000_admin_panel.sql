-- =====================================================================
-- Gita Scroll — admin panel
-- Everything an admin can see or do goes through the functions below. Each one checks
-- is_admin() inside the database, so the app's buttons are only a convenience: a normal user
-- calling them directly gets "not allowed". Every admin action is written to admin_audit.
--
-- Nobody can make themselves admin: `role` is not in the columns users may update, and a trigger
-- refuses any role change that doesn't come from these functions. The first admin is set by hand
-- in the Supabase SQL editor:
--   update public.profiles set role = 'admin' where email = 'you@example.com';
-- =====================================================================

-- ---------- roles ----------
alter table public.profiles
  add column role text not null default 'user' check (role in ('user', 'admin'));

-- Belt and braces on top of the column privileges: only privileged code (the admin functions,
-- the SQL editor) may change a role — never a request made with a user's own session.
create function public.guard_role_change() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.role is distinct from old.role and current_user in ('authenticated', 'anon') then
    raise exception 'role can''t be changed here' using errcode = '42501';
  end if;
  return new;
end $$;

create trigger guard_role_change before update on public.profiles
  for each row execute function public.guard_role_change();

-- Is the signed-in user an admin? (security definer so it can read profiles under RLS)
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin');
$$;

-- ---------- sign-ins (one row per new session; no IP addresses kept) ----------
create table public.login_events (
  id       bigint generated always as identity primary key,
  user_id  uuid not null references auth.users (id) on delete cascade,
  at       timestamptz not null default now(),
  provider text,
  device   text
);
create index login_events_at_idx on public.login_events (at desc);
create index login_events_user_idx on public.login_events (user_id, at desc);
alter table public.login_events enable row level security;
revoke all on public.login_events from anon, authenticated;

create function public.record_login() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  ua text := lower(coalesce(new.user_agent, ''));
begin
  insert into public.login_events (user_id, provider, device)
  values (
    new.user_id,
    (select coalesce(raw_app_meta_data ->> 'provider', 'email') from auth.users where id = new.user_id),
    case
      when ua like '%iphone%' or ua like '%ipad%' then 'iPhone/iPad'
      when ua like '%android%' then 'Android'
      when ua like '%windows%' then 'Windows'
      when ua like '%mac os%' or ua like '%macintosh%' then 'Mac'
      when ua like '%linux%' then 'Linux'
      when ua = '' then null
      else 'Other'
    end
  );
  return new;
exception when others then
  return new; -- never block a sign-in because of the log
end $$;

create trigger on_auth_session_created
  after insert on auth.sessions
  for each row execute function public.record_login();

-- ---------- audit log ----------
create table public.admin_audit (
  id           bigint generated always as identity primary key,
  at           timestamptz not null default now(),
  admin_id     uuid references auth.users (id) on delete set null,
  admin_email  text,
  action       text not null,
  target_id    uuid,
  target_email text,
  details      jsonb not null default '{}'::jsonb
);
create index admin_audit_at_idx on public.admin_audit (at desc);
alter table public.admin_audit enable row level security;
-- No direct access at all: read through admin_activity(), written by the functions below.
revoke all on public.admin_audit from anon, authenticated;

-- ---------- internal helpers (not callable from the app) ----------
create function public._admin_guard() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
end $$;

create function public._admin_log(p_action text, p_target uuid, p_details jsonb default '{}'::jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.admin_audit (admin_id, admin_email, action, target_id, target_email, details)
  values (
    (select auth.uid()),
    (select email from auth.users where id = (select auth.uid())),
    p_action,
    p_target,
    (select email from auth.users where id = p_target),
    coalesce(p_details, '{}'::jsonb)
  );
end $$;

-- ---------- users ----------
create function public.admin_users()
returns table (
  id uuid,
  email text,
  full_name text,
  avatar_url text,
  provider text,
  role text,
  blocked boolean,
  language text,
  created_at timestamptz,
  last_sign_in_at timestamptz,
  last_seen_at timestamptz,
  email_confirmed boolean,
  shloks_read bigint,
  saved bigint,
  reading_days bigint,
  last_read_day date,
  best_streak integer,
  logins bigint
)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public._admin_guard();
  return query
    select
      u.id,
      u.email::text,
      p.full_name,
      p.avatar_url,
      coalesce(u.raw_app_meta_data ->> 'provider', 'email'),
      coalesce(p.role, 'user'),
      coalesce(u.banned_until > now(), false),
      s.language,
      u.created_at,
      u.last_sign_in_at,
      p.last_seen_at,
      u.email_confirmed_at is not null,
      (select count(*) from public.shlok_reads r where r.user_id = u.id),
      (select count(*) from public.bookmarks b where b.user_id = u.id),
      (select count(*) from public.reading_days d where d.user_id = u.id),
      (select max(d.day) from public.reading_days d where d.user_id = u.id),
      coalesce(s.best_streak, 0),
      (select count(*) from public.login_events l where l.user_id = u.id)
    from auth.users u
    left join public.profiles p on p.id = u.id
    left join public.user_settings s on s.user_id = u.id
    order by coalesce(p.last_seen_at, u.last_sign_in_at, u.created_at) desc;
end $$;

-- ---------- dashboard numbers + last 30 days (days in India time) ----------
create function public.admin_stats() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  result jsonb;
  today date := (now() at time zone 'Asia/Kolkata')::date;
begin
  perform public._admin_guard();
  with days as (
    select generate_series(today - 29, today, interval '1 day')::date as day
  ),
  signups as (
    select (created_at at time zone 'Asia/Kolkata')::date as day, count(*) as n from auth.users group by 1
  ),
  logins as (
    select (at at time zone 'Asia/Kolkata')::date as day, count(*) as n, count(distinct user_id) as people
    from public.login_events where at > now() - interval '31 days' group by 1
  ),
  reading as (
    select day, count(*) as readers, sum(cardinality(shlok_ids)) as shloks
    from public.reading_days where day >= today - 30 group by 1
  )
  select jsonb_build_object(
    'users',       (select count(*) from auth.users),
    'new_7d',      (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'active_today', (select count(*) from public.profiles where last_seen_at > now() - interval '1 day'),
    'active_7d',   (select count(*) from public.profiles where last_seen_at > now() - interval '7 days'),
    'logins_7d',   (select count(*) from public.login_events where at > now() - interval '7 days'),
    'admins',      (select count(*) from public.profiles where role = 'admin'),
    'blocked',     (select count(*) from auth.users where banned_until > now()),
    'shloks_read', (select count(*) from public.shlok_reads),
    'saved',       (select count(*) from public.bookmarks),
    'readers_7d',  (select count(distinct user_id) from public.reading_days where day > today - 7),
    'languages',   (select coalesce(jsonb_object_agg(language, n), '{}'::jsonb)
                    from (select language, count(*) as n from public.user_settings group by 1) l),
    'daily', (
      select jsonb_agg(jsonb_build_object(
        'day', d.day,
        'signups', coalesce(s.n, 0),
        'logins', coalesce(l.n, 0),
        'readers', coalesce(r.readers, 0),
        'shloks', coalesce(r.shloks, 0)
      ) order by d.day)
      from days d
      left join signups s on s.day = d.day
      left join logins l on l.day = d.day
      left join reading r on r.day = d.day
    )
  ) into result;
  return result;
end $$;

-- ---------- recent activity: sign-ups, sign-ins, reading days, admin actions ----------
create function public.admin_activity(p_limit int default 50)
returns table (at timestamptz, kind text, user_id uuid, user_email text, user_name text, detail text)
language plpgsql stable security definer set search_path = '' as $$
declare
  n int := least(greatest(coalesce(p_limit, 50), 1), 200);
begin
  perform public._admin_guard();
  return query
    select * from (
      (select u.created_at, 'signup'::text, u.id, u.email::text, p.full_name,
              coalesce(u.raw_app_meta_data ->> 'provider', 'email')
       from auth.users u left join public.profiles p on p.id = u.id
       order by u.created_at desc limit n)
      union all
      (select l.at, 'login'::text, l.user_id, u.email::text, p.full_name,
              concat_ws(' · ', l.provider, l.device)
       from public.login_events l
       join auth.users u on u.id = l.user_id
       left join public.profiles p on p.id = l.user_id
       order by l.at desc limit n)
      union all
      (select (d.day::timestamp + interval '12 hours') at time zone 'Asia/Kolkata', 'reading'::text, d.user_id, u.email::text, p.full_name,
              cardinality(d.shlok_ids)::text
       from public.reading_days d
       join auth.users u on u.id = d.user_id
       left join public.profiles p on p.id = d.user_id
       order by d.day desc limit n)
      union all
      (select a.at, 'admin'::text, a.admin_id, a.admin_email, null::text,
              a.action || coalesce(' · ' || a.target_email, '')
       from public.admin_audit a
       order by a.at desc limit n)
    ) x (at, kind, user_id, user_email, user_name, detail)
    order by x.at desc
    limit n;
end $$;

-- One person's recent sign-ins.
create function public.admin_user_logins(p_user uuid, p_limit int default 20)
returns table (at timestamptz, provider text, device text)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public._admin_guard();
  return query
    select l.at, l.provider, l.device from public.login_events l
    where l.user_id = p_user
    order by l.at desc
    limit least(greatest(coalesce(p_limit, 20), 1), 100);
end $$;

-- ---------- actions ----------
-- Make admin / remove admin. The last admin can't be removed.
create function public.admin_set_role(p_user uuid, p_role text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  current_role_ text;
begin
  perform public._admin_guard();
  if p_role not in ('user', 'admin') then
    raise exception 'unknown role' using errcode = '22023';
  end if;
  select role into current_role_ from public.profiles where id = p_user for update;
  if current_role_ is null then
    raise exception 'user not found' using errcode = 'P0002';
  end if;
  if current_role_ = p_role then
    return;
  end if;
  if p_role = 'admin' and exists (select 1 from auth.users where id = p_user and banned_until > now()) then
    raise exception 'unblock this user first' using errcode = '42501';
  end if;
  if p_role = 'user' and (select count(*) from public.profiles where role = 'admin') <= 1 then
    raise exception 'you are the last admin' using errcode = '42501';
  end if;
  update public.profiles set role = p_role where id = p_user;
  perform public._admin_log(case when p_role = 'admin' then 'made admin' else 'removed admin' end, p_user);
end $$;

-- Block / unblock. Blocking ends their sessions, so they are signed out too.
create function public.admin_set_blocked(p_user uuid, p_blocked boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public._admin_guard();
  if p_user = (select auth.uid()) then
    raise exception 'you can''t block yourself' using errcode = '42501';
  end if;
  if not exists (select 1 from auth.users where id = p_user) then
    raise exception 'user not found' using errcode = 'P0002';
  end if;
  if p_blocked and exists (select 1 from public.profiles where id = p_user and role = 'admin') then
    raise exception 'remove admin first' using errcode = '42501';
  end if;
  update auth.users
    set banned_until = case when p_blocked then now() + interval '100 years' else null end
    where id = p_user;
  if p_blocked then
    delete from auth.sessions where user_id = p_user;
  end if;
  perform public._admin_log(case when p_blocked then 'blocked' else 'unblocked' end, p_user);
end $$;

-- Change someone's display name.
create function public.admin_set_name(p_user uuid, p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  clean text := nullif(left(btrim(coalesce(p_name, '')), 80), '');
begin
  perform public._admin_guard();
  update public.profiles set full_name = clean where id = p_user;
  if not found then
    raise exception 'user not found' using errcode = 'P0002';
  end if;
  perform public._admin_log('renamed', p_user, jsonb_build_object('name', clean));
end $$;

-- Delete an account and all its data. Second confirmation: the admin must type the user's email,
-- and it is checked here too. Admins can't be deleted (remove admin first).
create function public.admin_delete_user(p_user uuid, p_confirm_email text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  target_email text;
begin
  perform public._admin_guard();
  if p_user = (select auth.uid()) then
    raise exception 'you can''t delete yourself here' using errcode = '42501';
  end if;
  select email into target_email from auth.users where id = p_user;
  if target_email is null then
    raise exception 'user not found' using errcode = 'P0002';
  end if;
  if exists (select 1 from public.profiles where id = p_user and role = 'admin') then
    raise exception 'remove admin first' using errcode = '42501';
  end if;
  if lower(btrim(coalesce(p_confirm_email, ''))) <> lower(target_email) then
    raise exception 'email does not match' using errcode = '22023';
  end if;
  perform public._admin_log('deleted user', p_user, jsonb_build_object('email', target_email));
  delete from auth.users where id = p_user;
end $$;

-- Note in the log that a password-reset email was sent (the email itself is sent by Supabase Auth).
create function public.admin_log_password_reset(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public._admin_guard();
  perform public._admin_log('sent password reset', p_user);
end $$;

-- ---------- who may call what ----------
revoke execute on function
  public._admin_guard(), public._admin_log(text, uuid, jsonb), public.record_login(), public.guard_role_change()
from public, anon, authenticated;

revoke execute on function
  public.is_admin(), public.admin_users(), public.admin_stats(), public.admin_activity(int),
  public.admin_user_logins(uuid, int), public.admin_set_role(uuid, text), public.admin_set_blocked(uuid, boolean),
  public.admin_set_name(uuid, text), public.admin_delete_user(uuid, text), public.admin_log_password_reset(uuid)
from public, anon;
grant execute on function
  public.is_admin(), public.admin_users(), public.admin_stats(), public.admin_activity(int),
  public.admin_user_logins(uuid, int), public.admin_set_role(uuid, text), public.admin_set_blocked(uuid, boolean),
  public.admin_set_name(uuid, text), public.admin_delete_user(uuid, text), public.admin_log_password_reset(uuid)
to authenticated;

-- ---------- profile photos: admins may remove them when deleting an account ----------
create policy "avatars: admins read any" on storage.objects
  for select to authenticated
  using (bucket_id = 'avatars' and public.is_admin());
create policy "avatars: admins delete any" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and public.is_admin());

-- ---------- server-side maintenance (secret key only; never used by the app) ----------
grant all on public.profiles, public.user_settings, public.bookmarks, public.shlok_reads, public.reading_days,
  public.login_events, public.admin_audit to service_role;
