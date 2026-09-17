# Roadmap

## Estado

- **CONCLUÍDO:** Fase 0 — fundação, autenticação e CRUD de unidades.
- **EM DESENVOLVIMENTO:** Fase 1 — contrato comercial e migration preparados localmente; aplicação manual e fluxo de importação pendentes.
- **PLANEJADO:** Fases 2 a 9.

O roadmap prioriza dependências e aprendizado. Cada fase começa com contrato de dados e fluxo validado, prepara uma migration para aplicação manual e só adiciona navegação quando entrega valor real.

## Fase 0 — Fundação e unidades

**Status:** CONCLUÍDO

**Objetivo:** oferecer acesso seguro e cadastro mestre das unidades.

**Dependências:** projeto Next.js, Supabase existente, Auth, RLS e deploy.

**Entregáveis concluídos:**

- login por e-mail e senha, sessão e logout;
- arquitetura modular, clients SSR e Server Actions;
- design system e shell responsivo;
- lista, busca, filtros, empty state e CRUD de unidades;
- validações, testes e documentação de runtime;
- seed sem registros fictícios.

**Risco residual:** a exclusão física continua permitida no ambiente enquanto a migration comercial não for aplicada. A nova FK local já usa `ON DELETE RESTRICT`, e o serviço traduz a violação para orientar a inativação.

**Critério de conclusão:** fluxo autenticado de unidades operacional, qualidade automatizada aprovada e nenhuma dependência de dados demo.

## Fase 1 — Dados comerciais

**Status:** EM DESENVOLVIMENTO

**Objetivo:** criar uma fonte confiável de métricas por unidade e dia, alimentada por arquivo confirmado.

**Dependências:** migration comercial aplicada manualmente antes de qualquer uso; unidades reais cadastradas para a importação.

**Entregáveis:**

- contrato concluído de `commercial_metrics` e chave `(store_id, metric_date)`;
- BRL, `America/Fortaleza`, nulabilidade e regras não negativas definidos;
- migration preparada, mas não aplicada, para métricas, lotes e erros;
- tipos, schemas, serviço server-only e testes locais preparados;
- parser de `.xlsx` e `.csv`;
- mapeamento, normalização, validação e preview;
- confirmação explícita antes da transação;
- histórico imutável de lotes, resultado e proveniência;
- tela de importações apenas quando o fluxo estiver completo.

**Riscos:** aplicação manual no ambiente errado, planilhas inconsistentes, códigos sem unidade correspondente, lotes grandes, concorrência entre importações e reprocessamento acidental.

**Critério de conclusão:** Rubens importa um arquivo conhecido, vê erros antes de gravar, confirma e obtém exatamente um fato canônico por loja/dia com lote rastreável.

## Fase 2 — Inteligência comercial

**Status:** PLANEJADO

**Objetivo:** transformar métricas confiáveis em leitura de desempenho e comparação.

**Dependências:** Fase 1 com cobertura e qualidade suficientes.

**Entregáveis:**

- indicadores de faturamento, meta, atingimento, LY, ticket, TC e produtos;
- filtros temporais consistentes para dia, semana, mês, trimestre e ano;
- histórico comercial dentro da unidade 360°;
- dashboard executivo com foco em atenção;
- ranking com critério, período e fonte visíveis;
- primeiros alertas comerciais explicáveis.

**Riscos:** comparar períodos incompletos, transformar hipótese em score definitivo e esconder dados ausentes como zero.

**Critério de conclusão:** cada número do dashboard é reproduzível a partir das métricas, declara período e abre seu contexto; ranking produz uma decisão, não decoração.

## Fase 3 — Operação verificada

**Status:** PLANEJADO

**Objetivo:** estruturar padrões operacionais, auditorias e desvios rastreáveis.

**Dependências:** unidades; definição das primeiras categorias e roteiro real de auditoria. Não depende tecnicamente do dashboard, mas vem depois para limitar frentes simultâneas.

**Entregáveis:**

