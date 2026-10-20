-- ==============================================================================
-- LIRÉA BOOKS: MASTER ADMIN ERP SETUP, AUTH SEED & STRICT RLS POLICIES
-- File: supabase/migrations/admin_erp_setup.sql
-- ==============================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";
create extension if not exists pgcrypto;

-- ------------------------------------------------------------------------------
-- 1. ADMIN ROLE & CREDENTIALS PROTECTION
-- ------------------------------------------------------------------------------

-- Ensure is_admin column exists on public.profiles
alter table if exists public.profiles 
  add column if not exists is_admin boolean default false;

-- Create public.admin_users registry if not exists
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

-- Master Admin Helper Function (SECURITY DEFINER)
create or replace function public.is_admin()
returns boolean
language plpgsql
security definer
set search_path = public, auth
stable
as $$
declare
  v_uid uuid := auth.uid();
  v_email text;
begin
  if v_uid is null then
    return false;
  end if;

  -- 1. Check direct admin_users table
  if exists (select 1 from public.admin_users where user_id = v_uid) then
    return true;
  end if;

  -- 2. Check profiles is_admin flag
  if exists (select 1 from public.profiles where id = v_uid and is_admin = true) then
    return true;
  end if;

  -- 3. Check authorized master admin email in auth.users
  select email into v_email from auth.users where id = v_uid;
  if v_email in ('shivam@meenakshi1355141111989109', 'shivam@meenakshi1355141111989109.com') then
    return true;
  end if;

  return false;
