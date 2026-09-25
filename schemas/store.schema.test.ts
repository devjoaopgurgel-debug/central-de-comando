import { describe, expect, it } from "vitest";

import { storeFormSchema } from "@/schemas/store.schema";

const validStoreForm = {
  address: "Rua de Teste, 100",
  city: "Cidade de Teste",
  code: "UND-41",
  employees_count: "12",
  is_active: "on",
  manager_name: "Pessoa Gestora",
  name: "Unidade de Teste",
  opening_date: "2026-04-10",
  ownership_type: "OWNED",
  state: "ce",
  status: "ACTIVE",
  unit_type: "STREET",
};

describe("storeFormSchema", () => {
  it("normaliza código e UF e converte os campos do formulário", () => {
    const result = storeFormSchema.parse(validStoreForm);

    expect(result).toMatchObject({
      code: "UND-41",
      employees_count: 12,
      is_active: true,
      state: "CE",
    });
  });

  it("rejeita código fora do formato", () => {
    const result = storeFormSchema.safeParse({
      ...validStoreForm,
      code: "UNIDADE-41",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.code).toBeDefined();
    }
  });

  it("aceita tipos administrados em Cadastros Gerais", () => {
    const result = storeFormSchema.parse({
      ...validStoreForm,
      ownership_type: "Alugada",
      unit_type: "Loja de aeroporto",
    });

    expect(result).toMatchObject({
      ownership_type: "Alugada",
      unit_type: "Loja de aeroporto",
    });
  });

  it("rejeita campos obrigatórios vazios", () => {
    const result = storeFormSchema.safeParse({
      ...validStoreForm,
      employees_count: "",
      name: "",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;
      expect(errors.name).toContain("Informe o nome da unidade.");
      expect(errors.employees_count).toBeDefined();
    }
  });

  it("rejeita uma data inexistente", () => {
    expect(
      storeFormSchema.safeParse({
        ...validStoreForm,
        opening_date: "2026-02-30",
      }).success,
    ).toBe(false);
  });
});
