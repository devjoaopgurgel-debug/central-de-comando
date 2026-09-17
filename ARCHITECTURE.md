# Arquitetura técnica

## Escopo atual confirmado

A Central de Comando é um monólito modular em Next.js. O runtime implementado possui:

- autenticação por e-mail e senha com Supabase Auth;
- renovação e validação server-side da sessão;
- shell protegido e design system próprio;
- CRUD completo da entidade `stores`;
- estado vazio sem dependência de seed;
- testes de domínio/aplicação e build de produção.

Não existem ainda métricas comerciais, importações, dashboard real, checklists, auditorias, planos, tarefas, visitas, manutenção, agenda, documentos, relatórios ou IA. A documentação desses domínios é proposta, não implementação.

O produto continua single-user: Rubens é o único usuário autenticado. Nomes de gerente, responsável, prestador ou colaborador são dados do negócio e não dão origem a perfis ou permissões.

## Estilo arquitetural

O sistema permanece um monólito modular. Cada domínio deve concentrar seu vocabulário, regras e apresentação sem criar serviços distribuídos ou abstrações genéricas antecipadas.

```text
app/ rotas, layouts e Server Actions
  ├── components/ composição visual compartilhada
  ├── modules/<domínio>/ui
  ├── modules/<domínio>/application
  │      ├── usa regras de modules/<domínio>/domain
  │      └── recebe gateways/ports
  └── services/<domínio> implementa gateways server-only
           └── lib/supabase fornece client SSR e tipos
```

O fluxo de dependências aponta para o domínio: serviços conhecem contratos do módulo, mas regras de negócio não importam Supabase ou Next.js. As rotas compõem os casos de uso e adaptadores.

## Responsabilidade das pastas

| Área                     | Responsabilidade                                           | Não deve conter                                                            |
| ------------------------ | ---------------------------------------------------------- | -------------------------------------------------------------------------- |
| `app/`                   | rotas, metadata, carregamento, composição e Server Actions | SQL, regra de domínio extensa, estado inicial exportado por `"use server"` |
| `components/ui/`         | controles visuais reutilizáveis                            | regra de negócio e acesso ao Supabase                                      |
| `components/layout/`     | shell, sidebar e topbar                                    | catálogo de módulos ainda inexistentes                                     |
| `modules/*/domain/`      | tipos, invariantes, políticas e vocabulário                | Next.js, React ou client Supabase                                          |
| `modules/*/application/` | casos de uso, transições, cálculos e ports                 | detalhes de cookies, UI e queries concretas                                |
| `modules/*/ui/`          | componentes do domínio                                     | acesso direto ao banco                                                     |
| `services/*/`            | queries e gateways server-only                             | regra visual ou decisão de produto espalhada                               |
| `schemas/`               | validação de fronteira com Zod                             | persistência                                                               |
| `lib/supabase/`          | clients, cookies e tipos gerados                           | casos de uso específicos                                                   |
| `supabase/migrations/`   | DDL versionado preparado para aplicação manual             | execução remota ou dados fictícios                                         |

## Autenticação e sessão

O formulário público recebe `Email` e `Senha`. A Server Action valida os campos e chama `signInWithPassword`, sem signup, login social, mapeamento de nome ou `service_role`.

A sessão possui duas proteções:

1. `proxy.ts` renova cookies por meio de `lib/supabase/proxy.ts`;
2. `app/(protected)/layout.tsx` valida claims antes de renderizar a aplicação.

Cada mutação volta a validar a sessão no servidor e permanece sujeita ao RLS. O fato de existir um único usuário não autoriza remover RLS nem confiar apenas no layout.

## Server Actions

Arquivos com `"use server"` exportam somente funções assíncronas. Tipos, constantes e estados iniciais ficam em módulos sem a diretiva.

O padrão de mutação é:

1. ler e validar entrada;
2. obter gateway server-only;
3. validar sessão e identificadores;
4. executar caso de uso;
5. persistir pela sessão normal, sob RLS;
6. mapear falhas esperadas sem vazar detalhes internos;
7. revalidar e redirecionar após confirmação do banco.

Não usar optimistic UI para operações cuja persistência possa falhar.

## Módulos atuais

### `auth`

Concentra contrato do gateway, autenticação com e-mail, decisão de rota protegida e logout. O adaptador Supabase está em `services/auth`.

### `stores`

