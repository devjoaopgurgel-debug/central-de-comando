import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const migration = readFileSync(
  fileURLToPath(
    new URL(
      "../migrations/20260915203000_add_store_logos.sql",
      import.meta.url,
    ),
  ),
  "utf8",
);

describe("migration de logos das unidades", () => {
  it("mantém bucket privado, limites no Storage e integridade de logo_path", () => {
    expect(migration).toContain("false,");
    expect(migration).toContain("5242880,");
    expect(migration).toContain(
      "array['image/png', 'image/jpeg', 'image/webp']",
    );
    expect(migration).toContain("stores_logo_path_matches_store");
  });

  it("restringe todos os verbos a um objeto de logo com prefixo de unidade válido", () => {
    for (const verb of ["select", "insert", "update", "delete"]) {
      expect(migration).toContain(`for ${verb}`);
    }
    expect(
      migration.match(/\(storage\.foldername\(name\)\)\[1\]/g),
    ).toHaveLength(5);
    expect(migration.match(/storage\.filename\(name\)/g)).toHaveLength(5);
    expect(
      migration.match(/\(select auth\.uid\(\)\) is not null/g),
    ).toHaveLength(5);
  });
});
