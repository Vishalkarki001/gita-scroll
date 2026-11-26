-- =====================================================================
-- Batched reads: the app now sends the shloks read in the last ~30 seconds in one call instead
-- of one call per card (about 6× fewer requests at scale). Same checks as record_read.
-- p_reads: [{"id":"2.47","day":"2026-11-26"}, …]  (max 200 per call)
-- =====================================================================
create function public.record_reads(p_reads jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  if jsonb_typeof(p_reads) is distinct from 'array' or jsonb_array_length(p_reads) > 200 then
    raise exception 'invalid reads' using errcode = '22023';
  end if;

  -- Only well-formed ids, and days near today (the phone's local date, any time zone).
  with valid as (
    select distinct r ->> 'id' as shlok_id, (r ->> 'day')::date as day
    from jsonb_array_elements(p_reads) as r
    where public.is_shlok_id(r ->> 'id')
      and (r ->> 'day') ~ '^\d{4}-\d{2}-\d{2}$'
      and (r ->> 'day')::date between current_date - 2 and current_date + 2
  )
  insert into public.shlok_reads (user_id, shlok_id, first_read_on)
  select distinct on (shlok_id) uid, shlok_id, day from valid order by shlok_id, day
  on conflict do nothing;

  with valid as (
    select distinct r ->> 'id' as shlok_id, (r ->> 'day')::date as day
    from jsonb_array_elements(p_reads) as r
    where public.is_shlok_id(r ->> 'id')
      and (r ->> 'day') ~ '^\d{4}-\d{2}-\d{2}$'
      and (r ->> 'day')::date between current_date - 2 and current_date + 2
  )
  insert into public.reading_days (user_id, day, shlok_ids)
  select uid, day, array_agg(shlok_id) from valid group by day
  on conflict (user_id, day) do update
    set shlok_ids = array(select distinct x from unnest(public.reading_days.shlok_ids || excluded.shlok_ids) as x);
end $$;

revoke execute on function public.record_reads(jsonb) from public, anon;
grant execute on function public.record_reads(jsonb) to authenticated;
