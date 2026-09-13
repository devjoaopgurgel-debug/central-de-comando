# Arquitetura

## Objetivo

Manter o caminho entre interface, regra de negócio e persistência explícito. O sistema continua simples: uma aplicação interna, sem cadastro público, multi-tenant, RBAC, perfis ou permissões por unidade.

## Fluxo das camadas

```text
app (rotas, layouts e Server Actions)
  ↓
modules/*/ui + components/ui (apresentação)
  ↓
modules/*/application (casos de uso e regras testáveis)
  ↓
modules/*/domain (tipos, labels e políticas)
  ↓
services/* (adaptadores server-only para Supabase)
  ↓
lib/supabase (client SSR, cookies e tipos do banco)
```

- `app/` compõe páginas e mantém cada arquivo `"use server"` exportando apenas funções assíncronas.
- `components/layout/` contém o shell responsivo das rotas protegidas.
- `components/ui/` contém componentes visuais sem acesso ao banco.
- `modules/auth/` concentra autenticação, proteção e encerramento de sessão.
- `modules/stores/` contém filtros, validações de fluxo, política de exclusão e UI de unidades.
- `services/auth/` e `services/stores/` são a fronteira server-only com o Supabase.
- `lib/supabase/` concentra criação do client, renovação de cookies e tipos.

## Autenticação e sessão

O formulário público recebe `Email` e `Senha`. A Server Action valida os campos e chama `signInWithPassword` com esses valores, sem nome de usuário fixo, valor padrão ou variável de mapeamento.

`services/auth/supabase-auth.service.ts` usa `signInWithPassword`, `signOut` e `getClaims` com a publishable key. Não há client administrativo ou `service_role`.

O fluxo de sessão possui duas proteções complementares:

1. `proxy.ts` chama `lib/supabase/proxy.ts` para renovar cookies de autenticação;
2. `app/(protected)/layout.tsx` valida claims no servidor antes de renderizar o shell.

Sessão anônima ou expirada redireciona para `/login?reason=session`. Configuração pública ausente redireciona para `/login?reason=configuration`. O logout encerra a sessão local, revalida o layout e retorna ao login.

## Server Actions

Estados iniciais, tipos e constantes de formulário ficam em módulos sem `"use server"`. Os arquivos de ações exportam somente funções `async`, conforme o contrato do Next.js 16.

As mutações de unidades executam esta sequência:

1. validação do `FormData` com Zod;
2. criação do gateway server-only com a sessão atual;
3. confirmação de claims autenticadas;
4. execução do caso de uso;
5. operação Supabase sujeita ao RLS;
6. revalidação e redirecionamento somente após persistência confirmada.

Não há atualização otimista. Erros esperados retornam estado de formulário; redirecionamentos de sucesso ocorrem depois que o banco responde.

## Unidades

`/unidades` consulta o cadastro mestre no servidor e aplica busca por nome, código ou cidade, além de filtros por cidade, status operacional e estado cadastral. O estado vazio não depende de seed e conduz à criação da primeira unidade.

`/unidades/nova` sugere o primeiro código disponível. `/unidades/[id]/editar` carrega os dados atuais e não expõe o identificador interno como campo editável. `/unidades/[id]` diferencia registro ausente de indisponibilidade e mantém os estados futuros sem inventar dados operacionais.

`modules/stores/domain/store-deletion-policy.ts` centraliza a elegibilidade da exclusão. Hoje ela permite a remoção permanente; futuras referências de módulos podem adicionar bloqueios nesse único ponto.

## Falhas esperadas

Serviços e casos de uso retornam uniões discriminadas para sessão ausente, código duplicado, registro não encontrado, bloqueio futuro e indisponibilidade. A UI não exibe payloads, SQL, credenciais, chaves ou stack traces. Exceções inesperadas continuam isoladas por `app/error.tsx`.

## Decisões deliberadas

- Supabase Auth sem sistema paralelo de senhas.
- Sem ORM: client tipado e contrato SQL existente são suficientes.
- Sem estado global: Server Components, Server Actions e query string cobrem o fluxo.
- Sem `service_role`: toda leitura e mutação obedece à sessão e ao RLS.
- Sem seed demonstrativo: os registros são reais e nascem pelo CRUD autenticado.
- Testes puros cobrem autenticação, sessão, validação, filtros e comandos; o teste SQL permanece separado e não depende de quantidade de registros.
