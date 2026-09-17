begin;

create type public.data_import_type as enum ('COMMERCIAL_METRICS');
create type public.data_import_status as enum (
  'PROCESSING',
  'COMPLETED',
  'COMPLETED_WITH_ERRORS',
  'FAILED'
);

create table public.data_imports (
  id uuid primary key default gen_random_uuid(),
  import_type public.data_import_type not null,
  original_file_name text not null check (length(trim(original_file_name)) > 0),
  status public.data_import_status not null default 'PROCESSING',
  total_rows integer not null check (total_rows > 0),
  inserted_rows integer not null default 0 check (inserted_rows >= 0),
  updated_rows integer not null default 0 check (updated_rows >= 0),
  rejected_rows integer not null default 0 check (rejected_rows >= 0),
  failure_message text,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint data_imports_count_limit_check check (
    inserted_rows + updated_rows + rejected_rows <= total_rows
  ),
  constraint data_imports_lifecycle_check check (
    (
      status = 'PROCESSING'
      and completed_at is null
      and failure_message is null
    )
    or (
      status = 'COMPLETED'
      and completed_at is not null
      and rejected_rows = 0
      and inserted_rows + updated_rows = total_rows
      and failure_message is null
    )
    or (
      status = 'COMPLETED_WITH_ERRORS'
      and completed_at is not null
      and rejected_rows > 0
      and inserted_rows + updated_rows + rejected_rows = total_rows
      and failure_message is null
    )
    or (
      status = 'FAILED'
      and completed_at is not null
      and failure_message is not null
      and length(trim(failure_message)) > 0
    )
  )
);

create table public.commercial_metrics (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete restrict,
  metric_date date not null,
  revenue numeric(14, 2) not null check (revenue >= 0),
  target_revenue numeric(14, 2) check (target_revenue >= 0),
  revenue_last_year numeric(14, 2) check (revenue_last_year >= 0),
  average_ticket numeric(14, 2) check (average_ticket >= 0),
  transaction_count integer check (transaction_count >= 0),
  product_sales numeric(14, 2) check (product_sales >= 0),
  data_import_id uuid references public.data_imports(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint commercial_metrics_store_date_key unique (store_id, metric_date)
);

create table public.data_import_errors (
  id uuid primary key default gen_random_uuid(),
  import_id uuid not null references public.data_imports(id) on delete cascade,
  row_number integer not null check (row_number > 0),
  field_name text,
  raw_value text,
  error_code text not null check (length(trim(error_code)) > 0),
  error_message text not null check (length(trim(error_message)) > 0),
  created_at timestamptz not null default now()
);

create index commercial_metrics_metric_date_idx
on public.commercial_metrics (metric_date);

create index commercial_metrics_data_import_id_idx
on public.commercial_metrics (data_import_id)
where data_import_id is not null;

create index data_imports_created_at_idx
on public.data_imports (created_at desc);

create index data_import_errors_import_id_idx
on public.data_import_errors (import_id);

create trigger commercial_metrics_set_updated_at
before update on public.commercial_metrics
for each row execute function public.set_updated_at();

comment on table public.commercial_metrics is
  'Fatos comerciais diários em BRL, com uma linha por unidade e data comercial em America/Fortaleza.';
comment on column public.commercial_metrics.metric_date is
  'Data civil da operação comercial em America/Fortaleza; não representa um instante.';
comment on column public.commercial_metrics.target_revenue is
  'Meta monetária diária em BRL; null significa não informada e zero é um valor informado.';
comment on column public.commercial_metrics.revenue_last_year is
  'Valor comparável de LY fornecido pela origem; não é calculado pela aplicação.';
comment on column public.commercial_metrics.transaction_count is
  'Indicador exibido como TC na interface.';
comment on table public.data_imports is
  'Lotes confirmados de importação; preview não é persistido.';
comment on table public.data_import_errors is
  'Erros por linha preservados para lotes confirmados com rejeições.';

alter table public.commercial_metrics enable row level security;
alter table public.data_imports enable row level security;
alter table public.data_import_errors enable row level security;

revoke all on table public.commercial_metrics from anon, authenticated;
revoke all on table public.data_imports from anon, authenticated;
revoke all on table public.data_import_errors from anon, authenticated;

grant select, insert, update on table public.commercial_metrics to authenticated;
grant select, insert, update on table public.data_imports to authenticated;
grant select, insert on table public.data_import_errors to authenticated;

create policy "Authenticated user reads commercial metrics"
on public.commercial_metrics
for select
to authenticated
using ((select auth.uid()) is not null);

create policy "Authenticated user creates commercial metrics"
on public.commercial_metrics
for insert
to authenticated
with check ((select auth.uid()) is not null);

create policy "Authenticated user updates commercial metrics"
on public.commercial_metrics
for update
to authenticated
using ((select auth.uid()) is not null)
with check ((select auth.uid()) is not null);

create policy "Authenticated user reads data imports"
on public.data_imports
for select
to authenticated
using ((select auth.uid()) is not null);

create policy "Authenticated user creates data imports"
on public.data_imports
for insert
to authenticated
with check ((select auth.uid()) is not null);

create policy "Authenticated user updates data imports"
on public.data_imports
for update
to authenticated
using ((select auth.uid()) is not null)
with check ((select auth.uid()) is not null);

create policy "Authenticated user reads data import errors"
on public.data_import_errors
for select
to authenticated
using ((select auth.uid()) is not null);

create policy "Authenticated user creates data import errors"
on public.data_import_errors
for insert
to authenticated
with check ((select auth.uid()) is not null);

commit;
