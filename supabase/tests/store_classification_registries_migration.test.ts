import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const migration = readFileSync(
  fileURLToPath(
    new URL(
      "../migrations/20260925185731_create_store_classification_registries.sql",
      import.meta.url,
    ),
  ),
  "utf8",
).toLowerCase();

describe("cadastros de tipo da unidade", () => {
  it("cria os dois cadastros com ativação e soft delete", () => {
    for (const table of ["store_unit_types", "store_property_types"]) {
      expect(migration).toContain(`create table public.${table}`);
      expect(migration).toContain(`alter table public.${table} enable row level security`);
      expect(migration).toContain(`on public.${table} (lower(btrim(name)))`);
      expect(migration).toContain("where deleted_at is null");
    }
    expect(migration).toContain("is_active boolean not null default true");
    expect(migration).toContain("deleted_at timestamptz");
  });

  it("converte os enums em textos legíveis e preserva todos os valores existentes", () => {
    expect(migration).toContain("alter column unit_type type text");
    expect(migration).toContain("when 'street' then 'rua'");
    expect(migration).toContain("when 'mall' then 'shopping'");
    expect(migration).toContain("when 'express' then 'express'");
    expect(migration).toContain("alter column ownership_type type text");
    expect(migration).toContain("when 'owned' then 'própria'");
    expect(migration).toContain("when 'franchised' then 'franqueada'");
    expect(migration).toContain("select distinct btrim(unit_type)");
    expect(migration).toContain("select distinct btrim(ownership_type)");
    expect(migration).not.toMatch(/delete\s+from\s+public\.stores/);
  });

  it("integra os tipos ao Histórico, restauração e exclusão protegida", () => {
    for (const entity of ["store_unit_type", "store_property_type"]) {
      expect(migration).toContain(`'${entity}'`);
      expect(migration).toContain(`when '${entity}' then`);
      expect(migration).toContain(`select '${entity}', id, name, null, deleted_at`);
    }
    expect(migration).toContain("create trigger store_unit_types_history");
    expect(migration).toContain("create trigger store_property_types_history");
    expect(migration).toContain("create or replace function public.soft_delete_record");
    expect(migration).toContain("create or replace function public.restore_soft_deleted_record");
    expect(migration).toContain("grant execute on function public.permanently_delete_soft_deleted_records(jsonb, uuid) to service_role");
    expect(migration).not.toContain("grant execute on function public.permanently_delete_soft_deleted_records(jsonb, uuid) to authenticated");
  });

  it("é atômica e não concede delete físico ao usuário autenticado", () => {
    expect(migration.trimStart().startsWith("begin;")).toBe(true);
    expect(migration.trimEnd().endsWith("commit;")).toBe(true);
    expect(migration).toContain("grant select, insert, update on table public.store_unit_types, public.store_property_types to authenticated");
    expect(migration).not.toContain("grant select, insert, update, delete on table public.store_unit_types");
  });
});

