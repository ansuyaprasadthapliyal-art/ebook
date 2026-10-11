-- ========================================================
-- MIGRATION 8: Function Permissions Hardening & Catalog Seed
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

-- 5. Seed initial book catalog entries so heartbeats and payments have valid foreign key targets
insert into public.books (id, title, author, category, format, is_paid, price_inr, total_words, total_pages)
values 
  ('think-and-grow-rich', 'Think and Grow Rich', 'Napoleon Hill', 'Self-Help', 'pdf', true, 299, 68000, 238),
  ('as-a-man-thinketh', 'As a Man Thinketh', 'James Allen', 'Self-Help', 'pdf', false, 0, 10500, 42)
on conflict (id) do update set
  title = excluded.title,
  author = excluded.author,
  category = excluded.category,
  format = excluded.format,
  is_paid = excluded.is_paid,
  price_inr = excluded.price_inr,
  total_words = excluded.total_words,
  total_pages = excluded.total_pages;

-- 6. Helper function for test cleanup (only deletes calling user's own test records)
create or replace function public.cleanup_test_user_data()
returns void
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Unauthorized';
  end if;

  delete from public.payments where user_id = v_uid and (upi_utr like 'TEST%' or upi_utr = '123456789012');
  delete from public.reading_sessions where user_id = v_uid;
  delete from public.daily_streaks where user_id = v_uid;
  delete from public.reading_progress where user_id = v_uid;
  delete from public.completions where user_id = v_uid;
  delete from public.site_visits where visitor_id like 'test-%';
end;
$$;

revoke execute on function public.cleanup_test_user_data() from public, anon;
grant execute on function public.cleanup_test_user_data() to authenticated;
