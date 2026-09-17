# Modelo de domínio

## Escopo e status

As migrations da V1 listadas em `supabase/migrations/README.md` foram aplicadas manualmente no ambiente controlado. Este documento registra os contratos implementados da V1 e também separa, quando indicado, decisões que continuam conceituais para uma etapa futura.

Nenhuma alteração foi executada no Supabase durante a revisão e entrega da V1.

## Convenções

- tabelas, colunas e valores técnicos em inglês;
- interface e mensagens em português;
- tabelas no plural e `snake_case`;
- PK `id` em UUID e FKs com sufixo `_id`;
- instantes em `timestamptz` com sufixo `_at`;
- datas civis em `date` com sufixo `_date` ou `_on`;
- valores monetários em `numeric`, nunca ponto flutuante;
- percentuais com precisão explícita e contrato documentado;
- constraints e FKs no banco, além de validação server-side;
- `created_at` e `updated_at` nas entidades mutáveis;
- nomes de pessoas como texto enquanto forem apenas dados operacionais;
- `store_id` com `ON DELETE RESTRICT` em fatos e históricos.

Enums são adequados para vocabulários pequenos e estáveis. Categorias configuráveis devem ser tabelas ou texto validado, evitando migration a cada novo valor de negócio.

## Diagrama conceitual

```mermaid
erDiagram
    STORES ||--o{ COMMERCIAL_METRICS : possui
    DATA_IMPORTS ||--o{ COMMERCIAL_METRICS : origina
    DATA_IMPORTS ||--o{ DATA_IMPORT_ERRORS : registra

    CHECKLIST_TEMPLATES ||--o{ CHECKLIST_TEMPLATE_VERSIONS : versiona
    CHECKLIST_TEMPLATE_VERSIONS ||--o{ CHECKLIST_SECTIONS : organiza
    CHECKLIST_SECTIONS ||--o{ CHECKLIST_ITEMS : contem

    STORES ||--o{ AUDITS : recebe
    STORES ||--o{ VISITS : recebe
    STORES ||--o{ CHECKLIST_RUNS : recebe
    AUDITS o|--o{ CHECKLIST_RUNS : utiliza
    VISITS o|--o{ CHECKLIST_RUNS : inclui
    CHECKLIST_TEMPLATE_VERSIONS ||--o{ CHECKLIST_RUNS : instancia
    CHECKLIST_RUNS ||--o{ CHECKLIST_RESPONSES : coleta
    CHECKLIST_ITEMS ||--o{ CHECKLIST_RESPONSES : responde
    CHECKLIST_RESPONSES ||--o| NON_CONFORMITIES : gera

    STORES ||--o{ ACTION_PLANS : possui
    NON_CONFORMITIES o|--o{ ACTION_PLANS : origina
    VISITS o|--o{ ACTION_PLANS : origina
    ACTION_PLANS ||--o{ TASKS : decompoe
    STORES ||--o{ TASKS : possui

    STORES ||--o{ MAINTENANCE_TICKETS : possui
    STORES ||--o{ DOCUMENTS : contextualiza

    AUDITS ||--o{ ATTACHMENTS : anexa
    VISITS ||--o{ ATTACHMENTS : anexa
    CHECKLIST_RESPONSES ||--o{ ATTACHMENTS : evidencia
    ACTION_PLANS ||--o{ ATTACHMENTS : evidencia
    TASKS ||--o{ ATTACHMENTS : evidencia
    MAINTENANCE_TICKETS ||--o{ ATTACHMENTS : evidencia
    DOCUMENTS ||--o{ ATTACHMENTS : materializa
```

O diagrama omite algumas relações opcionais para preservar legibilidade. Ele não representa DDL definitivo.

## Entidade existente

### `stores` — Unidades

