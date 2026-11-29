-- Fix for 20261129010000: one shared trigger function referenced NEW.day on shlok_reads (which has
-- no "day" column), so every insert into shlok_reads failed. One function per table instead.
drop trigger if exists reading_days_dates on public.reading_days;
drop trigger if exists shlok_reads_dates on public.shlok_reads;
drop function if exists public.guard_reading_dates();

create function public.guard_reading_day() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.day > current_date + 2 then
    return null; -- far-future day: silently dropped
  end if;
  return new;
end $$;

create function public.guard_first_read() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.first_read_on > current_date + 2 then
    return null;
  end if;
  return new;
end $$;

create trigger reading_days_dates before insert or update on public.reading_days
  for each row execute function public.guard_reading_day();
create trigger shlok_reads_dates before insert or update on public.shlok_reads
  for each row execute function public.guard_first_read();

revoke execute on function public.guard_reading_day(), public.guard_first_read() from public, anon, authenticated;
