# Banco de dados

## Fonte da verdade

PostgreSQL gerenciado pelo Supabase é a fonte da verdade. O SDK oficial é a fronteira de acesso da aplicação e o SQL versionado define schema, constraints, trigger, grants e políticas RLS. Não há ORM.

## Tabela `public.stores`

A migration `supabase/migrations/20260912190000_create_stores.sql` cria o cadastro mestre:

| Campo             | Tipo                   | Regra principal                      |
| ----------------- | ---------------------- | ------------------------------------ |
| `id`              | `uuid`                 | PK, `gen_random_uuid()`              |
| `code`            | `text`                 | único, formato `UND-00`              |
| `name`            | `text`                 | obrigatório                          |
| `city`            | `text`                 | obrigatório                          |
| `state`           | `varchar(2)`           | UF em maiúsculas                     |
| `address`         | `text`                 | obrigatório                          |
| `manager_name`    | `text`                 | obrigatório                          |
| `unit_type`       | `store_unit_type`      | `STREET`, `MALL` ou `EXPRESS`        |
| `ownership_type`  | `store_ownership_type` | `OWNED` ou `FRANCHISED`              |
| `opening_date`    | `date`                 | obrigatório                          |
| `employees_count` | `smallint`             | zero ou maior                        |
| `status`          | `store_status`         | status informado, nunca calculado    |
| `is_active`       | `boolean`              | estado cadastral                     |
| `created_at`      | `timestamptz`          | preenchido pelo banco                |
| `updated_at`      | `timestamptz`          | atualizado por trigger em alterações |

Os status permitidos são `ACTIVE`, `ATTENTION`, `CRITICAL` e `INACTIVE`. Eles representam uma informação registrada; nenhuma regra os calcula automaticamente.

## Migration e seed

Com um projeto local do Supabase:

```bash
npx supabase start
npx supabase db reset
```

`db reset` aplica a migration e depois `supabase/seed.sql`. O seed contém exatamente 17 unidades fictícias, IDs/códigos/datas fixos e `ON CONFLICT (code) DO UPDATE`. Portanto, repeti-lo atualiza o conjunto previsto sem duplicar códigos. Ele não apaga registros adicionais e não deve ser confundido com dados de produção.

Para aplicar apenas a migration em projeto vinculado:

```bash
npx supabase link --project-ref SEU_PROJECT_REF
npx supabase db push
```

Em desenvolvimento/homologação remota, execute `supabase/seed.sql` conscientemente pelo SQL Editor ou por uma conexão PostgreSQL autorizada. Não faça carga fictícia em produção.

## RLS e privilégios

A migration:

- habilita RLS em `public.stores`;
- revoga todos os privilégios de `anon` e `authenticated`;
- devolve somente `SELECT`, `INSERT`, `UPDATE` e `DELETE` a `authenticated`;
- cria uma única policy `FOR ALL` que exige `auth.uid()` não nulo.

Isso é intencionalmente simples porque só existe uma conta Auth e a criação pública de usuários deve permanecer desabilitada. O papel anônimo não consegue consultar a tabela.

## Conta de Rubens

A conta não é criada por migration nem seed, evitando chave administrativa e senha em SQL. Crie-a manualmente em Supabase Auth com o e-mail interno definido em `SUPABASE_RUBENS_EMAIL`. Para desenvolvimento, use a senha solicitada no README e altere-a antes de uso real. O Supabase Auth armazena hash, não senha em texto puro.

## Tipos TypeScript

`lib/supabase/database.types.ts` está sincronizado com a primeira migration. Depois de aplicá-la ao projeto remoto, substitua-o pela saída oficial e revise o diff:

```bash
npx supabase gen types typescript --project-id SEU_PROJECT_ID > lib/supabase/database.types.ts
```

## Verificação

Depois de `db reset`, execute o teste transacional:

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/stores_schema.test.sql
```

Ele confirma existência da tabela, 17 códigos únicos, RLS ativa, ausência de `SELECT` para `anon`, acesso de `authenticated` e policy esperada. Também repita o seed e confirme que `select count(*) from public.stores` continua retornando 17 em um banco dedicado à demonstração.

## Próximas entidades

Comercial, operação, estoque, auditoria, manutenção, visitas e planos de ação são somente áreas futuras da UI. Nenhuma tabela ou dado dessas áreas foi criado nesta entrega.
