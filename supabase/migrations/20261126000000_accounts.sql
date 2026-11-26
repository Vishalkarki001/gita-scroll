-- =====================================================================
-- Gita Scroll — accounts (phase 2)
--  - profiles + user_settings: one row each per account, created on sign-up
--  - bookmarks:    saved shloks
--  - shlok_reads:  every shlok the person has read at least once
--  - reading_days: which shloks were read on which day (streak + daily goal)
--  - avatars:      profile photos in Storage, each person writes only their own folder
-- Everything is private to its owner through Row Level Security; anonymous
-- visitors get no access at all. The app reads/writes with the publishable key
-- and the signed-in user's JWT — never with the secret key.
-- =====================================================================

-- A shlok id is "<chapter>.<verse>": chapter 1–18, verse 1–99.
create function public.is_shlok_id(p text) returns boolean
language sql immutable set search_path = '' as $$
  select p ~ '^(1[0-8]|[1-9])\.([1-9][0-9]?)$'
$$;

-- ---------- profiles ----------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  email        text,
  full_name    text check (full_name is null or char_length(full_name) between 1 and 80),
  -- Our own Storage (inside this user's folder) or a Google account picture.
  avatar_url   text check (
    avatar_url is null
    or (char_length(avatar_url) <= 500 and (
      avatar_url like 'https://%.supabase.co/storage/v1/object/public/avatars/' || id::text || '/%'
      or avatar_url like 'https://lh3.googleusercontent.com/%'
    ))
  ),
  created_at   timestamptz not null default now(),
  last_seen_at timestamptz
);

-- ---------- settings ----------
create table public.user_settings (
  user_id              uuid primary key references auth.users (id) on delete cascade,
  language             text    not null default 'hl' check (language in ('hl', 'en', 'hi')),
  show_transliteration boolean not null default false,
  speak_meaning        boolean not null default true,
  text_size            text    not null default 'md' check (text_size in ('md', 'lg')),
  best_streak          integer not null default 0 check (best_streak between 0 and 100000),
  updated_at           timestamptz not null default now()
);

-- ---------- saved shloks ----------
create table public.bookmarks (
  user_id    uuid not null references auth.users (id) on delete cascade,
  shlok_id   text not null check (public.is_shlok_id(shlok_id)),
  created_at timestamptz not null default now(),
  primary key (user_id, shlok_id)
);

-- ---------- reading progress ----------
create table public.shlok_reads (
  user_id       uuid not null references auth.users (id) on delete cascade,
  shlok_id      text not null check (public.is_shlok_id(shlok_id)),
  first_read_on date not null,
  primary key (user_id, shlok_id)
);

create table public.reading_days (
  user_id   uuid not null references auth.users (id) on delete cascade,
  day       date not null check (day >= date '2024-01-01'),
  shlok_ids text[] not null default '{}' check (cardinality(shlok_ids) <= 1000),
  primary key (user_id, day)
);

-- ---------- timestamps ----------
create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger set_updated_at before insert or update on public.user_settings
  for each row execute function public.set_updated_at();