- templates de checklist com versões, seções, itens, pesos e evidência esperada;
- publicação imutável de versões;
- aplicações por unidade;
- respostas conforme, não conforme e não aplicável;
- auditorias ligadas a aplicações;
- score congelado com regra conhecida;
- não conformidades originadas por respostas.

**Riscos:** editor de checklist excessivamente genérico, alteração retroativa de modelos publicados e fórmula de nota sem consenso.

**Critério de conclusão:** uma auditoria real pode ser preparada, aplicada, concluída e consultada depois sem perder a versão das perguntas nem os achados.

## Fase 4 — Execução e prioridades

**Status:** PLANEJADO

**Objetivo:** transformar problemas em planos executáveis e acompanhar pendências.

**Dependências:** unidades; não conformidades da Fase 3 para o fluxo rastreado. Planos manuais podem existir independentemente.

**Entregáveis:**

- planos de ação com campos naturais inspirados em 5W2H;
- origem manual ou tipada, sem FK polimórfica frágil;
- prioridade comum e status próprios do workflow;
- tarefas avulsas ou ligadas a plano;
- lista e Kanban como visões da mesma tarefa;
- histórico de transições;
- atraso derivado, nunca armazenado.

**Riscos:** excesso de campos obrigatórios, confusão entre concluir tarefa e validar resultado, e duplicidade de status entre plano e tarefa.

**Critério de conclusão:** uma não conformidade gera plano, o plano pode ser decomposto em tarefas e o ciclo mantém responsável, prazo, execução e resultado verificável.

## Fase 5 — Campo, evidências e histórico

**Status:** PLANEJADO

**Objetivo:** registrar visitas e comprovar o trabalho realizado no contexto da unidade.

**Dependências:** unidades, checklists/auditorias e planos; Supabase Storage somente quando attachments forem implementados.

**Entregáveis:**

- visitas planejadas e realizadas;
- objetivos, observações, pontos positivos/críticos e próxima visita;
- vínculo de visitas com checklist, auditoria e ações;
- modelo comum de attachments com proprietário relacional;
- uploads privados e políticas preparadas para aplicação manual;
- timeline 360° derivada das fontes reais.

**Riscos:** custo e retenção de arquivos, uploads interrompidos, arquivos órfãos e timeline duplicando fatos.

**Critério de conclusão:** uma visita alimenta a visão da unidade, seus anexos são rastreáveis e o histórico pode ser reconstruído sem cópias divergentes.

## Fase 6 — Estrutura e chamados

**Status:** PLANEJADO

**Objetivo:** acompanhar problemas físicos da abertura à solução.

**Dependências:** unidades e attachments; tarefas/planos são integrações opcionais.

**Entregáveis:**

- chamados com equipamento, categoria, prioridade, responsável/prestador e custo;
- datas de abertura, prazo, resolução e encerramento;
- status e histórico de transições;
- evidências e solução registrada;
- atraso, duração e SLA simples derivados;
- visão por unidade e fila crítica.

**Riscos:** transformar o primeiro recorte em helpdesk genérico, regras de SLA prematuras e confusão entre resolvido e fechado.

**Critério de conclusão:** Rubens identifica chamados críticos, acompanha prazo e consulta solução e tempo real de resolução.

## Fase 7 — Organização e saída de dados

**Status:** PLANEJADO

**Objetivo:** organizar compromissos, documentos e extrações sem duplicar os módulos de origem.

**Dependências:** workflows com datas reais; attachments para documentos.

**Entregáveis:**

- agenda agregada de visitas, vencimentos, auditorias, chamados e tarefas;
- compromissos manuais em entidade mínima;
- documentos corporativos ou de unidade com versão/validade;
- relatórios comerciais e operacionais com filtros consistentes;
- exportações seguras e com período/fonte identificados.

**Riscos:** calendário divergente por duplicação, relatórios feitos diretamente da UI e documentos sem política de retenção.

