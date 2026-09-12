# Roadmap

Este documento organiza possibilidades de evolução. A fundação e o primeiro recorte da **Fase 1** estão implementados. A ordem posterior deve ser validada com Rubens a partir de impacto, qualidade dos dados e frequência das decisões.

## Fase 0 — Fundação técnica (implementada)

- Next.js, TypeScript strict e Tailwind;
- arquitetura modular inicial;
- clients Supabase browser/server;
- validação de ambiente;
- estrutura de migrations e seed;
- qualidade automatizada e documentação.
- identidade visual, design tokens e componentes base.

## Fase 1 — Acesso e cadastro mínimo (em andamento)

- autenticação exclusiva de Rubens, sessão, proteção e logout (implementados);
- tabela, seed e consulta das 17 unidades (implementados no código; aplicação remota pendente);
- lista, filtros e detalhe cadastral responsivo (implementados);
- mapear as fontes operacionais de dados;
- definir indicadores, periodicidade e responsáveis;
- escolher o primeiro problema operacional mensurável;
- modelar apenas as próximas entidades desse recorte.

## Fase 2 — Núcleo de decisão (planejada)

- unidades;
- indicadores comerciais;
- dashboard executivo;
- ranking e score das unidades;
- diagnóstico e priorização;
- plano de ação, responsável, prazo e resultado.

## Fase 3 — Execução em campo (planejada)

- visitas;
- auditorias;
- agenda;
- fotos e evidências via Supabase Storage;
- acompanhamento de ações vencidas e resultados.

## Fase 4 — Operação física (planejada)

- estoque;
- rupturas;
- manutenção;
- pessoas;
- relatórios operacionais.

## Fase 5 — Ingestão e inteligência (planejada)

- upload e importação validada de planilhas;
- trilha de importação, rejeições e reconciliação;
- relatórios consolidados;
- assistente de IA com fontes, limites e auditoria;
- recomendações explicáveis vinculadas a dados e ações.

## Critério de entrada para qualquer módulo

Um módulo só deve começar quando houver resposta para:

1. qual decisão ele melhora;
2. quais dados alimentam essa decisão;
3. quem ou qual processo é responsável;
4. qual prazo e resultado serão registrados;
5. como o valor será medido;
6. quais regras de acesso e retenção se aplicam.

## Fora do estado implementado

Dashboard real, planos de ação, auditorias, estoque, gráficos, IA, uploads e demais tabelas operacionais continuam inexistentes nesta versão.
