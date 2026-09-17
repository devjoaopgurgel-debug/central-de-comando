begin;

do $$
declare
  available_code text;
  import_id uuid := gen_random_uuid();
  store_id uuid := gen_random_uuid();
begin
  if to_regclass('public.commercial_metrics') is null
    or to_regclass('public.data_imports') is null
    or to_regclass('public.data_import_errors') is null then
    raise exception 'estrutura comercial incompleta';
  end if;

  if has_table_privilege('anon', 'public.commercial_metrics', 'select') then
    raise exception 'anon não deve possuir SELECT em commercial_metrics';
  end if;

  if not has_table_privilege('authenticated', 'public.commercial_metrics', 'select')
    or not has_table_privilege('authenticated', 'public.commercial_metrics', 'insert')
    or not has_table_privilege('authenticated', 'public.commercial_metrics', 'update') then
    raise exception 'authenticated deve possuir SELECT, INSERT e UPDATE em commercial_metrics';
  end if;

  if has_table_privilege('authenticated', 'public.commercial_metrics', 'delete') then
    raise exception 'authenticated não deve possuir DELETE em commercial_metrics';
  end if;

  if not (
    select relrowsecurity
    from pg_class
    where oid = 'public.commercial_metrics'::regclass
  ) then
    raise exception 'RLS não está habilitada em commercial_metrics';
  end if;

  select format('UND-%s', lpad(candidate::text, 2, '0'))
  into available_code
  from generate_series(0, 99) as candidate
  where not exists (
    select 1
    from public.stores
    where code = format('UND-%s', lpad(candidate::text, 2, '0'))
  )
  limit 1;

  if available_code is null then
    raise exception 'o teste precisa de um código UND-00..UND-99 disponível';
  end if;

  insert into public.stores (
    id,
    code,
    name,
    city,
    state,
    address,
    manager_name,
    unit_type,
    ownership_type,
    opening_date,
    employees_count
  ) values (
    store_id,
    available_code,
    'Unidade de teste transacional',
    'Fortaleza',
    'CE',
    'Endereço de teste',
    'Responsável de teste',
    'STREET',
    'OWNED',
    date '2026-01-01',
    0
  );

  insert into public.data_imports (
    id,
    import_type,
    original_file_name,
    total_rows
  ) values (
    import_id,
    'COMMERCIAL_METRICS',
    'teste.csv',
    1
  );

  insert into public.commercial_metrics (
    store_id,
    metric_date,
    revenue,
    target_revenue,
    data_import_id
  ) values (
    store_id,
    date '2026-09-12',
    0,
    null,
    import_id
  );

  begin
    insert into public.commercial_metrics (
      store_id,
      metric_date,
      revenue
    ) values (
      store_id,
      date '2026-09-12',
      1
    );
    raise exception 'duplicidade de store_id + metric_date foi aceita';
  exception
    when unique_violation then null;
  end;

  begin
    insert into public.commercial_metrics (
      store_id,
      metric_date,
      revenue
    ) values (
      store_id,
      date '2026-09-13',
      -0.01
    );
    raise exception 'revenue negativo foi aceito';
  exception
    when check_violation then null;
  end;

  begin
    delete from public.stores where id = store_id;
    raise exception 'unidade com histórico comercial foi excluída';
  exception
    when foreign_key_violation then null;
  end;
end
$$;

rollback;
