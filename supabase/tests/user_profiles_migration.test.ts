import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const migration = readFileSync(fileURLToPath(new URL("../migrations/20260918230000_create_user_profiles.sql", import.meta.url)), "utf8");

describe("migration de perfis de usuários", () => {
  it("cria perfis vinculados ao Auth e limita os papéis a ADMIN e USER", () => {
    expect(migration).toContain("user_id uuid primary key references auth.users(id) on delete cascade");
    expect(migration).toContain("role text not null default 'USER' check (role in ('ADMIN', 'USER'))");
    expect(migration).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
  });
  it("mantém RLS: usuário lê somente o próprio perfil e ADMIN pode listar", () => {
    expect(migration).toContain("alter table public.user_profiles enable row level security");
    expect(migration).toContain("revoke all on table public.user_profiles from anon, authenticated");
    expect(migration).toContain("grant select on table public.user_profiles to authenticated");
    expect(migration).toContain("using ((select auth.uid()) = user_id)");
    expect(migration).toContain("using ((select public.is_current_user_admin()))");
    expect(migration).not.toContain("for update");
    expect(migration).not.toContain("for insert");
  });
  it("protege o helper de autorização e não insere administradores versionados", () => {
    expect(migration).toContain("security definer");
    expect(migration).toContain("revoke all on function public.is_current_user_admin() from public");
    expect(migration).toContain("grant execute on function public.is_current_user_admin() to authenticated");
    expect(migration).not.toContain("values ('ADMIN')");
  });
});
