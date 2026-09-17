-- Local migration only. Apply manually in the Supabase SQL editor after review.

begin;

alter table public.stores
add column logo_path text null;

alter table public.stores
add constraint stores_logo_path_matches_store
check (
  logo_path is null
  or logo_path ~ (
    '^' || id::text ||
    '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$'
  )
);

comment on column public.stores.logo_path is
  'Private object path for the unit visual identity in storage.store-logos.';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'store-logos',
  'store-logos',
  false,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do update
set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Authenticated users read store logos"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'store-logos'
  and (select auth.uid()) is not null
  and array_length(storage.foldername(name), 1) = 1
  and (storage.foldername(name))[1] in (select id::text from public.stores)
  and storage.filename(name) ~
    '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$'
);

create policy "Authenticated users upload store logos"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'store-logos'
  and (select auth.uid()) is not null
  and array_length(storage.foldername(name), 1) = 1
  and (storage.foldername(name))[1] in (select id::text from public.stores)
  and storage.filename(name) ~
    '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$'
);

create policy "Authenticated users update store logos"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'store-logos'
  and (select auth.uid()) is not null
  and array_length(storage.foldername(name), 1) = 1
  and (storage.foldername(name))[1] in (select id::text from public.stores)
  and storage.filename(name) ~
    '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$'
)
with check (
  bucket_id = 'store-logos'
  and (select auth.uid()) is not null
  and array_length(storage.foldername(name), 1) = 1
  and (storage.foldername(name))[1] in (select id::text from public.stores)
  and storage.filename(name) ~
    '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$'
);

create policy "Authenticated users delete store logos"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'store-logos'
  and (select auth.uid()) is not null
  and array_length(storage.foldername(name), 1) = 1
  and (storage.foldername(name))[1] in (select id::text from public.stores)
  and storage.filename(name) ~
    '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$'
);

commit;
