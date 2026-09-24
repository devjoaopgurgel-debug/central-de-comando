begin;

create table public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text null check (char_length(btrim(display_name)) between 1 and 120),
  role text not null default 'USER' check (role in ('ADMIN', 'USER')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index user_profiles_role_idx on public.user_profiles (role);

create or replace function public.is_current_user_admin()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select exists (
    select 1
    from public.user_profiles profile
    where profile.user_id = (select auth.uid())
      and profile.role = 'ADMIN'
  );
$$;

revoke all on function public.is_current_user_admin() from public;
grant execute on function public.is_current_user_admin() to authenticated;

create or replace function public.set_user_profiles_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function public.set_user_profiles_updated_at() from public;

create trigger set_user_profiles_updated_at
before update on public.user_profiles
for each row
execute function public.set_user_profiles_updated_at();

alter table public.user_profiles enable row level security;

revoke all on table public.user_profiles from anon, authenticated;
grant select on table public.user_profiles to authenticated;

create policy "users can read their own profile"
on public.user_profiles
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "admins can read user profiles"
on public.user_profiles
for select
to authenticated
using ((select public.is_current_user_admin()));

commit;
