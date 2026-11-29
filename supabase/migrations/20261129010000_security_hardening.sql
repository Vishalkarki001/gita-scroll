-- =====================================================================
-- Security hardening before launch (from an independent review; each item was reproduced first).
--
-- 1. Ask daily limit: deleting chats used to reset the count (turns cascade-deleted). Questions are
--    now counted in a separate ledger that nobody but the database can write, and chats can be
--    deleted freely without giving questions back. Blocked members can't ask.
-- 2. Reading progress: no days in the future (they polluted the admin feed and could fill storage).
-- 3. best_streak can't be set higher than the member's actual number of reading days, and
--    last_seen_at is always the server's clock.
-- 4. Profile photos: at most 5 files per member folder; avatar URLs must point at THIS project.
-- =====================================================================

-- ---------- 1. Ask usage ledger ----------
create table public.ask_daily_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day     date not null,
  used    int  not null default 0 check (used >= 0),
  primary key (user_id, day)
);
alter table public.ask_daily_usage enable row level security;
revoke all on public.ask_daily_usage from anon, authenticated;
grant all on public.ask_daily_usage to service_role;

-- Carry over what was already asked (India-time days).
insert into public.ask_daily_usage (user_id, day, used)
select user_id, (created_at at time zone 'Asia/Kolkata')::date, count(*)
from public.ask_turns
group by 1, 2
on conflict (user_id, day) do update set used = greatest(public.ask_daily_usage.used, excluded.used);

create function public._ask_today() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'Asia/Kolkata')::date
$$;

create or replace function public.ask_usage() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'used', coalesce((select u.used from public.ask_daily_usage u where u.user_id = uid and u.day = public._ask_today()), 0),
    'limit', public.ask_daily_limit()
  );
end $$;

create or replace function public.ask_begin(p_chat uuid, p_question text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  q text := btrim(coalesce(p_question, ''));
  used int;
  chat uuid := p_chat;
  turn bigint;
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  -- Blocked by an admin: their JWT may still be valid for a while, but they can't ask.
  if exists (select 1 from auth.users u where u.id = uid and u.banned_until > now()) then
    raise exception 'blocked' using errcode = '42501';
  end if;
  if char_length(q) < 3 or char_length(q) > 600 then
    raise exception 'invalid question' using errcode = '22023';
  end if;

  -- One question at a time per person, so parallel requests are counted one by one.
  perform pg_advisory_xact_lock(hashtextextended('ask:' || uid::text, 0));

  select coalesce((select u.used from public.ask_daily_usage u where u.user_id = uid and u.day = public._ask_today()), 0) into used;
  if used >= public.ask_daily_limit() then
    return jsonb_build_object('limited', true, 'used', used, 'limit', public.ask_daily_limit());
  end if;

  if chat is null then
    insert into public.ask_chats (user_id, title) values (uid, left(q, 120)) returning id into chat;
  else
    perform 1 from public.ask_chats c where c.id = chat and c.user_id = uid for update;
    if not found then
      raise exception 'chat not found' using errcode = 'P0002';
    end if;
    if (select count(*) from public.ask_turns t where t.chat_id = chat) >= public.ask_chat_limit() then
      return jsonb_build_object('chat_full', true);
    end if;
    update public.ask_chats set updated_at = now() where id = chat;
  end if;

  insert into public.ask_turns (chat_id, user_id, question) values (chat, uid, q) returning id into turn;
  -- The ledger is the count; deleting chats or turns never lowers it.
  insert into public.ask_daily_usage (user_id, day, used) values (uid, public._ask_today(), 1)
  on conflict (user_id, day) do update set used = public.ask_daily_usage.used + 1;

  return jsonb_build_object('chat_id', chat, 'turn_id', turn, 'used', used + 1, 'limit', public.ask_daily_limit());
end $$;

revoke execute on function public._ask_today() from public, anon;
grant execute on function public._ask_today() to authenticated, service_role;

-- ---------- 2. No reading days in the future ----------
-- Rows dated more than 2 days ahead (any phone time zone) are silently dropped, so a phone with a
-- wrong clock can't break a sync, and nobody can fill the table with far-future dates.
create function public.guard_reading_dates() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_table_name = 'reading_days' and new.day > current_date + 2 then
    return null;
  end if;
  if tg_table_name = 'shlok_reads' and new.first_read_on > current_date + 2 then
    return null;
  end if;
  return new;
end $$;

create trigger reading_days_dates before insert or update on public.reading_days
  for each row execute function public.guard_reading_dates();
create trigger shlok_reads_dates before insert or update on public.shlok_reads
  for each row execute function public.guard_reading_dates();

delete from public.reading_days where day > current_date + 2;
delete from public.shlok_reads where first_read_on > current_date + 2;

-- ---------- 3. Honest stats ----------
-- A streak can't be longer than the number of days the member has actually read on.
create function public.guard_settings_stats() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.best_streak > old.best_streak then
    new.best_streak := least(new.best_streak, (select count(*) from public.reading_days d where d.user_id = new.user_id));
    new.best_streak := greatest(new.best_streak, old.best_streak);
  end if;
  return new;
end $$;
create trigger user_settings_stats before update on public.user_settings
  for each row execute function public.guard_settings_stats();

-- "Last seen" is always now (the app only ever sends the current time anyway).
create function public.guard_last_seen() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.last_seen_at is distinct from old.last_seen_at then
    new.last_seen_at := now();
  end if;
  return new;
end $$;
create trigger profiles_last_seen before update on public.profiles
  for each row execute function public.guard_last_seen();

revoke execute on function public.guard_reading_dates(), public.guard_settings_stats(), public.guard_last_seen() from public, anon, authenticated;

-- ---------- 4. Profile photos ----------
-- Only photos stored in THIS project's bucket (exact host), or a Google account picture.
alter table public.profiles drop constraint if exists profiles_avatar_url_check;
alter table public.profiles add constraint profiles_avatar_url_check check (
  avatar_url is null
  or (char_length(avatar_url) <= 500 and (
    avatar_url like 'https://rcddhgcptvnnsdtizxrk.supabase.co/storage/v1/object/public/avatars/' || id::text || '/%'
    or avatar_url like 'https://lh3.googleusercontent.com/%'
  ))
);

-- How many photo files a member has (definer: counts without going through Storage's own policies).
create function public.my_avatar_file_count() returns int
language sql stable security definer set search_path = '' as $$
  select count(*)::int from storage.objects o
  where o.bucket_id = 'avatars' and (storage.foldername(o.name))[1] = (select auth.uid())::text
$$;
revoke execute on function public.my_avatar_file_count() from public, anon;
grant execute on function public.my_avatar_file_count() to authenticated;

drop policy if exists "avatars: upload own" on storage.objects;
create policy "avatars: upload own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.my_avatar_file_count() < 5
  );
