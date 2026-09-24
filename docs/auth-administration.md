# Autenticação e administração de usuários

## Configuração de redirects no Supabase Auth

Cadastre estas URLs em **Authentication → URL Configuration → Redirect URLs** antes de testar os e-mails de recuperação e convite:

- `http://localhost:3000/redefinir-senha`
- `https://nexorubens.vercel.app/redefinir-senha`
- `http://localhost:3000/definir-senha`
- `https://nexorubens.vercel.app/definir-senha`

Defina também a Site URL de produção como `https://nexorubens.vercel.app`. O ambiente local usa `NEXT_PUBLIC_APP_URL=http://localhost:3000`; em produção, configure `NEXT_PUBLIC_APP_URL=https://nexorubens.vercel.app` somente no servidor de deploy.

O fluxo de recuperação usa `/redefinir-senha`. O primeiro acesso criado por um ADMIN usa `/definir-senha`: o servidor gera o link, não envia e-mail e o ADMIN o compartilha manualmente. A chave `SUPABASE_SECRET_KEY` é usada exclusivamente no servidor e não deve receber prefixo `NEXT_PUBLIC_`.

## Bootstrap único do primeiro administrador

Depois de aplicar manualmente a migration `20260918230000_create_user_profiles.sql`, associe o usuário técnico já existente a um perfil ADMIN uma única vez, em um canal administrativo seguro. Não coloque e-mail ou UUID real no código nem nesta migration.

1. No Dashboard do Supabase, localize o `id` do usuário técnico em Authentication → Users.
2. Em uma sessão SQL administrativa autorizada, execute uma única vez, substituindo somente o placeholder:

```sql
insert into public.user_profiles (user_id, role)
values ('<UUID_DO_USUARIO_TECNICO>', 'ADMIN')
on conflict (user_id) do update set role = excluded.role;
```

3. Para cada usuário comum já existente, crie o perfil com `role = 'USER'` pelo mesmo procedimento. Depois que o ADMIN estiver ativo, a tela `/perfil/usuarios` adiciona novos usuários sem enviar e-mail e exibe um link seguro de primeiro acesso para compartilhamento manual.

O navegador não recebe permissão de INSERT, UPDATE ou DELETE em `public.user_profiles`; somente a leitura do próprio perfil é permitida. A listagem administrativa é liberada por RLS apenas quando `auth.uid()` possui `role = 'ADMIN'`. A criação de contas é feita pelo servidor com a Secret Key, após verificar a sessão e o perfil ADMIN.
