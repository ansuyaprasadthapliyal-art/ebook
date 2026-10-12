-- ========================================================
-- MIGRATION 1: Core User Profiles, Admin Registry & Books Catalog
-- ========================================================

-- Enable UUID extension if not already present
create extension if not exists "uuid-ossp";

-- 1. Admin Users Registry
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 2. User Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  signup_number bigint generated always as identity,
  leaderboard_group int,
  created_at timestamptz not null default now()
);

-- Index for leaderboard lookups
create index if not exists idx_profiles_leaderboard_group on public.profiles(leaderboard_group);
create index if not exists idx_profiles_signup_number on public.profiles(signup_number);

-- 3. Automatic Profile Creation Trigger on auth.users insert
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_signup_number bigint;
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture')
  )
  on conflict (id) do update
    set display_name = coalesce(excluded.display_name, public.profiles.display_name),
        avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url)
  returning signup_number into v_signup_number;

  update public.profiles
  set leaderboard_group = coalesce(leaderboard_group, ((v_signup_number - 1) / 1000) + 1)
  where id = new.id;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. Books Catalog
create table if not exists public.books (
  id text primary key,
  title text not null,
  author text not null,
  category text not null,
  format text not null,
  is_paid boolean not null default false,
  price_inr numeric check (price_inr is null or price_inr >= 0),
  cover_url text,
  total_words int check (total_words is null or total_words >= 0),
  total_pages int check (total_pages is null or total_pages > 0),
  storage_path text,
  created_at timestamptz not null default now()
);

create index if not exists idx_books_category on public.books(category);
create index if not exists idx_books_is_paid on public.books(is_paid);
