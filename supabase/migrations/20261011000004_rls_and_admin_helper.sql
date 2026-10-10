-- ========================================================
-- MIGRATION 4: Admin Helper & Row Level Security (RLS) Policies
-- ========================================================

-- 1. Admin Verification Helper Function
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public, auth
stable
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

-- Revoke public execution and grant to authenticated
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- ========================================================
-- 2. ENABLE ROW LEVEL SECURITY ON EVERY TABLE
-- ========================================================
alter table public.admin_users enable row level security;
alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.reading_progress enable row level security;
alter table public.reading_sessions enable row level security;
alter table public.daily_streaks enable row level security;
alter table public.completions enable row level security;
alter table public.site_visits enable row level security;
alter table public.payments enable row level security;
alter table public.purchases enable row level security;

-- ========================================================
-- 3. POLICIES: admin_users
-- Only admins can select; nobody can write from client
-- ========================================================
create policy "Admins can view admin_users"
  on public.admin_users for select
  to authenticated
  using (public.is_admin());

-- ========================================================
-- 4. POLICIES: profiles
-- Users select and update only their own row; admins select all
-- ========================================================
create policy "Users and admins can select profiles"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id or public.is_admin());

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ========================================================
-- 5. POLICIES: books
-- Everyone can select; only admins can insert, update or delete
-- ========================================================
create policy "Books are viewable by everyone"
  on public.books for select
  to anon, authenticated
  using (true);

create policy "Admins can insert books"
  on public.books for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update books"
  on public.books for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete books"
  on public.books for delete
  to authenticated
  using (public.is_admin());

-- ========================================================
-- 6. POLICIES: reading_progress
-- Users select, insert and update only their own rows
-- ========================================================
create policy "Users can select own reading progress"
  on public.reading_progress for select
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

create policy "Users can insert own reading progress"
  on public.reading_progress for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update own reading progress"
  on public.reading_progress for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ========================================================
-- 7. POLICIES: reading_sessions, daily_streaks, completions
-- Users can SELECT their own rows ONLY (or admins).
-- No direct insert or update from client (written via functions).
-- ========================================================
create policy "Users can view own reading sessions"
  on public.reading_sessions for select
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

create policy "Users can view own daily streaks"
  on public.daily_streaks for select
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

create policy "Users can view own completions"
  on public.completions for select
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

-- ========================================================
-- 8. POLICIES: site_visits
-- No direct client access. Only admins can select.
-- Written only through log_visit() function.
-- ========================================================
create policy "Only admins can view site visits"
  on public.site_visits for select
  to authenticated
  using (public.is_admin());

-- ========================================================
-- 9. POLICIES: payments
-- Users can insert their own (status must be 'pending') and select their own;
-- only admins can update or select all.
-- ========================================================
create policy "Users and admins can select payments"
  on public.payments for select
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

create policy "Users can insert own pending payment"
  on public.payments for insert
  to authenticated
  with check (auth.uid() = user_id and status = 'pending');

create policy "Only admins can update payments"
  on public.payments for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ========================================================
-- 10. POLICIES: purchases
-- Users select their own; only admins insert
-- ========================================================
create policy "Users and admins can view purchases"
  on public.purchases for select
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

create policy "Only admins can insert purchases"
  on public.purchases for insert
  to authenticated
  with check (public.is_admin());
