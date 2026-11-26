-- =====================================================================
-- "Gita se poochho" chats, saved in the account (every phone), with a daily question limit.
--
-- * ask_chats     one row per conversation (title = its first question)
-- * ask_turns     one row per question + its answer (answer filled in when it arrives)
-- * ask_begin()   the ONLY way to add a question: checks the daily limit and the chat's owner,
--                 counts and saves the question in one locked step (a burst can't pass the limit)
-- * ask_finish()  stores the answer (+ server signature) of the caller's own unanswered question
-- * ask_usage()   how many questions are used / allowed today
--
-- The limit lives here, not in the app, so no browser or API caller can change it.
-- "Today" is India time (Asia/Kolkata).
-- =====================================================================

create table public.ask_chats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index ask_chats_user_recent on public.ask_chats (user_id, updated_at desc);

create table public.ask_turns (
  id bigint generated always as identity primary key,
  chat_id uuid not null references public.ask_chats (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  question text not null check (char_length(question) between 3 and 600),
  guidance text check (char_length(guidance) <= 4000),
  picks jsonb not null default '[]'::jsonb
    check (jsonb_typeof(picks) = 'array' and jsonb_array_length(picks) <= 3),
  crisis boolean not null default false,
  source text check (source in ('ai', 'offline')),
  -- Server signature over the answer. Follow-ups only send signed answers to the AI, so text written
  -- into a turn by anything other than our server can't steer the model.
  sig text check (char_length(sig) <= 100),
  created_at timestamptz not null default now()
);
create index ask_turns_chat on public.ask_turns (chat_id, id);
create index ask_turns_user_day on public.ask_turns (user_id, created_at desc);

alter table public.ask_chats enable row level security;
alter table public.ask_turns enable row level security;

-- Read and delete your own chats; turns are read-only (writes go through the functions below).
create policy "ask_chats: read own" on public.ask_chats for select to authenticated using ((select auth.uid()) = user_id);
create policy "ask_chats: delete own" on public.ask_chats for delete to authenticated using ((select auth.uid()) = user_id);
create policy "ask_turns: read own" on public.ask_turns for select to authenticated using ((select auth.uid()) = user_id);

revoke all on public.ask_chats, public.ask_turns from anon, authenticated;
grant select, delete on public.ask_chats to authenticated;
grant select on public.ask_turns to authenticated;
grant all on public.ask_chats, public.ask_turns to service_role;

-- ---------------------------------------------------------------------
-- Limits (change here only)
-- ---------------------------------------------------------------------
create function public.ask_daily_limit() returns int language sql immutable set search_path = '' as $$ select 20 $$;
create function public.ask_chat_limit() returns int language sql immutable set search_path = '' as $$ select 20 $$;

/** Start of today in India time. */
create function public._ask_day_start() returns timestamptz
language sql stable set search_path = '' as $$
  select (date_trunc('day', now() at time zone 'Asia/Kolkata')) at time zone 'Asia/Kolkata'
$$;

create function public.ask_usage() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'used', (select count(*) from public.ask_turns t where t.user_id = uid and t.created_at >= public._ask_day_start()),
    'limit', public.ask_daily_limit()
  );
end $$;

/**
 * Saves a question (new chat when p_chat is null) if today's limit allows it.
 * Returns {chat_id, turn_id, used, limit}, or {limited: true, used, limit}, or
 * {chat_full: true} when that conversation already has ask_chat_limit() questions.
 */
create function public.ask_begin(p_chat uuid, p_question text) returns jsonb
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
  if char_length(q) < 3 or char_length(q) > 600 then
    raise exception 'invalid question' using errcode = '22023';
  end if;

  -- One question at a time per person, so parallel requests are counted one by one.
  perform pg_advisory_xact_lock(hashtextextended('ask:' || uid::text, 0));

  select count(*) into used from public.ask_turns t where t.user_id = uid and t.created_at >= public._ask_day_start();
  if used >= public.ask_daily_limit() then
    return jsonb_build_object('limited', true, 'used', used, 'limit', public.ask_daily_limit());
  end if;

  if chat is null then
    insert into public.ask_chats (user_id, title) values (uid, left(q, 120)) returning id into chat;
  else
    -- Only your own chat (someone else's id looks exactly like a missing one).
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
  return jsonb_build_object('chat_id', chat, 'turn_id', turn, 'used', used + 1, 'limit', public.ask_daily_limit());
end $$;

/** Stores the answer to the caller's own question (once). */
create function public.ask_finish(p_turn bigint, p_guidance text, p_picks jsonb, p_crisis boolean, p_source text, p_sig text) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  update public.ask_turns t
     set guidance = left(coalesce(p_guidance, ''), 4000),
         picks = coalesce(p_picks, '[]'::jsonb),
         crisis = coalesce(p_crisis, false),
         source = p_source,
         sig = left(p_sig, 100)
   where t.id = p_turn and t.user_id = uid and t.guidance is null;
end $$;

revoke execute on function public.ask_usage(), public.ask_begin(uuid, text),
  public.ask_finish(bigint, text, jsonb, boolean, text, text), public._ask_day_start(),
  public.ask_daily_limit(), public.ask_chat_limit() from public, anon;
grant execute on function public.ask_usage(), public.ask_begin(uuid, text),
  public.ask_finish(bigint, text, jsonb, boolean, text, text) to authenticated;
grant execute on function public._ask_day_start(), public.ask_daily_limit(), public.ask_chat_limit() to authenticated, service_role;
