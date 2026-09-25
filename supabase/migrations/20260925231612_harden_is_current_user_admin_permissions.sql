revoke execute on function public.is_current_user_admin() from public;
revoke execute on function public.is_current_user_admin() from anon;
grant execute on function public.is_current_user_admin() to authenticated;
grant execute on function public.is_current_user_admin() to service_role;