- **Objetivo:** cadastro mestre e ponto de entrada da visão 360°.
- **Campos atuais:** `code`, `name`, `city`, `state`, `address`, `manager_name`, `unit_type`, `ownership_type`, `opening_date`, `employees_count`, `status`, `is_active`, timestamps.
- **Relações futuras:** pai de métricas, auditorias, aplicações de checklist, não conformidades, planos, tarefas, visitas, chamados, documentos e anexos de escopo direto.
- **Ciclo de vida:** criada → ativa/inativa → arquivada de fato pela inativação. O `status` atual é operacional e informado; `is_active` controla o cadastro.
- **Delete/archive:** exclusão física somente enquanto não houver dependências. Assim que a primeira FK histórica existir, o comportamento padrão passa a ser inativar e a política central deve bloquear `DELETE`.
- **Dependências:** nenhuma entidade futura é necessária para o cadastro atual.

O futuro semáforo calculado não deve reutilizar `stores.status`. A saúde derivada da unidade deve ter nome e apresentação próprios.

## Dados comerciais e importação

### `commercial_metrics` — Métricas comerciais diárias

- **Objetivo:** fato canônico de uma unidade em um dia.
- **Campos definidos:** `store_id uuid not null`, `metric_date date not null`, `revenue numeric(14,2) not null`, `target_revenue numeric(14,2) null`, `revenue_last_year numeric(14,2) null`, `average_ticket numeric(14,2) null`, `transaction_count integer null`, `product_sales numeric(14,2) null`, `data_import_id uuid null`, timestamps.
- **Relações:** pertence a `stores`; pode apontar para o lote confirmado que forneceu a versão vigente.
- **Chave natural:** unique em `(store_id, metric_date)`.
- **Ciclo de vida:** inserida ou substituída por upsert após importação confirmada; agregada por dia, semana, mês, trimestre e ano.
- **Delete/archive:** não arquivar por rotina. Correções substituem o valor canônico, preservando a proveniência imutável do lote; exclusão física apenas para reversão administrativa explícita e auditável.
- **Dependências:** unidades e contrato de importação.

O domínio opera em BRL e a data civil usa `America/Fortaleza`. `transaction_count` mantém o rótulo `TC` na interface. LY e ticket diário vêm da origem: LY não é recalculado e o ticket consolidado futuro deve preferir `SUM(revenue) / SUM(transaction_count)` quando possível. Ausência é `NULL`, não zero, e todos os valores iniciais são não negativos.

### `data_imports` — Histórico de importações confirmadas

- **Objetivo:** registrar origem, resultado e idempotência de cada lote persistido.
- **Campos definidos:** `import_type`, `original_file_name`, `status`, `total_rows`, `inserted_rows`, `updated_rows`, `rejected_rows`, `failure_message`, `started_at`, `completed_at`, `created_at`.
- **Relações:** origina métricas e possui erros por linha.
- **Ciclo de vida:** só nasce quando Rubens confirma; `PROCESSING` termina como `COMPLETED`, `COMPLETED_WITH_ERRORS` ou `FAILED`. Preview não é persistência. `PENDING` só será necessário se houver fila.
- **Delete/archive:** imutável depois de processada; nunca hard delete em operação normal.
- **Dependências:** parser, mapeamento, validação e transação de persistência.

O único `import_type` inicial é `COMMERCIAL_METRICS`. Novos tipos, como estoque ou auditoria, exigem migration aditiva e contrato próprio; não existem apenas porque foram antecipados.

### `data_import_errors` — Erros de linha

- **Objetivo:** explicar rejeições sem esconder detalhes importantes em JSONB.
- **Campos definidos:** `import_id`, `row_number`, `field_name`, `raw_value`, `error_code`, `error_message`, `created_at`.
- **Relações:** composição de `data_imports`.
- **Ciclo de vida:** criado com um lote confirmado que preservou rejeições; não existe durante o preview temporário.
- **Delete/archive:** acompanha a retenção do lote; cascade somente em descarte administrativo do próprio lote.
- **Dependências:** contrato de importação.

