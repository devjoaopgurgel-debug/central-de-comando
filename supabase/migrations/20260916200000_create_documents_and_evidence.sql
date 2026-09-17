begin;

create table public.document_categories (
  id uuid primary key default gen_random_uuid(), name text not null unique check (btrim(name) <> ''), is_active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete restrict,
  document_category_id uuid references public.document_categories(id) on delete restrict,
  document_category_name_snapshot text,
  title text not null check (btrim(title) <> ''), description text,
  original_file_name text not null check (btrim(original_file_name) <> ''), file_path text not null check (btrim(file_path) <> ''), mime_type text not null check (btrim(mime_type) <> ''), file_size_bytes bigint not null check (file_size_bytes > 0),
  document_date date, expires_on date, is_archived boolean not null default false,
  action_plan_id uuid references public.action_plans(id) on delete restrict,
  audit_id uuid references public.audits(id) on delete restrict,
  field_visit_id uuid references public.field_visits(id) on delete restrict,
  maintenance_request_id uuid references public.maintenance_requests(id) on delete restrict,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  constraint documents_one_operational_context check (num_nonnulls(action_plan_id, audit_id, field_visit_id, maintenance_request_id) <= 1),
  constraint documents_file_path_matches_identity check (file_path like (store_id::text || '/' || id::text || '/%') and file_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|png|jpe?g|webp|xls|xlsx|doc|docx)$'),
  constraint documents_category_snapshot_consistency check ((document_category_id is null and document_category_name_snapshot is null) or (document_category_id is not null and btrim(coalesce(document_category_name_snapshot, '')) <> ''))
);

create index documents_store_id_idx on public.documents(store_id);
create index documents_category_id_idx on public.documents(document_category_id);
create index documents_expires_on_idx on public.documents(expires_on);
create index documents_archived_idx on public.documents(is_archived);
create index documents_created_at_idx on public.documents(created_at desc);
create index documents_action_plan_id_idx on public.documents(action_plan_id);
create index documents_audit_id_idx on public.documents(audit_id);
create index documents_field_visit_id_idx on public.documents(field_visit_id);
create index documents_maintenance_request_id_idx on public.documents(maintenance_request_id);
create trigger document_categories_set_updated_at before update on public.document_categories for each row execute function public.set_updated_at();
create trigger documents_set_updated_at before update on public.documents for each row execute function public.set_updated_at();
alter table public.document_categories enable row level security;
alter table public.documents enable row level security;
revoke all on table public.document_categories, public.documents from anon, authenticated;
grant select, insert, update on table public.document_categories, public.documents to authenticated;
create policy "Authenticated user reads document categories" on public.document_categories for select to authenticated using ((select auth.uid()) is not null);
create policy "Authenticated user creates document categories" on public.document_categories for insert to authenticated with check ((select auth.uid()) is not null);
create policy "Authenticated user updates document categories" on public.document_categories for update to authenticated using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null);
create policy "Authenticated user reads documents" on public.documents for select to authenticated using ((select auth.uid()) is not null);
create policy "Authenticated user creates documents" on public.documents for insert to authenticated with check ((select auth.uid()) is not null);
create policy "Authenticated user updates documents" on public.documents for update to authenticated using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('unit-documents', 'unit-documents', false, 20971520, array['application/pdf','image/png','image/jpeg','image/webp','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update set public = false, file_size_limit = 20971520, allowed_mime_types = excluded.allowed_mime_types;

create policy "Authenticated user reads unit documents" on storage.objects for select to authenticated using (bucket_id = 'unit-documents' and array_length(storage.foldername(name), 1) = 2 and (storage.foldername(name))[1] in (select id::text from public.stores) and (storage.foldername(name))[2] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' and storage.filename(name) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|png|jpe?g|webp|xls|xlsx|doc|docx)$');
create policy "Authenticated user uploads unit documents" on storage.objects for insert to authenticated with check (bucket_id = 'unit-documents' and array_length(storage.foldername(name), 1) = 2 and (storage.foldername(name))[1] in (select id::text from public.stores) and (storage.foldername(name))[2] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' and storage.filename(name) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|png|jpe?g|webp|xls|xlsx|doc|docx)$');
create policy "Authenticated user updates unit documents" on storage.objects for update to authenticated using (bucket_id = 'unit-documents' and array_length(storage.foldername(name), 1) = 2 and (storage.foldername(name))[1] in (select id::text from public.stores) and (storage.foldername(name))[2] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' and storage.filename(name) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|png|jpe?g|webp|xls|xlsx|doc|docx)$') with check (bucket_id = 'unit-documents' and array_length(storage.foldername(name), 1) = 2 and (storage.foldername(name))[1] in (select id::text from public.stores) and (storage.foldername(name))[2] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' and storage.filename(name) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|png|jpe?g|webp|xls|xlsx|doc|docx)$');
create policy "Authenticated user deletes unit documents" on storage.objects for delete to authenticated using (bucket_id = 'unit-documents' and array_length(storage.foldername(name), 1) = 2 and (storage.foldername(name))[1] in (select id::text from public.stores) and (storage.foldername(name))[2] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' and storage.filename(name) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|png|jpe?g|webp|xls|xlsx|doc|docx)$');

commit;
