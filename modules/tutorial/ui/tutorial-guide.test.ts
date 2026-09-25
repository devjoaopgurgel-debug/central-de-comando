import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const tutorial = readFileSync(
  fileURLToPath(new URL("./tutorial-guide.tsx", import.meta.url)),
  "utf8",
);

describe("tutorial", () => {
  it("mantém todas as áreas operacionais documentadas", () => {
    for (const label of [
      "Início / Dashboard",
      "Unidades",
      "Importações",
      "Indicadores",
      "Ranking",
      "Ações",
      "Checklists",
      "Auditorias",
      "Agenda",
      "Visitas",
      "Manutenção",
      "Documentos",
      "Fornecedores",
      "Cadastros Gerais",
      "Histórico",
      "Perfil",
      "Gestão de usuários",
    ]) {
      expect(tutorial).toContain(`label: "${label}"`);
    }
  });

  it("inclui propósito, quando usar, passos e links de ação", () => {
    expect(tutorial).toContain('title="Para que serve"');
    expect(tutorial).toContain('title="Quando usar"');
    expect(tutorial).toContain('title="Como usar"');
    expect(tutorial).toContain('title="Para onde o dado vai"');
    expect(tutorial).toContain('title="O que impacta em outras telas"');
    expect(tutorial).toContain("active.how.map");
    expect(tutorial).toContain("href={active.href}");
  });

  it("explica os termos comerciais e as regras de acesso e exclusão", () => {
    for (const text of [
      "TC significa Clientes atendidos",
      "TM significa Ticket Médio",
      "LY significa Venda do ano anterior",
      "Tipo de unidade",
      "Tipo de propriedade",
      "Use Inativar",
      "Use Excluir para fazer soft delete",
      "Use Restaurar",
      "Use Excluir permanentemente",
      "Somente ADMIN",
      "não existe cadastro público",
      "link de primeiro acesso",
    ]) {
      expect(tutorial).toContain(text);
    }
  });
});