Se for necessário reproduzir integralmente o lote sem guardar o arquivo, poderá existir uma tabela de linhas normalizadas imutáveis. JSONB deve ser reservado a metadados auxiliares cuja estrutura não participa de filtros ou regras.

## Checklists e auditoria

### `checklist_templates` — Identidade do modelo

- **Objetivo:** representar um checklist reutilizável da rede.
- **Campos conceituais:** `name`, `description`, `category`, `is_active`, timestamps.
- **Relações:** possui versões.
- **Ciclo de vida:** rascunho funcional por meio de uma versão → publicado → inativado.
- **Delete/archive:** hard delete apenas sem versão publicada/aplicação; caso contrário, `is_active = false`.
- **Dependências:** nenhuma unidade.

### `checklist_template_versions` — Versões publicadas

- **Objetivo:** impedir que a edição de um modelo altere auditorias históricas.
- **Campos conceituais:** `checklist_template_id`, `version_number`, `status` (`DRAFT`, `PUBLISHED`, `RETIRED`), `published_at`, timestamps.
- **Relações:** pertence ao template; possui seções; é referenciada por aplicações.
- **Ciclo de vida:** `DRAFT` → `PUBLISHED` → `RETIRED`. Versão publicada não é editada; uma revisão cria a próxima versão.
- **Delete/archive:** rascunho sem uso pode ser excluído; publicado é imutável.
- **Dependências:** template.

### `checklist_sections` — Seções da versão

- **Objetivo:** organizar itens e ordem de leitura.
- **Campos conceituais:** `checklist_template_version_id`, `title`, `description`, `position`.
- **Relações:** pertence à versão e possui itens.
- **Ciclo de vida:** editável apenas enquanto a versão é rascunho.
- **Delete/archive:** cascade com rascunho; preservada com versão publicada.
- **Dependências:** versão do template.

### `checklist_items` — Critérios avaliados

- **Objetivo:** definir pergunta, peso, obrigatoriedade e evidência esperada.
- **Campos conceituais:** `checklist_section_id`, `prompt`, `description`, `response_type`, `weight`, `is_required`, `requires_evidence`, `is_critical`, `position`.
- **Relações:** pertence à seção e é referenciado por respostas.
- **Ciclo de vida:** editável no rascunho; imutável após publicação.
- **Delete/archive:** acompanha a versão.
- **Dependências:** seção.

### `checklist_runs` — Aplicações de checklist

- **Objetivo:** registrar a execução de uma versão em uma unidade.
- **Campos conceituais:** `store_id`, `checklist_template_version_id`, `audit_id` opcional, `visit_id` opcional, `status`, `started_at`, `completed_at`, `score`, `notes`.
- **Relações:** unidade e versão obrigatórias; auditoria/visita opcionais; possui respostas.
- **Ciclo de vida:** `DRAFT` → `IN_PROGRESS` → `COMPLETED` ou `CANCELLED`. Score é congelado ao concluir, com a regra/versionamento aplicado.
- **Delete/archive:** rascunho vazio pode ser excluído; iniciado ou concluído permanece no histórico.
- **Dependências:** template publicado e unidade.

### `checklist_responses` — Respostas da aplicação

- **Objetivo:** registrar o resultado item a item.
- **Campos conceituais:** `checklist_run_id`, `checklist_item_id`, `verdict` (`COMPLIANT`, `NON_COMPLIANT`, `NOT_APPLICABLE`), `numeric_value`, `text_value`, `comment`, `answered_at`.
- **Relações:** pertence à aplicação e ao item; pode gerar não conformidade e possuir anexos.
- **Ciclo de vida:** editável até a conclusão; congelada depois.
- **Delete/archive:** composição da aplicação, mas preservada quando a aplicação possui histórico.
- **Dependências:** aplicação e item da mesma versão, garantidos por regra de aplicação e testes.

Tipos de resposta além do veredito só devem ser adicionados a partir de casos reais. Constraints devem impedir combinações incompatíveis.

