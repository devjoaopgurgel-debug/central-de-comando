# Arquitetura de produto

## Visão

A Central de Comando é o espaço de trabalho operacional de Rubens para entender a rede, escolher o que merece atenção e acompanhar uma decisão até seu resultado. O produto não deve ser um repositório de telas ou dados: cada informação relevante precisa conduzir a contexto, responsável, prazo, evidência e verificação.

A pergunta orientadora é:

> O que precisa da minha atenção agora, por quê e qual é o próximo passo?

O produto permanece single-user. Rubens é o único usuário autenticado e possui acesso completo. Gerentes, responsáveis, prestadores e colaboradores são informações do negócio, não identidades de acesso. Não há necessidade prevista de RBAC, convites, workspaces, organizações ou permissões por unidade.

## Referência SULTS

O SULTS foi considerado somente como referência funcional de gestão de redes: operação organizada por unidade, checklists aplicáveis em campo, identificação de não conformidades, planos de ação com responsável e prazo, evidências, validação e acompanhamento consolidado. As páginas oficiais de [checklist para filiais](https://www.sults.com.br/produtos/checklist/checklist-para-filiais) e [planos de ação](https://www.sults.com.br/blog/plano-de-acao/) ajudam a confirmar a utilidade desse ciclo.

Não estamos copiando o SULTS. Não serão reproduzidos código, marca, textos, identidade, navegação, telas, ícones, layout ou estrutura proprietária. A Central de Comando terá domínio, arquitetura, linguagem e experiência próprios, adequados à operação de Rubens.

## Princípios de produto

1. **Unidade como contexto:** quando um fato pertence a uma loja, `store_id` deve conectá-lo à unidade.
2. **Decisão antes de decoração:** indicadores e rankings precisam explicar prioridade ou apoiar uma ação.
3. **Rastreabilidade:** um problema importante não termina em texto solto; ele pode originar não conformidade, plano, tarefa, evidência e validação.
4. **Histórico preservado:** eventos concluídos não desaparecem quando regras ou cadastros mudam.
5. **Progressive disclosure:** visão geral resume; a visão 360° contextualiza; o detalhe apresenta o histórico completo.
6. **Confirmação antes de persistir:** especialmente em importações, Rubens visualiza e confirma antes da gravação.
7. **Estados derivados quando possível:** atraso, tempo de resolução, atingimento e semáforo devem ser calculados a partir de fatos e regras versionadas.
8. **Simplicidade proporcional:** monólito modular, PostgreSQL relacional e integrações somente quando houver necessidade comprovada.

## PDCA como ciclo operacional

| Etapa     | Na Central de Comando                                           | Saída esperada                               |
| --------- | --------------------------------------------------------------- | -------------------------------------------- |
| Planejar  | metas, prioridades, visitas, auditorias e planos                | objetivo, escopo, responsável e prazo claros |
| Executar  | tarefas, correções, manutenção e atividades de campo            | trabalho realizado e registrado              |
| Verificar | indicadores, checklists, auditorias, ranking e validação        | desvio ou resultado comprovado               |
| Agir      | corrigir causa, cobrar pendência, validar eficácia e padronizar | problema encerrado ou novo ciclo iniciado    |

O PDCA é uma orientação de fluxo, não uma taxonomia obrigatória de telas. Um plano só deve ser considerado eficaz após verificação do resultado; concluir uma tarefa não equivale automaticamente a resolver o problema que a originou.

## Unidade como centro operacional

A página da unidade deve evoluir para uma visão 360° composta por resumos progressivos:

- cadastro e estado cadastral;
- indicadores e histórico comercial;
- auditorias e aplicações de checklist;
- não conformidades abertas e recorrentes;
- planos de ação e tarefas;
- visitas;
- manutenções e chamados;
- documentos e evidências;
- timeline operacional.

Nem todo registro precisa de `store_id`. Modelos de checklist e documentos corporativos, por exemplo, podem pertencer à rede. Quando houver contexto de unidade, porém, o vínculo deve ser relacional e obrigatório sempre que a regra de negócio permitir.

## Módulos e responsabilidades

| Módulo                 | Responsabilidade                                     | Resultado para Rubens                              |
| ---------------------- | ---------------------------------------------------- | -------------------------------------------------- |
| Visão Geral            | resumir sinais e prioridades derivados               | saber onde começar                                 |
| Unidades               | manter cadastro e abrir a visão 360°                 | acessar todo o contexto de uma loja                |
| Importações            | validar e confirmar lotes externos                   | trazer dados com segurança e rastreabilidade       |
| Indicadores            | consolidar fatos comerciais por período              | entender desempenho e tendência                    |
| Checklists             | definir padrões versionados e registrar aplicações   | verificar execução de padrões                      |
| Auditorias             | formalizar avaliações e achados                      | manter histórico comparável                        |
| Não conformidades      | tratar desvios estruturados                          | impedir que problemas fiquem em observações soltas |
| Planos de ação         | organizar correção, responsável, prazo e validação   | conduzir o problema até resultado                  |
| Tarefas                | decompor execução em trabalho acompanhável           | controlar pendências diárias                       |
| Visitas                | registrar contexto e decisões de campo               | alimentar a história da unidade                    |
| Manutenção             | acompanhar problema, chamado, prazo, custo e solução | priorizar riscos de estrutura                      |
| Agenda                 | agregar compromissos e vencimentos                   | enxergar o calendário operacional                  |
| Documentos             | organizar conteúdo corporativo ou por unidade        | localizar a versão e o contexto corretos           |
| Relatórios             | extrair visões estruturadas                          | compartilhar e analisar resultados                 |
| Central de Prioridades | combinar sinais acionáveis                           | ordenar o que deve ser resolvido primeiro          |
| Assistente IA          | consultar dados estruturados com fontes              | acelerar análise sem substituir o domínio          |

A sidebar só recebe um item quando o respectivo módulo possui fluxo útil e dados reais. Subáreas que apenas complementam uma unidade podem começar dentro da visão 360°, sem ganhar navegação global prematuramente.

## Fluxos operacionais principais

### Dados comerciais

```text
Arquivo selecionado
  → parser em memória
  → mapeamento de colunas
  → normalização
  → validação por linha
  → preview com erros e impacto
  → confirmação explícita
  → transação de persistência
  → lote imutável no histórico
  → métricas canônicas por unidade e dia
  → indicadores, comparações e ranking
```

Selecionar um arquivo nunca grava métricas. Antes da confirmação, os dados são temporários. Após confirmar, a persistência do lote e das métricas deve ser atômica ou falhar por inteiro, salvo se a UX futura definir explicitamente importação parcial.

O contrato comercial inicial admite importação parcial somente após o preview informar quantas linhas serão inseridas, atualizadas e rejeitadas e Rubens confirmar essa consequência. Nesse caso, métricas válidas, erros por linha e contadores do lote precisam ser confirmados na mesma transação, produzindo `COMPLETED_WITH_ERRORS`. Sem essa confirmação explícita, qualquer erro impede a persistência.

Os fatos comerciais usam BRL e uma linha por unidade/data em `America/Fortaleza`. Meta, LY, ticket, TC e venda de produtos podem estar ausentes; zero não substitui `NULL`. LY e ticket diário são preservados como fornecidos pela origem, enquanto agregações futuras serão calculadas a partir dos fatos diários.

### Verificação e correção

```text
Unidade
  → visita ou auditoria
  → aplicação de checklist versionado
  → resposta não conforme
  → não conformidade
  → plano de ação
  → tarefas
  → evidências
  → validação de eficácia
  → resultado
  → histórico da unidade
```

Uma auditoria pode existir sem visita e uma visita pode existir sem auditoria. Um checklist aplicado pode estar ligado a ambos quando fizer sentido. A não conformidade aponta para a resposta que a originou, preservando o critério avaliado e a rastreabilidade.

### Manutenção

```text
Unidade
  → problema observado
  → chamado
  → prioridade e prazo esperado
  → responsável ou prestador
  → execução e evidências
  → solução
  → encerramento
  → tempo de resolução derivado
```

### Prioridade diária

```text
alertas comerciais
+ não conformidades abertas
+ planos e tarefas vencidos
+ auditorias críticas
+ manutenção crítica
  → regras transparentes e versionadas
  → fila priorizada com motivo
```

A Central de Prioridades deve ser inicialmente uma projeção dos módulos de origem. Não deve duplicar cada pendência em uma nova tabela nem criar um motor de regras genérico antes de existirem dados suficientes.

## Dependências entre módulos

Legenda: **obrigatória** significa que o módulo não entrega valor consistente sem a dependência; **opcional** significa que o vínculo melhora o contexto, mas não bloqueia o primeiro recorte.

| Módulo                 | Dependência                                    | Natureza                        | Motivo                                     |
| ---------------------- | ---------------------------------------------- | ------------------------------- | ------------------------------------------ |
| Métricas comerciais    | Unidades                                       | obrigatória                     | cada fato pertence a uma unidade e data    |
| Importações comerciais | Unidades e métricas                            | obrigatória                     | valida códigos e persiste fatos canônicos  |
| Indicadores            | Métricas                                       | obrigatória                     | são agregações de fatos                    |
| Dashboard              | Indicadores                                    | obrigatória                     | resume resultados reais                    |
| Ranking comercial      | Indicadores                                    | obrigatória                     | comparação precisa de critérios e períodos |
| Template de checklist  | nenhuma unidade                                | independente                    | é uma definição reutilizável da rede       |
| Aplicação de checklist | Unidade e versão do template                   | obrigatória                     | preserva contexto e regra aplicada         |
| Auditoria              | Unidade                                        | obrigatória                     | avaliação pertence a uma unidade           |
| Auditoria              | Checklist ou visita                            | opcional                        | formaliza roteiro e contexto de campo      |
| Não conformidade       | Auditoria/resposta                             | obrigatória no fluxo auditado   | preserva o achado que a originou           |
| Plano de ação          | Unidade                                        | obrigatória no primeiro recorte | mantém foco operacional                    |
| Plano de ação          | Não conformidade, visita, alerta ou manutenção | opcional                        | permite origem manual ou rastreada         |
| Tarefa                 | Unidade                                        | obrigatória no primeiro recorte | permite visão diária e por loja            |
| Tarefa                 | Plano, visita, auditoria ou manutenção         | opcional                        | representa decomposição ou origem          |
| Visita                 | Unidade                                        | obrigatória                     | alimenta a história da loja                |
| Manutenção             | Unidade                                        | obrigatória                     | chamado está ligado ao local afetado       |
| Evidência/arquivo      | entidade proprietária                          | obrigatória                     | arquivo não pode ficar órfão               |
| Agenda                 | entidades com data e evento manual             | obrigatória                     | agrega, sem duplicar, os compromissos      |
| Timeline               | módulos operacionais                           | obrigatória                     | é uma projeção cronológica das fontes      |
| Relatórios             | módulos estruturados                           | obrigatória                     | não devem extrair texto desestruturado     |
| Score geral            | métricas e módulos maduros                     | obrigatória                     | fórmula só existe com dimensões confiáveis |
| Central de Prioridades | alertas e workflows maduros                    | obrigatória                     | prioridade depende de fatos acionáveis     |
| Assistente IA          | dados estruturados, histórico e fontes         | obrigatória                     | respostas precisam ser rastreáveis         |

## Decisões transversais

### Diagnóstico não é uma tabela universal no início

Diagnóstico é uma etapa entre sinal e decisão. Cada domínio registra sua forma concreta: alerta comercial, não conformidade, achado de visita ou chamado de manutenção. Uma entidade genérica de `findings` só deve surgir se padrões reais repetidos justificarem a abstração.

### Prioridade compartilhada, status específico

`LOW`, `MEDIUM`, `HIGH` e `CRITICAL` formam um vocabulário comum para planos, tarefas e manutenção. Status devem permanecer específicos por workflow, porque “concluído” e “cancelado” podem ter regras diferentes em cada módulo.

`OVERDUE` não deve ser persistido: é derivado quando o item não está encerrado e o prazo já passou.

### Semáforo e score são derivados

O `stores.status` atual é um status operacional informado manualmente. Ele não deve ser confundido com a futura saúde calculada da unidade. Semáforo, score geral e dimensões devem ser projeções baseadas em regras versionadas e período explícito; o resultado pode ser materializado futuramente por desempenho, sem virar a fonte primária.

### Agenda como agregação híbrida

Recomenda-se combinar:

- datas já existentes em visitas, auditorias, tarefas, planos e chamados; e
- uma tabela pequena apenas para compromissos manuais que não pertencem a outro módulo.

A agenda é uma leitura agregada, não uma cópia de todos os eventos. Isso evita divergência entre o prazo de uma tarefa e um evento duplicado no calendário.

### Arquivos e evidências

Recomenda-se uma entidade comum `attachments` para metadados de arquivos no Supabase Storage, com vínculo relacional a um único proprietário. “Evidência” é o papel de um arquivo ou registro dentro de um processo; nem toda evidência precisa ser uma foto, e nem todo anexo comprova algo. Se a validação de eficácia exigir submissões e decisões próprias, uma entidade `evidence_submissions` pode ser adicionada no módulo de planos sem duplicar o armazenamento físico.

Nenhum bucket será criado antes da fase que implementar arquivos.

### Timeline como read model

A timeline da unidade deve ser construída pela união ordenada de fatos dos módulos e de seus históricos de status. Não se copia uma auditoria ou um chamado para uma tabela de timeline. Uma view SQL ou consulta de aplicação pode surgir quando houver pelo menos três fontes reais e requisitos claros de paginação.

## Experiência de Rubens

### Visão Geral

Mostra poucos grupos: prioridades, saúde comercial, pendências e agenda próxima. Cada item explica o motivo e leva ao contexto. Não exibe métricas sem fonte ou cartões decorativos.

### Unidade 360°

Começa com identidade, sinais atuais e pendências. Seções detalhadas aparecem sob demanda e levam aos históricos completos. Um alerta comercial pode abrir o período, a comparação e o plano relacionado sem exigir navegação por módulos desconectados.

### Detalhe operacional

Auditoria, plano, tarefa ou chamado apresenta origem, estado, prazo, evidência, transições e resultado. A ação primária corresponde ao próximo passo válido do ciclo, não a uma lista indiscriminada de botões.

## Arquitetura técnica de evolução

O sistema continua um monólito modular no Next.js:

```text
app/<rota>
  → modules/<domínio>/ui
  → modules/<domínio>/application
  → modules/<domínio>/domain
  → services/<domínio>
  → lib/supabase
```

Cada novo módulo deve incluir apenas as camadas necessárias. Regras de cálculo e transição ficam em funções de domínio/aplicação testáveis; consultas e persistência Supabase permanecem em serviços server-only; Server Actions validam entrada, sessão e resultado esperado.

Não são necessários microserviços, event bus, Kafka, permission engine ou fila externa. Jobs assíncronos só devem ser introduzidos quando importações, relatórios ou análise realmente ultrapassarem o tempo seguro de uma requisição.

## Critérios para abrir um módulo

Antes de implementar, o prompt da fase deve definir:

1. decisão que o módulo melhora;
2. fonte, granularidade e responsável pelos dados;
3. estados e transições válidas;
4. vínculo com unidade e outras origens;
5. política de correção, arquivamento e retenção;
6. regras derivadas e sua versão;
7. empty, loading, erro e recuperação;
8. consultas e índices esperados;
9. migration preparada, nunca aplicada pelo Codex;
10. critério observável de conclusão.
