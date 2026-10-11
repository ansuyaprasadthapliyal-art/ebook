-- ========================================================
-- MIGRATION 6: Storage Buckets & Access Policies
-- ========================================================

-- 1. Create Buckets
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values 
  ('covers', 'covers', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
  ('paid-books', 'paid-books', false, 104857600, array['application/json', 'application/pdf', 'application/epub+zip', 'text/plain'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- ========================================================
-- 2. POLICIES: covers (Public read; Admins write)
-- ========================================================
drop policy if exists "Covers are publicly readable" on storage.objects;
create policy "Covers are publicly readable"
  on storage.objects for select
  to public
  using (bucket_id = 'covers');

drop policy if exists "Only admins can upload covers" on storage.objects;
create policy "Only admins can upload covers"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'covers' and public.is_admin());

drop policy if exists "Only admins can update covers" on storage.objects;
create policy "Only admins can update covers"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'covers' and public.is_admin())
  with check (bucket_id = 'covers' and public.is_admin());

drop policy if exists "Only admins can delete covers" on storage.objects;
create policy "Only admins can delete covers"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'covers' and public.is_admin());

-- ========================================================
-- 3. POLICIES: paid-books (Private; Purchasers & Admins read)
-- ========================================================
drop policy if exists "Purchased users and admins can read paid books" on storage.objects;
create policy "Purchased users and admins can read paid books"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'paid-books'
    and (
      public.is_admin()
      or exists (
        select 1
        from public.purchases p
        where p.user_id = auth.uid()
          and (
            storage.objects.name like (p.book_id || '/%')
            or storage.objects.name = p.book_id
            or split_part(storage.objects.name, '.', 1) = p.book_id
          )
      )
    )
  );

drop policy if exists "Only admins can upload paid books" on storage.objects;
create policy "Only admins can upload paid books"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'paid-books' and public.is_admin());

drop policy if exists "Only admins can update paid books" on storage.objects;
create policy "Only admins can update paid books"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'paid-books' and public.is_admin())
  with check (bucket_id = 'paid-books' and public.is_admin());

drop policy if exists "Only admins can delete paid books" on storage.objects;
create policy "Only admins can delete paid books"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'paid-books' and public.is_admin());
