import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const read = (path: string) => readFileSync(resolve(root, path), "utf8");

describe("fluxos de conta sem cadastro público", () => {
  it("mantém login apenas com entrada e recuperação", () => {
    const login = read("app/(auth)/login/login-form.tsx");
    expect(login).toContain("Esqueci minha senha");
    expect(login).not.toMatch(/cadastre-se|criar conta|signUp/i);
  });
  it("mantém segredo somente no cliente server-only e usa convite administrativo", () => {
    const secret = read("lib/supabase/secret.ts");
    const service = read("services/auth/user-profiles.service.ts");
    expect(secret).toContain('import "server-only"');
    expect(secret).toContain("process.env.SUPABASE_SECRET_KEY");
    expect(secret).not.toContain("NEXT_PUBLIC_SUPABASE_SECRET_KEY");
    expect(service).toContain("createUser");
    expect(service).toContain("generateLink");
    expect(service).not.toContain("inviteUserByEmail");
    expect(service).not.toContain("console.log");
    expect(service).toContain('role: "USER"');
  });
  it("usa usuário atual na reautenticação e não contém e-mail fixo", () => {
    const reauth = read("lib/supabase/reauthenticate.ts");
    const history = read("app/(protected)/historico/actions.ts");
    expect(reauth).toContain("email: input.email");
    expect(history).toContain("email: user.email");
    expect(`${reauth}\n${history}`).not.toContain("SUPABASE_RUBENS_EMAIL");
  });
});
