-- ========================================================
-- MIGRATION 8: Function Permissions Hardening & Foreign Key Fix
-- ========================================================

-- 1. handle_new_user()
-- Trigger-only function on auth.users; revoke execution from client roles so it cannot be invoked directly via RPC
revoke execute on function public.handle_new_user() from public;
revoke execute on function public.handle_new_user() from anon;
revoke execute on function public.handle_new_user() from authenticated;

-- 2. record_heartbeat()
-- Only signed-in users should be able to call the heartbeat RPC
revoke execute on function public.record_heartbeat(text, integer, integer) from public;
revoke execute on function public.record_heartbeat(text, integer, integer) from anon;
grant execute on function public.record_heartbeat(text, integer, integer) to authenticated;

-- 3. log_visit()
-- Telemetry is open to both anonymous visitors and authenticated users
revoke execute on function public.log_visit(text, text, text, text) from public;
grant execute on function public.log_visit(text, text, text, text) to anon, authenticated;

-- 4. Clean up legacy rls_auto_enable helper if it exists
do $$
begin
  if exists (
    select 1 from pg_proc p 
    join pg_namespace n on p.pronamespace = n.oid 
    where n.nspname = 'public' and p.proname = 'rls_auto_enable'
  ) then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end $$;

-- 5. Fix foreign key on site_visits.user_id to ensure ON DELETE CASCADE
-- (Previously ON DELETE SET NULL; updated so all tables with user_id cascade uniformly)
alter table public.site_visits
  drop constraint if exists site_visits_user_id_fkey,
  add constraint site_visits_user_id_fkey
    foreign key (user_id) references auth.users(id) on delete cascade;
