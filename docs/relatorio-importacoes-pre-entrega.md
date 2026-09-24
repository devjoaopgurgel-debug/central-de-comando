# Relatório de importações antes da entrega

Status da coleta: **não executada**.

Esta etapa foi feita sem consultar o Supabase remoto, conforme a restrição
expressa de não executar SQL remoto. Por isso, este arquivo não inventa uma
lista de importações, métricas, unidades ou classificações de dados de QA.

Quando uma leitura autorizada for solicitada, o relatório deverá relacionar,
para cada importação existente:

- arquivo, data, situação e quantidade de linhas;
- métricas vinculadas e unidades envolvidas;
- indícios objetivos de dados de QA/teste;
- se foi criada antes da migration de trilha de reversão.

Regra já preparada pela migration local `20260918220000_add_import_reversal_tracking.sql`:

- importações existentes antes da aplicação recebem `reversal_tracking_complete = false`;
- elas podem ser movidas para a Lixeira, mas não podem reverter métricas
  automaticamente em uma exclusão permanente;
- importações novas somente se tornam elegíveis depois que cada alteração de
  métrica tiver snapshots `before_data` e `after_data` completos.
