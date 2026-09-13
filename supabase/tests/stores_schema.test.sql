begin;

do $$
declare
  policy_count integer;
begin
  if to_regclass('public.stores') is null then
    raise exception 'public.stores não existe';
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.stores'::regclass
      and contype = 'u'
      and pg_get_constraintdef(oid) ilike '%code%'
  ) then
    raise exception 'public.stores deve preservar unicidade de code';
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
