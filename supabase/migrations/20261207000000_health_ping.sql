-- A tiny health check for /api/health: proves the site can reach the database.
-- Also called once a day by .github/workflows/keep-alive.yml so a free-plan project with few
-- visitors isn't paused for inactivity. Returns 1; reads no data.
create function public.health_ping() returns integer
language sql stable security invoker set search_path = '' as $$ select 1 $$;

revoke execute on function public.health_ping() from public;
grant execute on function public.health_ping() to anon, authenticated, service_role;
