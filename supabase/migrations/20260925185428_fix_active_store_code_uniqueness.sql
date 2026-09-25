begin;

-- O código identifica uma unidade em uso. Registros removidos por soft delete
-- permanecem preservados no Histórico sem reservar o código para sempre.
alter table public.stores
  drop constraint if exists stores_code_key;

drop index if exists public.stores_active_records_idx;

create unique index if not exists stores_active_code_unique_idx
  on public.stores (code)
  where deleted_at is null;

commit;