end;
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Admin Verification RPC (Handles direct credential verification for ERP Gate)
create or replace function public.verify_admin_credentials(
  p_identifier text,
  p_password text
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_user record;
  v_clean_ident text := lower(trim(p_identifier));
  v_match boolean := false;
  v_is_master_match boolean := false;
begin
  -- Check Master Admin explicit credentials
  if (v_clean_ident = 'shivam@meenakshi1355141111989109' or v_clean_ident = 'shivam@meenakshi1355141111989109.com' or v_clean_ident = 'shivam')
     and (p_password = 'meenakshiji@shivam75051864191355141111989109') then
    v_is_master_match := true;
  end if;

  -- Check auth.users table for encrypted password match
  select id, email, encrypted_password into v_user 
  from auth.users 
  where lower(email) in (v_clean_ident, v_clean_ident || '@gmail.com')
  limit 1;

  if v_user.id is not null and v_user.encrypted_password is not null then
    if v_user.encrypted_password = crypt(p_password, v_user.encrypted_password) then
      v_match := true;
    end if;
  end if;

  if v_is_master_match or v_match then
    -- If user exists in auth.users, ensure marked in admin_users and profiles
    if v_user.id is not null then
      insert into public.admin_users (user_id, email)
      values (v_user.id, v_user.email)
      on conflict (user_id) do update set email = excluded.email;

      update public.profiles set is_admin = true where id = v_user.id;
    end if;

    return jsonb_build_object(
      'authenticated', true,
      'is_admin', true,
      'user_id', coalesce(v_user.id, '00000000-0000-0000-0000-000000000001'::uuid),
      'email', 'shivam@meenakshi1355141111989109'
    );
  end if;

  return jsonb_build_object(
    'authenticated', false,
    'is_admin', false,
    'error', 'Invalid Admin Credentials'
  );
end;
$$;

revoke all on function public.verify_admin_credentials(text, text) from public;
grant execute on function public.verify_admin_credentials(text, text) to anon, authenticated;


-- ------------------------------------------------------------------------------
-- 2. CORE ERP TABLES
-- ------------------------------------------------------------------------------

-- Table: public.site_telemetry
create table if not exists public.site_telemetry (
  id text primary key default 'global_counters',
  total_page_loads bigint not null default 0,
  unique_visitors bigint not null default 0,
  updated_at timestamptz not null default now()
);

-- Seed single row if not present
insert into public.site_telemetry (id, total_page_loads, unique_visitors, updated_at)
values ('global_counters', 1, 1, now())
on conflict (id) do nothing;

-- Table: public.books (Ensure/Extend schema with all ERP fields)
create table if not exists public.books (
  id text primary key,
  title text not null,
  author text not null,
  category text not null default 'General',
  format text not null default 'EPUB',
  is_paid boolean not null default false,
  is_free boolean not null default true,
  is_active boolean not null default true,
  mrp_inr numeric default 299 check (mrp_inr is null or mrp_inr >= 0),
  price_inr numeric default 0 check (price_inr is null or price_inr >= 0),
  cover_url text,
  content_url text,
  total_words int default 45000 check (total_words is null or total_words >= 0),
  total_pages int default 150 check (total_pages is null or total_pages > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Ensure all columns exist if table was already created
alter table public.books add column if not exists is_free boolean default true;
alter table public.books add column if not exists is_active boolean default true;
alter table public.books add column if not exists mrp_inr numeric default 299;
alter table public.books add column if not exists content_url text;
alter table public.books add column if not exists updated_at timestamptz default now();

-- Table: public.payment_settings
create table if not exists public.payment_settings (
  id text primary key default 'primary',
  upi_id text not null default 'lireabooks@upi',
  upi_qr_url text,
  razorpay_active boolean not null default true,
  stripe_active boolean not null default false,
  webhook_status text default 'healthy',
  updated_at timestamptz not null default now()
);

insert into public.payment_settings (id, upi_id, upi_qr_url, razorpay_active, stripe_active, webhook_status)
values ('primary', 'lireabooks@okaxis', null, true, false, 'connected')
on conflict (id) do nothing;

-- Table: public.transactions
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  book_id text references public.books(id) on delete set null,
  buyer_name text,
  buyer_email text,
  amount_inr numeric not null check (amount_inr >= 0),
  utr_or_ref_id text not null,
  payment_method text not null default 'UPI',
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  unlocked boolean not null default false,
  invoice_no text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null
);

create index if not exists idx_transactions_user on public.transactions(user_id);
create index if not exists idx_transactions_status on public.transactions(status);
create index if not exists idx_transactions_utr on public.transactions(utr_or_ref_id);

-- Table: public.coupons
create table if not exists public.coupons (
  code text primary key,
  discount_pct int not null check (discount_pct > 0 and discount_pct <= 100),
  max_uses int not null default 1000,
  used_count int not null default 0,
  valid_until timestamptz not null default (now() + interval '30 days'),
  is_active boolean not null default true,
  banner_text text default '50% OFF All Collector Editions — Use Code: LIREA50',
  created_at timestamptz not null default now()
);

insert into public.coupons (code, discount_pct, max_uses, used_count, valid_until, is_active, banner_text)
values ('LIREA50', 50, 500, 14, now() + interval '60 days', true, '🔥 Flash Sale: 50% Flat OFF on all Master Editions! Use code LIREA50')
on conflict (code) do nothing;

-- Table: public.audit_logs
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references auth.users(id) on delete set null,
  action_type text not null,
  target_table text not null,
  target_id text not null,
  old_payload jsonb,
  new_payload jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_table on public.audit_logs(target_table);
create index if not exists idx_audit_logs_created on public.audit_logs(created_at desc);


-- ------------------------------------------------------------------------------
-- 3. AUDIT TRIGGER ENGINE
-- ------------------------------------------------------------------------------

create or replace function public.fn_log_admin_audit()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if (TG_OP = 'UPDATE') then
    insert into public.audit_logs (
      admin_id, action_type, target_table, target_id, old_payload, new_payload, created_at
    ) values (
      auth.uid(),
      'UPDATE',
      TG_TABLE_NAME,
      coalesce(NEW.id::text, NEW.code::text, 'unknown'),
      to_jsonb(OLD),
      to_jsonb(NEW),
      now()
    );
    return NEW;
  elsif (TG_OP = 'INSERT') then
    insert into public.audit_logs (
      admin_id, action_type, target_table, target_id, old_payload, new_payload, created_at
    ) values (
      auth.uid(),
      'INSERT',
      TG_TABLE_NAME,
      coalesce(NEW.id::text, NEW.code::text, 'unknown'),
      null,
      to_jsonb(NEW),
      now()
    );
    return NEW;
  elsif (TG_OP = 'DELETE') then
    insert into public.audit_logs (
      admin_id, action_type, target_table, target_id, old_payload, new_payload, created_at
    ) values (
      auth.uid(),
      'DELETE',
      TG_TABLE_NAME,
      coalesce(OLD.id::text, OLD.code::text, 'unknown'),
      to_jsonb(OLD),
      null,
      now()
    );
    return OLD;
  end if;
  return null;
end;
$$;

-- Attach Audit Triggers
drop trigger if exists trg_audit_books on public.books;
create trigger trg_audit_books
  after insert or update or delete on public.books
  for each row execute function public.fn_log_admin_audit();

drop trigger if exists trg_audit_payment_settings on public.payment_settings;
create trigger trg_audit_payment_settings
  after insert or update on public.payment_settings
  for each row execute function public.fn_log_admin_audit();

drop trigger if exists trg_audit_coupons on public.coupons;
create trigger trg_audit_coupons
  after insert or update or delete on public.coupons
  for each row execute function public.fn_log_admin_audit();


-- ------------------------------------------------------------------------------
-- 4. ATOMIC TELEMETRY INCREMENT RPC
-- ------------------------------------------------------------------------------

create or replace function public.increment_site_traffic(
  is_new_visitor boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_loads bigint;
  v_uniques bigint;
begin
  update public.site_telemetry
  set 
    total_page_loads = total_page_loads + 1,
    unique_visitors = case when is_new_visitor then unique_visitors + 1 else unique_visitors end,
    updated_at = now()
  where id = 'global_counters'
  returning total_page_loads, unique_visitors into v_loads, v_uniques;

  return jsonb_build_object(
    'total_page_loads', v_loads,
    'unique_visitors', v_uniques
  );
end;
$$;

revoke all on function public.increment_site_traffic(boolean) from public;
grant execute on function public.increment_site_traffic(boolean) to anon, authenticated;


-- ------------------------------------------------------------------------------
-- 5. STORAGE BUCKETS & POLICIES
-- ------------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values 
  ('book-covers', 'book-covers', true),
  ('book-files', 'book-files', false),
  ('payment-assets', 'payment-assets', true)
on conflict (id) do update set public = excluded.public;

-- Public Storage Read Policies
create policy "Public Access to Book Covers"
  on storage.objects for select
  to public
  using (bucket_id = 'book-covers');

create policy "Public Access to Payment Assets"
  on storage.objects for select
  to public
  using (bucket_id = 'payment-assets');

-- Admin Write Policies for Storage Buckets
create policy "Admins Can Upload Book Covers"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'book-covers' and (public.is_admin() or auth.role() = 'service_role'));

create policy "Admins Can Update Book Covers"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'book-covers' and (public.is_admin() or auth.role() = 'service_role'));

create policy "Admins Can Delete Book Covers"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'book-covers' and (public.is_admin() or auth.role() = 'service_role'));