Concentra tipos, labels, busca/filtros, sugestão de código, casos de uso de mutação, política de exclusão e componentes de lista/formulário. O adaptador Supabase está em `services/stores`.

`stores.status` é informação operacional manual. `stores.is_active` é estado cadastral. A futura saúde calculada da unidade deve ser uma projeção separada.

### `commercial`

O contrato local contém tipos de domínio, validação e um serviço server-only para listar, consultar e fazer upsert em lote de métricas. Não há rota, Server Action, upload ou item de navegação. A integração permanece inativa até a aplicação manual da migration comercial.

O serviço valida entrada e sessão, retorna resultados limitados ao domínio e envia o array de métricas em uma única operação Supabase com conflito em `(store_id, metric_date)`. O banco continua sendo a garantia final de unicidade, não negatividade, FK e RLS.

## Regra para módulos futuros

Cada módulo novo começa como uma pasta própria somente quando houver schema e fluxo aprovados. Uma fase típica contém:

```text
modules/<domínio>/domain
modules/<domínio>/application
modules/<domínio>/ui
services/<domínio>
schemas/<domínio>.schema.ts
app/(protected)/<rota>
supabase/migrations/<timestamp>_<mudança>.sql
```

Nem toda fase exige todas as pastas. Uma projeção de dashboard, por exemplo, pode reutilizar application/services de indicadores sem criar domínio duplicado.

Módulos podem se relacionar por IDs e contratos explícitos; não devem importar componentes ou detalhes de persistência uns dos outros para compartilhar regras. Conceitos realmente comuns, como prioridade, só migram para um módulo compartilhado após aparecerem em mais de um domínio implementado.

## Consistência transacional

- importação confirmada deve criar/fechar lote, métricas e erros em uma transação;
- conclusão de checklist congela respostas e score da versão aplicada;
- geração de não conformidade preserva a resposta de origem;
- transição de workflow e registro de histórico ocorrem juntos;
- metadado de attachment e objeto no Storage precisam de compensação para falhas parciais;
- regras multi-entidade críticas devem preferir função SQL/RPC versionada quando uma única transação via SDK não for suficiente.

RPC não significa `service_role`: continua sendo chamada pela sessão autenticada e protegida por grants/RLS.

O serviço preparado nesta fase cobre o batch upsert de `commercial_metrics`, mas não tenta simular atomicidade entre três tabelas. O próximo prompt de importação deve preparar uma RPC transacional se a operação não puder ser expressa como uma única requisição atômica pelo SDK.

## Consultas e read models

Dashboard, ranking, agenda, timeline, score e Central de Prioridades são leituras derivadas. A primeira implementação deve usar consultas claras sobre fontes normalizadas. Views, materialized views ou caches só entram depois de medir volume e latência.

Isso evita manter tabelas duplicadas e divergentes. Quando uma projeção for materializada, deve ser reconstruível a partir das fontes e nunca substituir o dado original.

## Histórico e observabilidade

Entidades concluídas preservam timestamps e resultados. Workflows com transições relevantes ganham tabelas de histórico específicas, com FK real, em vez de um event bus ou event store genérico.

Erros esperados usam resultados discriminados; exceções inesperadas ficam isoladas pelo boundary da aplicação. Importações futuras devem guardar contagem e erros de linha sem registrar conteúdo sensível em logs.

## Segurança futura

- todas as tabelas operacionais continuam com RLS;
- `authenticated` recebe apenas os grants necessários;
- FKs históricas usam `ON DELETE RESTRICT`;
- responsáveis de negócio não são usuários Auth;
- buckets serão privados e criados somente na fase de attachments;
- validação de arquivo inclui tamanho, tipo, nome seguro e path gerado;
- exports e relatórios não usam URLs públicas permanentes;
- nenhuma migration é aplicada pelo Codex.

## Documentos de referência

- [PRODUCT_ARCHITECTURE.md](./PRODUCT_ARCHITECTURE.md): visão, PDCA, módulos, fluxos e dependências.
- [DOMAIN_MODEL.md](./DOMAIN_MODEL.md): entidades futuras, relações, ciclos e retenção.
- [DATABASE.md](./DATABASE.md): contrato existente e regras para futuras migrations.
- [ROADMAP.md](./ROADMAP.md): ordem, riscos e critérios de conclusão.
- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md): identidade e padrões de interface que permanecem próprios.
