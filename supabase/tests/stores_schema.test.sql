begin;

do $$
declare
  seed_count integer;
  policy_count integer;
begin
  if to_regclass('public.stores') is null then
    raise exception 'public.stores não existe';
  end if;

  select count(*) into seed_count from public.stores;
  if seed_count <> 17 then
    raise exception 'seed esperado: 17 unidades; encontrado: %', seed_count;
  end if;

  if (select count(distinct code) from public.stores) <> 17 then
    raise exception 'os códigos do seed não são únicos';
  end if;

  if has_table_privilege('anon', 'public.stores', 'select') then
    raise exception 'anon não deve possuir SELECT em public.stores';
  end if;

  if not has_table_privilege('authenticated', 'public.stores', 'select') then
    raise exception 'authenticated deve possuir SELECT em public.stores';
  end if;

  if not (select relrowsecurity from pg_class where oid = 'public.stores'::regclass) then
    raise exception 'RLS não está habilitada em public.stores';
  end if;

  select count(*) into policy_count
  from pg_policies
  where schemaname = 'public'
    and tablename = 'stores'
    and 'authenticated' = any (roles);

  if policy_count <> 1 then
    raise exception 'esperada uma política authenticated; encontrado: %', policy_count;
  end if;
end
$$;

rollback;