### `audits` — Auditorias

- **Objetivo:** formalizar uma avaliação comparável de uma unidade.
- **Campos conceituais:** `store_id`, `visit_id` opcional, `audit_date`, `audit_type`, `auditor_name`, `status`, `notes`, `completed_at`.
- **Relações:** unidade obrigatória; visita e checklists opcionais; possui não conformidades e anexos.
- **Ciclo de vida:** `DRAFT` → `IN_PROGRESS` → `COMPLETED` ou `CANCELLED`.
- **Delete/archive:** somente rascunho sem dependências pode ser excluído. Auditoria iniciada/concluída é histórica.
- **Dependências:** unidade; checklist apenas quando a auditoria utilizar roteiro estruturado.

Uma nota geral de auditoria deve ser derivada dos scores congelados de suas aplicações. Só armazenar snapshot adicional se houver regra formal de agregação e necessidade de auditoria dessa regra.

### `non_conformities` — Não conformidades

- **Objetivo:** transformar um desvio importante em objeto rastreável.
- **Campos conceituais:** `store_id`, `audit_id`, `checklist_response_id`, `category`, `title`, `description`, `severity`, `status`, `detected_at`, `resolved_at`, `resolution_notes`.
- **Relações:** unidade obrigatória; resposta/auditoria conforme origem; pode originar planos.
- **Ciclo de vida:** `OPEN` → `IN_TREATMENT` → `RESOLVED` ou `ACCEPTED_RISK`.
- **Delete/archive:** não excluir após registrada; correção ocorre por transição e histórico.
- **Dependências:** auditoria/resposta no primeiro recorte. Achados manuais podem surgir depois com origem explícita.

## Execução

### `action_plans` — Planos de ação

- **Objetivo:** conduzir um problema até correção e validação de eficácia.
- **Campos conceituais:** `store_id`, `problem`, `action`, `category`, `origin_type`, FKs de origem opcionais e tipadas, `responsible_name`, `priority`, `due_date`, `status`, `description`, `why`, `how`, `expected_result`, `cost`, `completed_at`, `validated_at`, `validation_result`, timestamps.
- **Relações:** unidade obrigatória inicialmente; pode nascer manualmente ou de não conformidade, visita, alerta comercial ou manutenção; possui tarefas e anexos.
- **Ciclo de vida:** `PENDING` → `IN_PROGRESS` ↔ `BLOCKED` → `COMPLETED`; `CANCELLED` encerra sem resultado. Validação de eficácia é posterior à execução quando aplicável.
- **Delete/archive:** hard delete apenas em rascunho ainda não referenciado. Demais estados permanecem; cancelamento não é exclusão.
- **Dependências:** unidade; origem é opcional.

`OVERDUE` é derivado de `due_date < current_date` e status não terminal. Para evitar uma FK polimórfica sem integridade, o primeiro schema deve usar um conjunto finito de FKs nullable com constraint coerente com `origin_type`. Se múltiplas origens reais surgirem, extrair uma associação `action_plan_sources`.

### `tasks` — Tarefas

- **Objetivo:** representar trabalho executável e acompanhável.
- **Campos conceituais:** `store_id`, `action_plan_id` opcional, demais FKs de origem estritamente necessárias, `title`, `description`, `priority`, `responsible_name`, `due_date`, `status`, `completed_at`, `completion_notes`, timestamps.
- **Relações:** unidade obrigatória no primeiro recorte; plano ou outra origem opcional; possui anexos.
- **Ciclo de vida:** `PENDING` → `IN_PROGRESS` → `COMPLETED`; pode ir a `BLOCKED` ou `CANCELLED`.
- **Delete/archive:** rascunho sem atividade pode ser excluído; iniciado permanece no histórico.
- **Dependências:** unidade; planos são opcionais para permitir tarefa avulsa.

Lista e Kanban são projeções da mesma entidade. Não criar tabelas por coluna do Kanban.

