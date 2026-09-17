# Central de Comando — Rede Rubens

Aplicação interna para acompanhar a rede Rubens em uma única interface operacional. A V1 reúne visão executiva, unidades, comercial, operação, evidências e fornecedores. Não há cadastro público, RBAC, portal externo ou integração financeira.

## Stack

- Next.js 16, React 19, TypeScript estrito e Tailwind CSS 4;
- Supabase Auth, PostgreSQL, Storage privado e RLS;
- Server Components, Server Actions e `@supabase/ssr`;
- Zod, Vitest, ESLint e Prettier.

## Módulos V1

- autenticação, logout e proteção de rotas;
- Dashboard executivo, importações comerciais, indicadores e ranking;
- unidades, logo, UF/cidade e detalhes operacionais;
- ações e tarefas, checklists e auditorias;
- visitas, agenda e manutenção;
- documentos/evidências com Storage privado e URLs temporárias;
- fornecedores, contatos e categorias;
- Cadastros Gerais e Tutorial.

## Execução local

Requer Node.js 20.9+ e npm.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

No PowerShell, substitua `cp` por `Copy-Item`. Acesse `http://localhost:3000`.

## Variáveis de ambiente

Copie `.env.example` para `.env.local` e informe somente:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sua-chave-publica
```

Nunca use nem exponha `SUPABASE_SERVICE_ROLE_KEY`. A aplicação usa a sessão autenticada e políticas RLS. `.env.local` permanece ignorado pelo Git.

## Banco e Storage

As migrations locais estão em `supabase/migrations/` e precisam ser aplicadas manualmente, uma única vez, em ordem numérica. Esta aplicação não executa migrations, SQL remoto ou alterações de Auth automaticamente.

Os buckets `store-logos` e `unit-documents` são privados. Logos e documentos usam caminhos UUID; documentos são abertos por signed URLs temporárias, que nunca são persistidas.

## Qualidade

```bash
npm test
npm run lint
npm run typecheck
npm run build
git diff --check
npm audit --omit=dev
```

## Pendência de negócio

O significado definitivo de **TC** nos dados comerciais ainda precisa de confirmação com Rubens. A V1 preserva o comportamento e o cabeçalho oficial existentes, sem reinterpretar essa métrica.

## Deploy

O deploy não faz parte da execução local. Antes de publicar, aplique as migrations manualmente no ambiente correto, configure as variáveis públicas no provedor e execute todos os checks acima.
