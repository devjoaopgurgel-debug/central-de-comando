import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const migration = readFileSync(fileURLToPath(new URL("../migrations/20260918240000_add_user_password_initialization.sql", import.meta.url)), "utf8");
describe("status de primeiro acesso", () => {
  it("adiciona estado persistido sem alterar a migration de perfis existente", () => {
    expect(migration).toContain("add column password_initialized_at timestamptz null");
    expect(migration).toMatch(/^begin;/);
    expect(migration).toMatch(/commit;\s*$/);
  });

  it("marca como ativo somente perfil antigo que já tem senha no Auth", () => {
    expect(migration).toContain("update public.user_profiles p");
    expect(migration).toContain("set password_initialized_at = p.created_at");
    expect(migration).toContain("from auth.users u");
    expect(migration).toContain("u.id = p.user_id");
    expect(migration).toContain("u.encrypted_password is not null");
    expect(migration).toContain("u.encrypted_password <> ''");
  });

  it("mantém sem timestamp o usuário antigo sem senha e o novo USER", () => {
    const backfill = migration.match(/update public\.user_profiles p[\s\S]+?;/)?.[0] ?? "";
    expect(backfill).toContain("where p.password_initialized_at is null");
    expect(backfill).not.toContain("where p.password_initialized_at is null;\n\ncommit");
    expect(backfill).toContain("and exists");
  });
});
