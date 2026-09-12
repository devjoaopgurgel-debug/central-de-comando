# Arquitetura

## Objetivo

Manter o caminho entre dado e decisão explícito, com infraestrutura proporcional ao produto. O sistema é de uso exclusivo de Rubens: não há multi-tenant, cadastro público, RBAC, perfis, papéis ou permissões por unidade.

## Fluxo das camadas

```text
app (rotas, layouts, Server Actions)
  ↓
modules/*/ui + components/ui (apresentação)
  ↓
services/* (adaptadores server-only e consultas Supabase)
  ↓
modules/*/application (casos de uso e filtros puros)
  ↓
modules/*/domain (tipos e vocabulário)
  ↓
lib/supabase (clients, cookies e tipos do banco)
```

- `app/` compõe telas e lida com as convenções do Next.js.
- `components/layout/` contém o shell responsivo das rotas protegidas.
- `components/ui/` contém peças visuais sem regra de negócio.
- `modules/auth/` concentra regras de login, proteção e encerramento de sessão.
- `modules/stores/` concentra tipos, labels, filtros e apresentação das unidades.
- `services/auth/` e `services/stores/` são a fronteira server-only com Supabase.
- `lib/supabase/` concentra criação dos clients, renovação de cookies e tipos.

As páginas nunca montam consultas Supabase diretamente. `listStores` e `getStoreById` centralizam as consultas, enquanto busca/filtros ficam em função pura e testável.

## Autenticação e sessão

O formulário público mostra apenas usuário e senha. O Server Action valida a entrada, aceita somente o nome `Rubens` e o mapeia para `SUPABASE_RUBENS_EMAIL`, variável sem prefixo público. A senha não possui valor padrão nem constante no frontend.

`services/auth/supabase-auth.service.ts` usa `signInWithPassword`, `signOut` e `getClaims` com a publishable key. Não há client administrativo nem `service_role`.

O fluxo de sessão possui duas proteções complementares:

1. `proxy.ts` chama `lib/supabase/proxy.ts` em cada navegação relevante para renovar os cookies de autenticação;
2. `app/(protected)/layout.tsx` valida claims no servidor antes de renderizar o shell.

Sessão anônima ou expirada redireciona para `/login?reason=session`. Configuração ausente redireciona para `/login?reason=configuration`. O logout encerra a sessão local, revalida o layout e volta ao login.

## Server e Client Components

Server Components são o padrão. Acesso ao banco, leitura de ambiente e verificação de sessão nunca atravessam para o bundle do navegador. Client Components existem apenas no formulário interativo, sidebar, topbar e demonstrações que precisam de estado/eventos.

`SUPABASE_RUBENS_EMAIL` é server-only. `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` são públicas por definição; a proteção real dos dados é feita por sessão e RLS.

## Unidades

`/unidades` busca o cadastro mestre no servidor, deriva as cidades existentes e aplica busca/filtros sem interpolar entrada em expressões PostgREST. O conjunto atual possui apenas 17 registros, então o filtro em memória mantém a implementação simples e segura.

`/unidades/[id]` valida UUID antes da consulta e diferencia registro ausente de indisponibilidade do serviço. Os blocos Comercial, Operação, Estoque, Auditoria, Manutenção, Visitas e Plano de ação são estados vazios explícitos; não geram dados fictícios.

## Falhas esperadas

Serviços retornam uniões discriminadas para cadastro vazio, registro ausente, erro de consulta e falha de conexão. A UI oferece mensagens curtas e recuperação segura, sem payloads, SQL, e-mail interno, chaves ou stack traces. Exceções imprevistas continuam isoladas por `app/error.tsx`.

## Decisões deliberadas

- Supabase Auth para uma única conta interna, sem sistema paralelo de senhas.
- Sem ORM: SQL versionado e client tipado são suficientes.
- Sem estado global: Server Components e query string cobrem o fluxo atual.
- Sem dashboard ou menus futuros vazios: a navegação expõe apenas Visão Geral e Unidades.
- Sem `service_role`: a própria sessão autenticada obedece à RLS.
- Testes puros para regras de autenticação, proteção, logout, busca, filtros e detalhe; teste SQL separado para schema/RLS/seed.