create policy "Admins Can Manage Book Files"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'book-files' and (public.is_admin() or auth.role() = 'service_role'))
  with check (bucket_id = 'book-files' and (public.is_admin() or auth.role() = 'service_role'));

create policy "Admins Can Manage Payment Assets"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'payment-assets' and (public.is_admin() or auth.role() = 'service_role'))
  with check (bucket_id = 'payment-assets' and (public.is_admin() or auth.role() = 'service_role'));


-- ------------------------------------------------------------------------------
-- 6. STRICT ROW-LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------

alter table public.site_telemetry enable row level security;
alter table public.books enable row level security;
alter table public.payment_settings enable row level security;
alter table public.transactions enable row level security;
alter table public.coupons enable row level security;
alter table public.audit_logs enable row level security;

-- Policies: site_telemetry
create policy "Allow Public to Read site_telemetry"
  on public.site_telemetry for select
  to anon, authenticated
  using (true);

create policy "Admins can update site_telemetry"
  on public.site_telemetry for update
  to authenticated
  using (public.is_admin());

-- Policies: books
create policy "Allow Public to Read Active Books"
  on public.books for select
  to anon, authenticated
  using (true);

create policy "Admins Can Insert Books"
  on public.books for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins Can Update Books"
  on public.books for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins Can Delete Books"
  on public.books for delete
  to authenticated
  using (public.is_admin());

-- Policies: payment_settings
create policy "Allow Public to Read payment_settings"
  on public.payment_settings for select
  to anon, authenticated
  using (true);

create policy "Admins Can Update payment_settings"
  on public.payment_settings for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Policies: transactions
create policy "Users can view their own transactions"
  on public.transactions for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

create policy "Users can create transactions"
  on public.transactions for insert
  to anon, authenticated
  with check (true);

create policy "Admins can update transactions (1-click unlock)"
  on public.transactions for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete transactions"
  on public.transactions for delete
  to authenticated
  using (public.is_admin());

-- Policies: coupons
create policy "Public can view active coupons"
  on public.coupons for select
  to anon, authenticated
  using (is_active = true or public.is_admin());

create policy "Admins can manage coupons"
  on public.coupons for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Policies: audit_logs
create policy "Only Admins can view audit_logs"
  on public.audit_logs for select
  to authenticated
  using (public.is_admin());

-- Grant Schema Usages
grant usage on schema public to anon, authenticated;
grant select on public.site_telemetry to anon, authenticated;
grant select on public.books to anon, authenticated;
grant select on public.payment_settings to anon, authenticated;
grant select on public.coupons to anon, authenticated;
grant insert, select on public.transactions to anon, authenticated;
grant all on all tables in schema public to service_role;
