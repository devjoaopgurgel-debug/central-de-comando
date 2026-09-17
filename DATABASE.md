# Banco de dados

## Fonte da verdade

PostgreSQL gerenciado pelo Supabase é a fonte da verdade. O SDK oficial é a fronteira de acesso da aplicação. O ambiente remoto não foi modificado nesta etapa: a nova estrutura comercial existe somente como migration local aguardando aplicação manual.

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

`lib/supabase/database.types.ts` descreve o contrato consumido pelo código. Ele foi atualizado para o schema que resultará da migration comercial. Até a aplicação manual, esses tipos são um contrato preparado e as novas tabelas ainda não existem no ambiente Supabase.

## Estado do schema

No ambiente inspecionado, `public.stores` continua sendo a única entidade funcional do produto. A migration local `20260912233603_create_commercial_data.sql` prepara `commercial_metrics`, `data_imports` e `data_import_errors`, mas não foi executada. Checklists, auditorias, planos, tarefas e demais módulos continuam apenas conceituais em [DOMAIN_MODEL.md](./DOMAIN_MODEL.md).

## Contrato comercial preparado

Uma linha em `commercial_metrics` representa **uma unidade em uma data comercial**. A chave canônica é `(store_id, metric_date)`.

| Campo               | Tipo SQL        | Nulabilidade | Significado                                |
| ------------------- | --------------- | ------------ | ------------------------------------------ |
| `id`                | `uuid`          | obrigatório  | identificador técnico                      |
| `store_id`          | `uuid`          | obrigatório  | unidade, com `ON DELETE RESTRICT`          |
| `metric_date`       | `date`          | obrigatório  | data civil em `America/Fortaleza`          |
| `revenue`           | `numeric(14,2)` | obrigatório  | faturamento realizado em BRL               |
| `target_revenue`    | `numeric(14,2)` | opcional     | meta monetária em BRL                      |
| `revenue_last_year` | `numeric(14,2)` | opcional     | LY já fornecido pela origem                |
| `average_ticket`    | `numeric(14,2)` | opcional     | ticket médio diário informado              |
| `transaction_count` | `integer`       | opcional     | indicador exibido como TC                  |
| `product_sales`     | `numeric(14,2)` | opcional     | venda de produtos em BRL                   |
| `data_import_id`    | `uuid`          | opcional     | último lote confirmado que forneceu o fato |
| `created_at`        | `timestamptz`   | obrigatório  | criação técnica                            |
| `updated_at`        | `timestamptz`   | obrigatório  | atualização pela função existente          |

`numeric(14,2)` aceita até 12 dígitos inteiros e dois decimais, margem suficiente para um fato diário por unidade sem recorrer a ponto flutuante. Todos os indicadores rejeitam valores negativos. `NULL` significa ausente; zero continua sendo um valor informado válido. Ajustes e estornos negativos exigirão uma decisão de negócio e nova migration, se forem confirmados no futuro.

Não há coluna de moeda porque todo o domínio comercial inicial opera em BRL. `metric_date` é `date`, não timestamp: os limites de período consideram `America/Fortaleza`; somente eventos técnicos usam `timestamptz`.

### Índices

- a constraint unique cria o índice B-tree `(store_id, metric_date)`, suficiente também para consultas que começam por `store_id`;
- `commercial_metrics_metric_date_idx` atende consultas da rede por intervalo de data;
- um índice isolado de `store_id` seria redundante e não foi criado;
- as FKs consultadas por lote possuem índices próprios, assim como a ordenação do histórico de importações.

### Agregações futuras

Não existem tabelas semanais ou mensais. Os fatos diários alimentam agregações SQL:

- faturamento, meta, LY, produtos e TC: `SUM` com tratamento explícito de ausência;
- ticket consolidado: preferencialmente `SUM(revenue) / SUM(transaction_count)` quando TC total for maior que zero, nunca `AVG(average_ticket)` por padrão;
- atingimento: indisponível quando meta é `NULL`; meta zero exige apresentação explícita e não divisão;
- variação contra LY: indisponível quando LY é `NULL`; LY zero não pode gerar divisão automática.

## Importações preparadas

`data_imports` nasce somente depois da confirmação de Rubens. Preview e seleção de arquivo não persistem dados.

O ciclo inicial é:

```text
                 ┌→ COMPLETED
PROCESSING ──────┼→ COMPLETED_WITH_ERRORS
                 └→ FAILED
```

`PENDING` foi adiado porque não há fila; `PREVIEW` foi omitido porque preview é estado temporário da aplicação. Um futuro processamento assíncrono poderá adicionar `PENDING` por migration aditiva.

`COMPLETED_WITH_ERRORS` significa que Rubens confirmou explicitamente a persistência das linhas válidas e as demais foram registradas em `data_import_errors`. As contagens precisam fechar com `total_rows`. `FAILED` representa uma tentativa confirmada sem conclusão normal.

`failure_message` é obrigatório apenas para `FAILED` e deve conter uma explicação segura para operação, nunca stack trace, SQL ou credenciais.

