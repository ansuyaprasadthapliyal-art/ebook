-- ========================================================
-- MIGRATION 2: Reading Progress, Sessions, Streaks, Completions & Analytics
-- ========================================================

-- 1. Reading Progress
create table if not exists public.reading_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id text not null references public.books(id) on delete cascade,
  chapter_index int not null default 0,
  page_number int not null default 1,
  pct numeric not null default 0 check (pct >= 0 and pct <= 100),
  updated_at timestamptz not null default now(),
  primary key (user_id, book_id)
);

create index if not exists idx_reading_progress_user on public.reading_progress(user_id);

-- 2. Reading Sessions (Heartbeat records)
create table if not exists public.reading_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id text not null references public.books(id) on delete cascade,
  page_number int not null,
  valid_seconds int not null check (valid_seconds >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_reading_sessions_user_time on public.reading_sessions(user_id, created_at desc);
create index if not exists idx_reading_sessions_user_book on public.reading_sessions(user_id, book_id);

-- 3. Daily Streaks
create table if not exists public.daily_streaks (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default (now() at time zone 'utc')::date,
  valid_seconds int not null default 0 check (valid_seconds >= 0),
  primary key (user_id, day)
);

create index if not exists idx_daily_streaks_user_day on public.daily_streaks(user_id, day desc);

-- 4. Book Completions
create table if not exists public.completions (
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id text not null references public.books(id) on delete cascade,
  completed_at timestamptz not null default now(),
  valid_seconds int not null default 0 check (valid_seconds >= 0),
  primary key (user_id, book_id)
);

create index if not exists idx_completions_user on public.completions(user_id);

-- 5. Site Visits (Telemetry & Traffic Analytics)
create table if not exists public.site_visits (
  id uuid primary key default gen_random_uuid(),
  visitor_id text not null,
  user_id uuid null references auth.users(id) on delete set null,
  path text not null,
  country text null,
  device text null,
  referrer text null,
  created_at timestamptz not null default now()
);

create index if not exists idx_site_visits_created_at on public.site_visits(created_at desc);
create index if not exists idx_site_visits_visitor_path_time on public.site_visits(visitor_id, path, created_at desc);