**Critério de conclusão:** datas são exibidas a partir de uma única fonte, documentos têm contexto e os relatórios podem ser reproduzidos pelos dados estruturados.

## Fase 8 — Inteligência operacional

**Status:** PLANEJADO

**Objetivo:** combinar histórico maduro para detectar tendência, reincidência e prioridade.

**Dependências:** métricas, auditorias, não conformidades, planos, tarefas e chamados com histórico suficiente.

**Entregáveis:**

- regras versionadas de score por dimensão;
- semáforo derivado e explicável;
- detecção de reincidência com janela temporal explícita;
- Central de Prioridades como projeção das fontes;
- motivo, severidade e destino para cada prioridade;
- validação dos pesos com dados reais.

**Riscos:** falsa precisão, pesos arbitrários, sinal duplicado entre módulos e priorização sem explicação.

**Critério de conclusão:** todo score e prioridade expõe regra, período e fatos de origem; Rubens consegue discordar e investigar o cálculo.

## Fase 9 — Assistente operacional

**Status:** PLANEJADO

**Objetivo:** permitir perguntas em linguagem natural sobre fatos já estruturados.

**Dependências:** módulos anteriores maduros, glossário de métricas, timeline e fontes citáveis.

**Entregáveis:**

- perguntas sobre atenção, queda, reincidência e atraso;
- respostas com período, unidade e fontes;
- limites de escopo e tratamento explícito de dado ausente;
- trilha de avaliações para precisão e utilidade;
- nenhuma mutação automática sem confirmação humana.

**Riscos:** alucinação, respostas sem fonte, inferência tratada como fato e custo sem valor operacional.

**Critério de conclusão:** respostas críticas são verificáveis, citam registros do próprio sistema e melhoram decisões medidas por cenários de avaliação.

## Avaliação da ordem

A ordem proposta é tecnicamente coerente com dois ajustes:

1. a Fase 1 começa pelo contrato relacional das métricas e do lote; o importador não pode ser construído antes de definir o destino e as regras de idempotência;
2. planos e tarefas podem ter origem manual, mas sua implementação depois de auditorias permite validar de imediato o principal encadeamento de rastreabilidade.

Visitas vêm depois do núcleo de execução para que observações de campo já possam gerar ações. Manutenção vem depois de attachments porque evidências são parte relevante de um chamado. Agenda e relatórios aparecem apenas quando há fontes reais para agregar. Score, prioridades e IA permanecem no fim porque dependem de histórico confiável.

## Próximos oito prompts de implementação

| Ordem     | Título exato                               | Objetivo                                                                                                               |
| --------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| Prompt 01 | Importação com preview e confirmação       | Implementar parser XLSX/CSV, mapeamento, normalização, validação e persistência transacional somente após confirmação. |
| Prompt 02 | Histórico e indicadores comerciais         | Criar consultas por período e a visão comercial da unidade com tratamento explícito de dados ausentes.                 |
| Prompt 03 | Dashboard e ranking explicáveis            | Implementar a visão de atenção executiva e a comparação de unidades usando somente indicadores reais.                  |
| Prompt 04 | Templates de checklist versionados         | Preparar e implementar modelos, versões, seções e itens sem alterar aplicações históricas.                             |
| Prompt 05 | Auditorias, aplicações e não conformidades | Registrar execução, respostas, score congelado e geração rastreável de desvios.                                        |
| Prompt 06 | Planos de ação e tarefas                   | Implementar workflow, prioridades, prazos, origens tipadas e histórico de transições.                                  |
| Prompt 07 | Visitas, attachments e timeline            | Registrar atividades de campo, preparar Storage por migration/policies manuais e compor a visão histórica da unidade.  |
| Prompt 08 | Manutenção e SLA simples                   | Implementar chamados, prioridades, prazos, evidências e tempos de resolução derivados.                                 |

Cada prompt deve limitar-se ao seu recorte, inspecionar o estado anterior, preparar migrations sem executá-las e concluir com testes, documentação e lista explícita de ações manuais.
