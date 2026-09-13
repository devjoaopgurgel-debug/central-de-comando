# Banco de dados

## Fonte da verdade

PostgreSQL gerenciado pelo Supabase é a fonte da verdade. O SDK oficial é a fronteira de acesso da aplicação. O schema, constraints, trigger, grants e políticas RLS já existem no ambiente e não foram modificados nesta etapa.

## Tabela `public.stores`

O cadastro mestre usado pela aplicação possui este contrato:

| Campo             | Tipo                   | Regra principal                      |
| ----------------- | ---------------------- | ------------------------------------ |
| `id`              | `uuid`                 | PK gerada pelo banco                 |
| `code`            | `text`                 | único, formato `UND-00`              |
| `name`            | `text`                 | obrigatório                          |
| `city`            | `text`                 | obrigatório                          |
| `state`           | `varchar(2)`           | UF em maiúsculas                     |
| `address`         | `text`                 | obrigatório                          |
| `manager_name`    | `text`                 | obrigatório                          |
| `unit_type`       | `store_unit_type`      | `STREET`, `MALL` ou `EXPRESS`        |
| `ownership_type`  | `store_ownership_type` | `OWNED` ou `FRANCHISED`              |
| `opening_date`    | `date`                 | obrigatório                          |
| `employees_count` | `smallint`             | inteiro, zero ou maior               |
| `status`          | `store_status`         | status informado, nunca calculado    |
| `is_active`       | `boolean`              | estado cadastral                     |
| `created_at`      | `timestamptz`          | preenchido pelo banco                |
| `updated_at`      | `timestamptz`          | atualizado por trigger em alterações |

Os status permitidos são `ACTIVE`, `ATTENTION`, `CRITICAL` e `INACTIVE`. Eles representam informação cadastrada e não são calculados automaticamente.

## Persistência pelo sistema

- criação usa `INSERT` com os campos existentes e recebe o registro persistido;
- edição usa `UPDATE` pelo UUID e não envia `id`, `created_at` ou `updated_at`;
- o trigger existente atualiza `updated_at`;
- exclusão confirmada usa `DELETE` pelo UUID;
- duplicidade de `code` é identificada pela constraint e convertida em mensagem amigável;
- todas as mutações confirmam sessão no servidor e continuam sujeitas ao RLS.

## Seed

`supabase/seed.sql` é intencionalmente vazio. A aplicação funciona com zero registros e oferece `Nova unidade` no estado vazio. Não há quantidade esperada, identificadores fixos, nomes de pessoas, endereços ou unidades fictícias no seed.

## RLS e privilégios

O contrato existente:

- mantém RLS habilitada em `public.stores`;
- não concede leitura ao papel `anon`;
- concede `SELECT`, `INSERT`, `UPDATE` e `DELETE` a `authenticated`;
- exige usuário autenticado na policy de gerenciamento.

A aplicação usa somente a publishable key e a sessão do usuário. Não usa `service_role` nem contorna políticas.

## Tipos TypeScript

`lib/supabase/database.types.ts` descreve o contrato consumido pelo código. Qualquer futura mudança real de schema deve ser planejada em migration separada e aplicada conscientemente pelo responsável pelo ambiente; este fluxo de CRUD não exigiu alteração de banco.

## Verificação SQL opcional

Em um banco local descartável e já preparado, o teste transacional pode ser executado manualmente:

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/stores_schema.test.sql
```

Ele verifica a existência da tabela, a unicidade de `code`, os privilégios e o RLS sem criar, editar ou excluir registros e sem depender de quantidade fixa.

## Próximas entidades

Comercial, operação, estoque, auditoria, manutenção, visitas e planos de ação permanecem áreas futuras. Nenhuma tabela ou dado dessas áreas foi criado nesta etapa.
