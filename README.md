# Central de Comando

Sistema interno de Rubens para consultar e acompanhar as 17 unidades da rede. A primeira funcionalidade real inclui autenticação, sessão segura, rotas protegidas, logout, cadastro mestre de unidades e página individual.

Não há cadastro público, recuperação de senha, RBAC, perfis, papéis ou gestão de usuários. O único acesso previsto é o de Rubens.

## Stack

- Next.js 16 com App Router, Server Components, Server Actions e `proxy.ts`;
- React 19 e TypeScript `strict`;
- Tailwind CSS 4;
- Supabase Auth, PostgreSQL e Row Level Security;
- `@supabase/ssr` para sessão em cookies;
- Zod, Vitest, ESLint e Prettier.

As versões reproduzíveis estão em `package.json` e `package-lock.json`.

## Configuração local

Requisitos: Node.js 20.9+, npm 10+ e um projeto Supabase.

```bash
npm ci
cp .env.example .env.local
```

No PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Preencha `.env.local`:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sua-chave-publica
SUPABASE_RUBENS_EMAIL=identificador-interno@seu-dominio.example
```

`SUPABASE_RUBENS_EMAIL` é lido somente no servidor. A interface recebe o nome `Rubens`, mapeia-o para esse e-mail interno no Server Action e envia a senha diretamente ao Supabase Auth. Não use `SUPABASE_SERVICE_ROLE_KEY`.

Sem essas três variáveis, `/login` continua renderizável para diagnóstico, mas o botão de entrada fica desabilitado e as rotas internas redirecionam para a mensagem de configuração.

## Preparar banco e autenticação

1. Vincule o Supabase CLI ao projeto e aplique `supabase/migrations/20260912190000_create_stores.sql` com `npx supabase db push`; para ambiente local, `npx supabase db reset` aplica migrations e `supabase/seed.sql`.
2. Para uma carga remota de desenvolvimento/homologação, execute `supabase/seed.sql` uma vez pelo SQL Editor ou com um cliente PostgreSQL autorizado. O script é idempotente por `code`.
3. Em **Authentication > Users**, crie manualmente uma única conta com o mesmo e-mail de `SUPABASE_RUBENS_EMAIL`.
4. Desabilite a criação pública de novos usuários nas configurações de Auth.
5. Use as credenciais de desenvolvimento: usuário `Rubens` e senha `123456`.

A senha acima é somente para desenvolvimento e foi definida no pedido funcional. Altere-a imediatamente antes de qualquer uso real. Ela não existe no código da interface, no seed nem no banco em texto puro; o Supabase Auth mantém o hash da credencial.

Depois:

```bash
npm run dev
```

Acesse `http://localhost:3000`. Visitantes são enviados para `/login`; após entrar, o destino inicial é `/unidades`.

## Rotas

| Rota             | Acesso    | Finalidade                                               |
| ---------------- | --------- | -------------------------------------------------------- |
| `/login`         | pública   | entrada exclusiva de Rubens                              |
| `/`              | protegido | visão geral mínima, sem indicadores inventados           |
| `/unidades`      | protegido | lista, busca, filtros por cidade/status e total          |
| `/unidades/[id]` | protegido | dados cadastrais e estados vazios dos módulos futuros    |
| `/design-system` | protegido | referência visual interna, fora da navegação operacional |

## Comandos

| Comando                 | Finalidade                           |
| ----------------------- | ------------------------------------ |
| `npm run dev`           | inicia o servidor de desenvolvimento |
| `npm run build`         | gera o build de produção             |
| `npm run lint`          | executa ESLint sem warnings          |
| `npm run typecheck`     | valida os tipos sem emitir arquivos  |
| `npm test`              | executa os testes de aplicação       |
| `npm run test:coverage` | gera cobertura em `coverage/`        |
| `npm run format:check`  | verifica a formatação                |
| `npm run check`         | lint, tipos, testes e formatação     |

O teste SQL `supabase/tests/stores_schema.test.sql` valida a migration, o seed e os privilégios depois que um banco local estiver disponível.

## Checklist manual

- [ ] abrir uma rota protegida sem sessão e confirmar o redirecionamento;
- [ ] entrar com usuário ou senha incorretos e receber erro genérico;
- [ ] entrar com `Rubens` e a senha de desenvolvimento;
- [ ] recarregar a página e confirmar persistência da sessão;
- [ ] confirmar exatamente 17 registros em `/unidades`;
- [ ] buscar por nome/código/cidade e filtrar por status/cidade;
- [ ] abrir uma unidade e conferir os dados cadastrais;
- [ ] abrir um UUID inexistente e conferir o estado 404;
- [ ] sair e confirmar que a rota protegida volta a exigir login;
- [ ] revisar lista e detalhe em viewport desktop e celular;
- [ ] confirmar ausência de erros no console do navegador.

## Estado de validação

Lint, tipos, testes e build podem ser executados sem segredos. Login real, seed/RLS e navegação autenticada exigem uma instância Supabase configurada; nunca coloque valores fictícios ou segredos no repositório.

Consulte [ARCHITECTURE.md](./ARCHITECTURE.md), [DATABASE.md](./DATABASE.md), [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) e [ROADMAP.md](./ROADMAP.md).
