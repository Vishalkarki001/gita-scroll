-- =====================================================================
-- "Progress reset karo" for signed-in users: clears their own reading progress
-- (read shloks, reading days, best streak). Saved shloks and settings stay.
-- Runs as the user, so Row Level Security still limits it to their own rows.
-- =====================================================================
grant delete on public.shlok_reads, public.reading_days to authenticated;

create function public.reset_my_progress() returns void
language plpgsql security invoker set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  delete from public.shlok_reads where user_id = uid;
  delete from public.reading_days where user_id = uid;
  update public.user_settings set best_streak = 0 where user_id = uid;
end $$;

revoke execute on function public.reset_my_progress() from public, anon;
grant execute on function public.reset_my_progress() to authenticated;
