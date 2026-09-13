# Central de Comando

Sistema interno para autenticação e gestão completa do cadastro de unidades. A aplicação usa a estrutura já existente no Supabase e oferece lista, busca, filtros, detalhe, criação, edição e exclusão com confirmação.

Não há cadastro público, recuperação de senha, login social, RBAC, perfis, papéis nem gestão de usuários nesta etapa.

## Stack

- Next.js 16 com App Router, Server Components, Server Actions e `proxy.ts`;
- React 19 e TypeScript em modo `strict`;
- Tailwind CSS 4;
- Supabase Auth, PostgreSQL e Row Level Security;
- `@supabase/ssr` para sessão em cookies;
- Zod, Vitest, ESLint e Prettier.

## Configuração local

Requisitos: Node.js 20.9+ e npm 10+.

```bash
npm ci
cp .env.example .env.local
```

No PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Preencha somente as variáveis públicas do projeto Supabase já configurado:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sua-chave-publica
```

Não use `SUPABASE_SERVICE_ROLE_KEY`. A aplicação autentica com e-mail e senha diretamente no Supabase Auth e todas as operações de unidades usam a sessão autenticada e o RLS existente.

```bash
npm run dev
```

Acesse `http://localhost:3000`. Visitantes são enviados a `/login`; depois da autenticação, o destino inicial é `/unidades`.

## Banco existente

A tabela `public.stores`, enums, constraint de código único, trigger de `updated_at`, grants e policy RLS já compõem o ambiente esperado. Esta etapa não cria nem aplica migration e não altera Auth, usuários, credenciais, políticas ou dados diretamente.

O arquivo `supabase/seed.sql` é intencionalmente vazio. Unidades reais são incluídas apenas pela interface autenticada. Consulte [DATABASE.md](./DATABASE.md) para o contrato atual.

## Rotas

| Rota                    | Acesso    | Finalidade                                               |
| ----------------------- | --------- | -------------------------------------------------------- |
| `/login`                | pública   | autenticação direta por e-mail e senha                   |
| `/`                     | protegido | visão geral mínima                                       |
| `/unidades`             | protegido | lista, busca, filtros e ações cadastrais                 |
| `/unidades/nova`        | protegido | criação de unidade                                       |
| `/unidades/[id]`        | protegido | detalhe cadastral e áreas futuras sem dados              |
| `/unidades/[id]/editar` | protegido | edição dos campos permitidos, sem alteração do `id`      |
| `/design-system`        | protegido | referência visual interna, fora da navegação operacional |

## Regras principais

- código no formato `UND-00`, único no banco;
- textos obrigatórios validados no servidor;
- UF normalizada em maiúsculas e limitada a duas letras;
- quantidade de funcionários inteira e não negativa;
- tipos e status traduzidos para português na interface;
- sugestão automática do primeiro código disponível;
- exclusão permanente somente após confirmação explícita;
- página funcional com zero unidades e chamada para `Nova unidade`;
- filtro independente para cadastros ativos, inativos ou ambos.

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

## Checklist manual

- [ ] abrir rota protegida sem sessão e confirmar o redirecionamento;
- [ ] validar e-mail inválido e senha vazia no login;
- [ ] receber `Email ou senha incorretos.` para credenciais inválidas;
- [ ] entrar com uma conta Auth existente e recarregar a sessão;
- [ ] sair e confirmar que as rotas protegidas voltam a exigir login;
- [ ] validar a lista sem registros e o botão `Nova unidade`;
- [ ] criar uma unidade e conferir a mensagem de sucesso;
- [ ] tentar repetir o código e conferir o erro amigável;
- [ ] buscar por nome, código ou cidade e combinar os filtros;
- [ ] filtrar cadastros ativos, inativos e todos;
- [ ] editar uma unidade sem alterar seu identificador interno;
- [ ] abrir um UUID inexistente e conferir o estado 404;
- [ ] cancelar a exclusão sem remover o registro;
- [ ] confirmar a exclusão permanente e a mensagem de conclusão;
- [ ] revisar login, lista, formulários, detalhe e diálogo em desktop e celular;
- [ ] confirmar ausência de erros no console do navegador.

Consulte [ARCHITECTURE.md](./ARCHITECTURE.md), [DATABASE.md](./DATABASE.md), [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) e [ROADMAP.md](./ROADMAP.md).
