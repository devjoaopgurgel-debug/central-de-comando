import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { getApplicationUrl } from "@/config/application-url";

describe("URL pública da aplicação", () => {
  it("usa localhost somente no desenvolvimento local sem configuração", () => {
    expect(getApplicationUrl({})).toBe("http://localhost:3000");
    expect(
      getApplicationUrl({ NEXT_PUBLIC_APP_URL: "http://localhost:3000/" }),
    ).toBe("http://localhost:3000");
  });

  it("usa a URL configurada explicitamente em produção", () => {
    expect(
      getApplicationUrl({
        NEXT_PUBLIC_APP_URL: "https://nexorubens.vercel.app/",
        VERCEL_ENV: "production",
      }),
    ).toBe("https://nexorubens.vercel.app");
  });

  it("usa o domínio de produção fornecido pela Vercel e nunca retorna localhost", () => {
    const applicationUrl = getApplicationUrl({
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      VERCEL_ENV: "production",
      VERCEL_PROJECT_PRODUCTION_URL: "nexorubens.vercel.app",
    });

    expect(applicationUrl).toBe("https://nexorubens.vercel.app");
    expect(applicationUrl).not.toContain("localhost");
  });

  it("usa a URL específica do deployment em Preview", () => {
    expect(
      getApplicationUrl({
        NEXT_PUBLIC_APP_URL: "https://nexorubens.vercel.app",
        VERCEL_ENV: "preview",
        VERCEL_URL: "nexorubens-git-ajuste-rede-rubens.vercel.app",
      }),
    ).toBe("https://nexorubens-git-ajuste-rede-rubens.vercel.app");
  });

  it("falha de forma segura se uma produção não tiver URL pública válida", () => {
    expect(() =>
      getApplicationUrl({
        NEXT_PUBLIC_APP_URL: "http://localhost:3000",
        VERCEL_ENV: "production",
      }),
    ).toThrow("URL pública de produção ausente");
  });
});
