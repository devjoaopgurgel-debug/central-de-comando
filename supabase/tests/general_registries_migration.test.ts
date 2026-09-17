import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const migration = readFileSync(
  fileURLToPath(
    new URL(
      "../migrations/20260916170000_create_general_registries.sql",
      import.meta.url,
    ),
  ),
  "utf8",
);

describe("migration de cadastros gerais", () => {
  it("cria categorias e responsáveis sem apagar valores históricos", () => {
    expect(migration).toContain("create table public.action_categories");
    expect(migration).toContain("create table public.checklist_categories");
    expect(migration).toContain("create table public.responsibles");
    expect(migration).toContain("is_active boolean not null default true");
    expect(migration).toContain("from public.action_plans");
    expect(migration).toContain("from public.checklist_templates");
    expect(migration).toContain("select distinct btrim(category)");
    expect(migration).toContain("on conflict (name) do nothing");
  });

  it("mantém o acesso apenas para usuários autenticados e permite inativação", () => {
    for (const table of [
      "action_categories",
      "checklist_categories",
      "responsibles",
    ]) {
      expect(migration).toContain(
        `alter table public.${table} enable row level security;`,
      );
      expect(migration).toContain(
        `create policy "Authenticated user updates ${table.replaceAll("_", " ")}" on public.${table} for update to authenticated`,
      );
    }
    expect(migration).toContain(
      "revoke all on table public.action_categories, public.checklist_categories, public.responsibles from anon, authenticated;",
    );
    expect(migration).toContain(
      "grant select, insert, update on table public.action_categories, public.checklist_categories, public.responsibles to authenticated;",
    );
    expect(migration).not.toContain("for delete to authenticated");
    expect(migration.match(/\(select auth\.uid\(\)\) is not null/g)).toHaveLength(12);
  });

  it("é transacional e não usa credencial administrativa", () => {
    expect(migration.trimStart().startsWith("begin;")).toBe(true);
    expect(migration.trimEnd().endsWith("commit;")).toBe(true);
    expect(migration).not.toContain("service_role");
  });
});
