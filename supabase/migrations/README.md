# Migrations da V1

As migrations são aplicadas manualmente, uma única vez, e em ordem numérica. Não altere uma migration que já tenha sido aplicada em ambiente compartilhado; crie uma nova apenas para corrigir um problema real.

1. `20260912190000_create_stores.sql` — unidades, enums, constraints, RLS e trigger.
2. `20260912233603_create_commercial_data.sql` — métricas, importações e erros de importação.
3. `20260915162000_create_action_plans.sql` — ações e tarefas.
4. `20260915203000_add_store_logos.sql` — `logo_path` e bucket privado de logos.
5. `20260916150000_create_checklists_and_audits.sql` — checklists, auditorias e snapshots.
6. `20260916170000_create_general_registries.sql` — responsáveis e categorias gerais.
7. `20260916180000_create_field_visits_and_agenda.sql` — tipos e visitas de campo.
8. `20260916190000_create_maintenance_requests.sql` — manutenção e histórico.
9. `20260916200000_create_documents_and_evidence.sql` — categorias, documentos, evidências e bucket privado `unit-documents`.
10. `20260916210000_create_suppliers.sql` — categorias, fornecedores e `maintenance_requests.supplier_id`.

As migrations de Storage mantêm buckets privados. Nunca use `service_role` no cliente. Para aplicar em ambiente controlado, revise o conteúdo, faça backup segundo o processo da organização e execute fora desta aplicação.