-- ---------- new sign-up → profile + settings rows ----------
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  name   text := nullif(left(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', '')), 80), '');
  avatar text := coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture');
begin
  -- Keep only a Google account picture from sign-up data; our own uploads come later.
  if avatar is not null and (avatar not like 'https://lh3.googleusercontent.com/%' or char_length(avatar) > 500) then
    avatar := null;
  end if;
  insert into public.profiles (id, email, full_name, avatar_url) values (new.id, new.email, name, avatar);
  insert into public.user_settings (user_id) values (new.id);
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- record one read (called when a card has been on screen long enough) ----------
create function public.record_read(p_shlok text, p_day date) returns void
language plpgsql security invoker set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  if not public.is_shlok_id(p_shlok) then
    raise exception 'invalid shlok id' using errcode = '22023';
  end if;
  -- The phone's local date; allow time zones either side of the server's.
  if p_day < current_date - 2 or p_day > current_date + 2 then
    raise exception 'invalid day' using errcode = '22023';
  end if;

  insert into public.shlok_reads (user_id, shlok_id, first_read_on)
  values (uid, p_shlok, p_day)
  on conflict do nothing;

  insert into public.reading_days (user_id, day, shlok_ids)
  values (uid, p_day, array[p_shlok])
  on conflict (user_id, day) do update
    set shlok_ids = case
      when p_shlok = any (public.reading_days.shlok_ids) then public.reading_days.shlok_ids
      else public.reading_days.shlok_ids || p_shlok
    end;
end $$;

-- ---------- merge this phone's progress into the account, return the union ----------
-- p_bookmarks: ["2.47", …]   p_reads: [{"id":"2.47","day":"2026-11-26"}, …]
-- p_days: [{"day":"2026-11-26","ids":["2.47"]}, …] (each day once)   p_best: best streak seen on the phone
create function public.merge_progress(p_bookmarks text[], p_reads jsonb, p_days jsonb, p_best integer)
returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  if coalesce(cardinality(p_bookmarks), 0) > 1000
     or jsonb_array_length(coalesce(p_reads, '[]'::jsonb)) > 1000
     or jsonb_array_length(coalesce(p_days, '[]'::jsonb)) > 4000 then
    raise exception 'too much data' using errcode = '22023';
  end if;

  insert into public.bookmarks (user_id, shlok_id)
  select uid, b from unnest(coalesce(p_bookmarks, '{}'::text[])) as b
  where public.is_shlok_id(b)
  on conflict do nothing;

  insert into public.shlok_reads (user_id, shlok_id, first_read_on)
  select distinct on (r ->> 'id') uid, r ->> 'id', (r ->> 'day')::date
  from jsonb_array_elements(coalesce(p_reads, '[]'::jsonb)) as r
  where public.is_shlok_id(r ->> 'id') and (r ->> 'day') ~ '^\d{4}-\d{2}-\d{2}$' and (r ->> 'day') >= '2024-01-01'
  on conflict do nothing;

  insert into public.reading_days (user_id, day, shlok_ids)
  select distinct on (d ->> 'day')
    uid,
    (d ->> 'day')::date,
    coalesce(array(
      select distinct x from jsonb_array_elements_text(coalesce(d -> 'ids', '[]'::jsonb)) as x
      where public.is_shlok_id(x)
    ), '{}'::text[])
  from jsonb_array_elements(coalesce(p_days, '[]'::jsonb)) as d
  where (d ->> 'day') ~ '^\d{4}-\d{2}-\d{2}$' and (d ->> 'day') >= '2024-01-01'
  on conflict (user_id, day) do update
    set shlok_ids = array(select distinct x from unnest(public.reading_days.shlok_ids || excluded.shlok_ids) as x);

  update public.user_settings
  set best_streak = greatest(best_streak, least(greatest(coalesce(p_best, 0), 0), 100000))
  where user_id = uid;

  return jsonb_build_object(
    'bookmarks', coalesce((select jsonb_agg(shlok_id order by created_at desc) from public.bookmarks where user_id = uid), '[]'::jsonb),
    'reads', coalesce((select jsonb_agg(shlok_id) from public.shlok_reads where user_id = uid), '[]'::jsonb),
    'days', coalesce((
      select jsonb_agg(jsonb_build_object('day', day, 'ids', to_jsonb(shlok_ids)) order by day)
      from public.reading_days where user_id = uid and day > current_date - 800
    ), '[]'::jsonb),
    'best_streak', coalesce((select best_streak from public.user_settings where user_id = uid), 0)
  );
end $$;

-- ---------- delete my account (cascades to every table above) ----------
create function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  delete from auth.users where id = (select auth.uid());
end $$;

-- ---------- Row Level Security: only your own rows ----------
alter table public.profiles      enable row level security;
alter table public.user_settings enable row level security;
alter table public.bookmarks     enable row level security;
alter table public.shlok_reads   enable row level security;
alter table public.reading_days  enable row level security;

create policy "own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "update own profile" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "own settings" on public.user_settings
  for select to authenticated using (user_id = (select auth.uid()));
create policy "update own settings" on public.user_settings
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "own bookmarks" on public.bookmarks
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own reads" on public.shlok_reads
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own reading days" on public.reading_days
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- ---------- privileges: start from zero, give back only what the app needs ----------
revoke all on public.profiles, public.user_settings, public.bookmarks, public.shlok_reads, public.reading_days from anon, authenticated;

grant select on public.profiles to authenticated;
grant update (full_name, avatar_url, last_seen_at) on public.profiles to authenticated;

grant select on public.user_settings to authenticated;
grant update (language, show_transliteration, speak_meaning, text_size) on public.user_settings to authenticated;
-- best_streak only moves up, through merge_progress (which runs as the user).
grant update (best_streak) on public.user_settings to authenticated;

grant select, insert, delete on public.bookmarks to authenticated;
grant select, insert on public.shlok_reads to authenticated;
grant select, insert, update (shlok_ids) on public.reading_days to authenticated;

revoke execute on function
  public.is_shlok_id(text), public.set_updated_at(), public.handle_new_user(),
  public.record_read(text, date), public.merge_progress(text[], jsonb, jsonb, integer), public.delete_my_account()
from public, anon;
grant execute on function
  public.is_shlok_id(text), public.record_read(text, date), public.merge_progress(text[], jsonb, jsonb, integer), public.delete_my_account()
to authenticated;

-- =====================================================================
-- Profile photos (Storage bucket "avatars")
-- Anyone can view a photo by its URL (needed for <img>), but a signed-in user
-- can only upload / replace / delete files inside their own folder: <user id>/...
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 1048576, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "avatars: upload own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatars: update own" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatars: delete own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Listing through the API: only your own folder (public URLs still work for <img>).
create policy "avatars: read own" on storage.objects
  for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
