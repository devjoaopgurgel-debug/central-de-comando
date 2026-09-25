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
  it("mantém primeiro acesso separado da recuperação de senha e sem segredo no client", () => {
    const confirm = read("app/auth/confirm/route.ts");
    const setupPage = read("app/(auth)/definir-senha/page.tsx");
    const setupForm = read("app/(auth)/definir-senha/setup-password-form.tsx");
    const setupAction = read("app/(auth)/definir-senha/actions.ts");
    const loginPage = read("app/(auth)/login/page.tsx");
    const recovery = read("app/(auth)/esqueci-senha/actions.ts");

    expect(confirm).toContain("verifyOtp");
    expect(confirm).toContain('type: "recovery"');
    expect(setupPage).toContain("password_initialized_at");
    expect(setupPage).toContain("Link expirado");
    expect(setupPage).toContain("Link inválido");
    expect(setupPage).toContain("Primeiro acesso já concluído");
    expect(setupAction).toContain(
      'redirect("/login?reason=first-access-complete", RedirectType.replace)',
    );
    expect(setupForm).not.toContain("router.replace");
    expect(setupForm).not.toContain("useEffect");
    expect(loginPage).toContain(
      "Senha definida com sucesso. Entre para acessar o NEXO.",
    );
    expect(recovery).toContain("resetPasswordForEmail");
    expect(recovery).toContain("/redefinir-senha");
    expect(`${setupPage}\n${setupForm}`).not.toContain("SUPABASE_SECRET_KEY");
  });
  it("usa usuário atual na reautenticação e não contém e-mail fixo", () => {
    const reauth = read("lib/supabase/reauthenticate.ts");
    const history = read("app/(protected)/historico/actions.ts");
    expect(reauth).toContain("email: input.email");
    expect(history).toContain("email: user.email");
    expect(`${reauth}\n${history}`).not.toContain("SUPABASE_RUBENS_EMAIL");
  });
});