### Históricos de workflow

Planos, tarefas, não conformidades e chamados devem registrar mudanças relevantes em tabelas específicas e pequenas, como `action_plan_status_history`, contendo pai, status anterior, novo status, data e observação. Isso preserva FKs e evita um event store ou barramento genérico.

## Campo e estrutura

### `visits` — Visitas

- **Objetivo:** registrar contexto, observações e desdobramentos de campo.
- **Campos conceituais:** `store_id`, `visit_date`, `status`, `objective`, `notes`, `positive_points`, `critical_points`, `next_visit_date`, `started_at`, `completed_at`, timestamps.
- **Relações:** unidade obrigatória; pode agrupar checklists, auditorias, planos, tarefas e anexos.
- **Ciclo de vida:** `PLANNED` → `IN_PROGRESS` → `COMPLETED`, `CANCELLED` ou `RESCHEDULED`.
- **Delete/archive:** visita realizada permanece. Planejamento sem atividade pode ser cancelado ou, se nunca usado, excluído.
- **Dependências:** unidade. Checklist e auditoria são complementos opcionais.

### `maintenance_tickets` — Chamados de manutenção

- **Objetivo:** acompanhar problema físico até solução e tempo de resolução.
- **Campos conceituais:** `store_id`, `equipment`, `category`, `title`, `description`, `priority`, `status`, `responsible_name`, `vendor_name`, `opened_at`, `due_at`, `started_at`, `resolved_at`, `closed_at`, `cost`, `solution`, timestamps.
- **Relações:** unidade obrigatória; pode originar plano/tarefas e possuir anexos.
- **Ciclo de vida:** `OPEN` → `IN_PROGRESS` → `RESOLVED` → `CLOSED`; pode ir a `BLOCKED` ou `CANCELLED`.
- **Delete/archive:** chamados abertos ou concluídos permanecem; correções usam transições.
- **Dependências:** unidade.

`is_overdue`, `resolution_duration` e cumprimento de SLA são derivados das datas e do status. O primeiro SLA pode ser apenas `due_at`; regras por categoria só devem surgir quando houver política real.

## Conteúdo, agenda e arquivos

### `attachments` — Arquivos e metadados

- **Objetivo:** centralizar o vínculo entre objetos do Storage e entidades de negócio.
- **Campos conceituais:** `storage_bucket`, `storage_path`, `original_file_name`, `mime_type`, `size_bytes`, `attachment_role`, uma FK proprietária tipada, `created_at`.
- **Relações:** exatamente um proprietário entre auditoria, resposta, visita, plano, tarefa, chamado ou documento; o `store_id` é derivado do proprietário quando aplicável.
- **Ciclo de vida:** reservado → upload concluído → disponível; falha de upload limpa a reserva.
- **Delete/archive:** só remover objeto e metadado quando o proprietário puder ser apagado ou quando a política de retenção permitir. Histórico concluído preserva anexos.
- **Dependências:** Supabase Storage, que ainda não existe para este produto.

O banco deve usar FKs nullable explícitas e uma CHECK garantindo exatamente um proprietário. Evita-se `entity_type + entity_id` sem integridade referencial.

### `documents` — Documentos de negócio

- **Objetivo:** representar conteúdo documental com título, categoria, escopo e validade, não apenas um arquivo solto.
- **Campos conceituais:** `store_id` opcional, `scope` (`NETWORK` ou `STORE`), `title`, `category`, `description`, `version_label`, `valid_from`, `valid_until`, `is_active`, timestamps.
- **Relações:** pode ser corporativo ou de unidade; possui um ou mais anexos/versionamentos quando necessário. Um arquivo que só comprova auditoria, visita, ação ou chamado permanece attachment direto desse processo, sem virar documento da biblioteca.
- **Ciclo de vida:** rascunho → publicado → substituído/inativo.
- **Delete/archive:** publicado é inativado ou substituído; rascunho sem uso pode ser excluído.
- **Dependências:** attachments/Storage.

