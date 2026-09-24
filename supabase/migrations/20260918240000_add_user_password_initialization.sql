begin;

alter table public.user_profiles
add column password_initialized_at timestamptz null;

-- Somente perfis de pessoas que já possuem hash de senha no Auth são
-- considerados ativos. Usuários antigos sem senha continuam aguardando
-- o link de primeiro acesso.
update public.user_profiles p
set password_initialized_at = p.created_at
where p.password_initialized_at is null
  and exists (
    select 1
    from auth.users u
    where u.id = p.user_id
      and u.encrypted_password is not null
      and u.encrypted_password <> ''
  );

commit;
