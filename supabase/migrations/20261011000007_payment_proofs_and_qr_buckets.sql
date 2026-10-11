-- ========================================================
-- MIGRATION 7: Storage Buckets: payment-proofs & qr-codes
-- ========================================================

-- 1. Create Buckets
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values 
  ('payment-proofs', 'payment-proofs', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('qr-codes', 'qr-codes', false, 2097152, array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- ========================================================
-- 2. POLICIES: payment-proofs
-- Private: users can upload & read only inside a folder named with their own user id;
-- admins can read, update and delete all.
-- ========================================================
drop policy if exists "Users can upload payment proofs to own folder" on storage.objects;
create policy "Users can upload payment proofs to own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'payment-proofs'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or name like (auth.uid()::text || '/%')
    )
  );

drop policy if exists "Users and admins can read own payment proofs" on storage.objects;
create policy "Users and admins can read own payment proofs"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'payment-proofs'
    and (
      public.is_admin()
      or (storage.foldername(name))[1] = auth.uid()::text
      or name like (auth.uid()::text || '/%')
    )
  );

drop policy if exists "Users and admins can update own payment proofs" on storage.objects;
create policy "Users and admins can update own payment proofs"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'payment-proofs'
    and (
      public.is_admin()
      or (storage.foldername(name))[1] = auth.uid()::text
      or name like (auth.uid()::text || '/%')
    )
  )
  with check (
    bucket_id = 'payment-proofs'
    and (
      public.is_admin()
      or (storage.foldername(name))[1] = auth.uid()::text
      or name like (auth.uid()::text || '/%')
    )
  );

drop policy if exists "Users and admins can delete own payment proofs" on storage.objects;
create policy "Users and admins can delete own payment proofs"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'payment-proofs'
    and (
      public.is_admin()
      or (storage.foldername(name))[1] = auth.uid()::text
      or name like (auth.uid()::text || '/%')
    )
  );

-- ========================================================
-- 3. POLICIES: qr-codes
-- Authenticated users can read; only admins can write (insert, update, delete).
-- ========================================================
drop policy if exists "Authenticated users can read qr-codes" on storage.objects;
create policy "Authenticated users can read qr-codes"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'qr-codes');

drop policy if exists "Only admins can upload qr-codes" on storage.objects;
create policy "Only admins can upload qr-codes"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'qr-codes' and public.is_admin());

drop policy if exists "Only admins can update qr-codes" on storage.objects;
create policy "Only admins can update qr-codes"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'qr-codes' and public.is_admin())
  with check (bucket_id = 'qr-codes' and public.is_admin());

drop policy if exists "Only admins can delete qr-codes" on storage.objects;
create policy "Only admins can delete qr-codes"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'qr-codes' and public.is_admin());