`data_import_errors` foi incluída agora porque `rejected_rows` precisa ser explicável por linha e campo. `field_name` e `raw_value` são nullable para erros gerais ou valores ausentes. O binário original não é armazenado e nenhum bucket foi criado.

O upsert de métricas usa a constraint `(store_id, metric_date)` e envia um array por requisição, nunca uma operação por célula. A futura orquestração de lote, métricas, erros e contadores deverá ser transacional; se o SDK não garantir uma única transação entre essas escritas, o prompt de importação deverá preparar uma função SQL/RPC sob RLS.

## Princípios para a evolução

As próximas migrations devem ser pequenas, revisáveis e vinculadas a uma fase do roadmap. O contrato proposto adota:

- nomes em inglês no banco e termos em português na interface;
- UUIDs, `created_at` e `updated_at` nas entidades persistidas;
- relações explícitas com `store_id`, sem associações polimórficas frágeis;
- `RESTRICT` para impedir a remoção acidental de uma unidade que já possua histórico;
- arquivamento para cadastros e templates reutilizáveis;
- histórico próprio para transições relevantes de workflow;
- estados como `OVERDUE`, semáforo, score e prioridade operacional calculados, sem duplicação desnecessária;
- anexos com metadados relacionais e binários em storage privado quando o módulo for implementado;
- RLS e privilégios definidos por módulo, sem uso de `service_role` na aplicação.

Cada mudança futura deverá seguir esta sequência: fechar o contrato do domínio, escrever e revisar a migration sem aplicá-la, obter aprovação do responsável pelo ambiente, aplicar fora deste fluxo e somente então atualizar os tipos gerados e o código consumidor.

## RLS comercial

A migration:

- habilita RLS nas três tabelas;
- revoga todos os privilégios de `anon` e `authenticated` antes de conceder o mínimo;
- permite a `authenticated` ler, inserir e atualizar métricas/lotes;
- permite a `authenticated` ler e inserir erros;
- não concede `DELETE` nas estruturas históricas;
- não cria `owner_id`, `user_id` ou acesso por `service_role`.

Cada operação continua exigindo sessão válida e passando pelas policies. O serviço comercial também verifica claims antes de consultar ou gravar.

## Verificação SQL opcional

Em um banco local descartável e já preparado, o teste transacional pode ser executado manualmente:

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/stores_schema.test.sql
```

Ele verifica a existência da tabela, a unicidade de `code`, os privilégios e o RLS sem criar, editar ou excluir registros e sem depender de quantidade fixa.

Depois de aplicar a migration comercial nesse banco local descartável, execute:

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/commercial_schema.test.sql
```

O teste roda dentro de uma transação revertida e valida unicidade, valores negativos, FK restritiva, grants e RLS.

## Aplicação manual da migration comercial

1. confirme que `20260912190000_create_stores.sql` já está aplicada;
2. abra o SQL Editor do projeto Supabase correto;
3. copie integralmente `supabase/migrations/20260912233603_create_commercial_data.sql`;
4. execute o arquivo uma única vez;
5. valide, sem escrever dados, com:

```sql
select table_name
from information_schema.tables
where table_schema = 'public'
  and table_name in ('commercial_metrics', 'data_imports', 'data_import_errors')
order by table_name;

select table_name, column_name, data_type, is_nullable, numeric_precision, numeric_scale
from information_schema.columns
where table_schema = 'public'
  and table_name in ('commercial_metrics', 'data_imports', 'data_import_errors')
order by table_name, ordinal_position;

select conrelid::regclass as table_name, conname, pg_get_constraintdef(oid)
from pg_constraint
where conrelid in (
  'public.commercial_metrics'::regclass,
  'public.data_imports'::regclass,
  'public.data_import_errors'::regclass
)
order by table_name::text, conname;

select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in ('commercial_metrics', 'data_imports', 'data_import_errors')
order by tablename;

select tablename, policyname, cmd, roles
from pg_policies
where schemaname = 'public'
  and tablename in ('commercial_metrics', 'data_imports', 'data_import_errors')
order by tablename, policyname;
```

O resultado esperado contém três tabelas, unique `(store_id, metric_date)`, FKs restritivas para unidade/lote, checks não negativos, RLS ativa e policies apenas para `authenticated`.

A migration é **one-shot**, não reaplicável: uma segunda execução falhará ao encontrar tipos e tabelas existentes. Como o arquivo possui uma transação explícita, uma falha durante a primeira execução deve reverter o lote. Depois de aplicada com sucesso, o rollback conceitual exige confirmar ausência ou backup dos dados e remover, em ordem reversa, `data_import_errors`, `commercial_metrics`, `data_imports` e seus enums. Não há migration automática de rollback porque essa operação seria destrutiva.

## Próximas entidades

O modelo completo, incluindo o contrato comercial agora fechado e as entidades ainda conceituais, está em [DOMAIN_MODEL.md](./DOMAIN_MODEL.md). A ordem segura de implementação está em [ROADMAP.md](./ROADMAP.md).
