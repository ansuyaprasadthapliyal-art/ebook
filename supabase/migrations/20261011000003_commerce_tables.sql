-- ========================================================
-- MIGRATION 3: Commerce, UPI Payments & Purchases
-- ========================================================

-- 1. Payments (UPI UTR Proofs & Verification)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id text not null references public.books(id) on delete cascade,
  amount_inr numeric not null check (amount_inr > 0),
  upi_utr text not null,
  proof_path text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null
);

create index if not exists idx_payments_user on public.payments(user_id);
create index if not exists idx_payments_status on public.payments(status);
create index if not exists idx_payments_upi_utr on public.payments(upi_utr);

-- 2. Purchases (Granted Book Ownership)
create table if not exists public.purchases (
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id text not null references public.books(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, book_id)
);

create index if not exists idx_purchases_user on public.purchases(user_id);