Se surgir o caso real de um mesmo documento controlado precisar ser referenciado por auditoria, visita, manutenção ou plano, adicionar `document_links`: `document_id` mais uma única FK de contexto tipada, validada por CHECK. Assim o documento é reutilizado sem duplicar o arquivo e sem recorrer a `entity_type + entity_id` sem FK.

### `manual_calendar_events` — Compromissos manuais

- **Objetivo:** guardar apenas compromissos que não pertencem a outro workflow.
- **Campos conceituais:** `store_id` opcional, `title`, `description`, `starts_at`, `ends_at`, `status`, timestamps.
- **Relações:** unidade opcional.
- **Ciclo de vida:** agendado → concluído ou cancelado.
- **Delete/archive:** cancelamento preserva histórico; rascunho sem uso pode ser excluído.
- **Dependências:** nenhuma.

A Agenda combina esses registros com prazos e datas dos módulos; não replica visitas, tarefas ou chamados.

## Projeções, não tabelas primárias

### Indicadores e ranking

São agregações de `commercial_metrics` e, futuramente, scores auditáveis. Toda consulta deve declarar período, conjunto de unidades, timezone e regra. Cache ou materialized view só aparece diante de necessidade medida.

### Saúde e score da unidade

O score geral combina dimensões comerciais, operacionais, pessoas e estrutura por regra versionada. Pesos iniciais são hipótese, não contrato. Resultados exibidos devem mostrar período, atualização, composição e fonte.

### Central de Prioridades

É uma união normalizada de alertas e pendências. Cada item carrega `source_kind`, `source_id`, `store_id`, motivo, severidade, prazo e rota de destino. A origem continua sendo a fonte da verdade.

### Timeline da unidade

É um read model ordenado de auditorias, visitas, planos, tarefas, chamados e históricos de status. Pode começar como consulta de aplicação e migrar para view SQL quando volume e paginação exigirem. Não armazena cópias de eventos já representados.

## Estratégia de exclusão e arquivamento

| Categoria       | Exemplos                                 | Regra proposta                                                         |
| --------------- | ---------------------------------------- | ---------------------------------------------------------------------- |
| Cadastro mestre | unidade, template, documento             | inativar/arquivar após uso; hard delete apenas sem dependências        |
| Fato temporal   | métrica diária, importação               | preservar; corrigir com proveniência                                   |
| Verificação     | auditoria, checklist concluído, resposta | imutável após conclusão                                                |
| Achado          | não conformidade                         | resolver ou aceitar risco; não excluir                                 |
| Workflow        | plano, tarefa, chamado, visita           | cancelar/encerrar; hard delete apenas rascunho sem atividade           |
| Composição      | seção/item de rascunho, erro de lote     | pode acompanhar exclusão do pai quando o pai for descartável           |
| Arquivo         | attachment                               | seguir retenção do proprietário e remover Storage/metadado em conjunto |

Não se recomenda adicionar `deleted_at` indiscriminadamente. Soft delete aumenta todas as consultas e constraints de unicidade. Use `is_active` para definições reutilizáveis, `archived_at` quando uma entidade histórica sai da operação corrente e status terminal para workflows.

## Integridade e RLS futuras

- cada migration será preparada em um prompt de implementação e aplicada manualmente pelo responsável;
- FKs históricas usam `ON DELETE RESTRICT`; cascades ficam restritos a composições descartáveis;
- unique e CHECK expressam chaves naturais e transições invariantes sempre que possível;
- índices acompanham consultas reais, em especial `(store_id, date)` e filas por status/prazo;
- RLS continua exigindo sessão `authenticated` em todas as tabelas operacionais;
- campos de responsável não apontam para Auth;
- não haverá `service_role` no fluxo da aplicação;
- arquivos terão paths não públicos e acesso mediado por sessão/policies quando Storage for implementado.
