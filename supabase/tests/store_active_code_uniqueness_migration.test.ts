import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const migration = readFileSync(
  fileURLToPath(
    new URL(
      "../migrations/20260925185428_fix_active_store_code_uniqueness.sql",
      import.meta.url,
    ),
  ),
  "utf8",
).toLowerCase();

const actionSource = readFileSync(
  fileURLToPath(new URL("../../app/(protected)/unidades/actions.ts", import.meta.url)),
  "utf8",
);

describe("unicidade operacional do código de unidade", () => {
  it("substitui a UNIQUE global por um índice único apenas para unidades ativas", () => {
    expect(migration).toContain("drop constraint if exists stores_code_key");
    expect(migration).toContain("create unique index if not exists stores_active_code_unique_idx");
    expect(migration).toContain("on public.stores (code)");
    expect(migration).toContain("where deleted_at is null");
  });

  it("mantém a alteração atômica", () => {
    expect(migration.trimStart().startsWith("begin;")).toBe(true);
    expect(migration.trimEnd().endsWith("commit;")).toBe(true);
  });

  it("não bloqueia no servidor um código usado somente por unidade excluída", () => {
    expect(actionSource).not.toContain("hasDeletedStoreCode");
    expect(actionSource).not.toContain("Já existe uma unidade excluída com este código");
    expect(actionSource).toContain("Já existe uma unidade com este código.");
  });

  it("preserva o histórico da unidade antiga sem restauração ou sobrescrita", () => {
    expect(migration).not.toMatch(/delete\s+from\s+public\.stores/);
    expect(migration).not.toMatch(/update\s+public\.stores/);
    expect(migration).not.toContain("deleted_at = null");
  });
});



