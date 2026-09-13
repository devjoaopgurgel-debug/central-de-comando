# Roadmap

Este documento organiza possibilidades futuras. A fundação, autenticação e gestão cadastral de unidades estão implementadas. A ordem posterior deve ser validada a partir de impacto, qualidade dos dados e frequência das decisões.

## Fase 0 — Fundação técnica (implementada)

- Next.js, TypeScript strict e Tailwind;
- arquitetura modular inicial;
- clients Supabase browser/server;
- validação de ambiente;
- identidade visual, design tokens e componentes base;
- qualidade automatizada e documentação.

## Fase 1 — Acesso e cadastro de unidades (implementada)

- autenticação por e-mail e senha, sessão, proteção e logout;
- lista com busca e filtros;
- estado vazio sem dependência de seed;
- criação, detalhe, edição e exclusão confirmada;
- validação, feedback e tratamento de registros inexistentes;
- operações autenticadas sob o RLS existente.

## Fase 2 — Núcleo de decisão (planejada)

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

- estoque e rupturas;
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
