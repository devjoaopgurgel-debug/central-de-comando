import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const migrationPath = fileURLToPath(
  new URL(
    "../migrations/20260912233603_create_commercial_data.sql",
    import.meta.url,
  ),
);
const migration = readFileSync(migrationPath, "utf8");

describe("migration comercial", () => {
  it("cria os fatos diários e os lotes sem operação destrutiva", () => {
    expect(migration).toContain("create table public.commercial_metrics");
    expect(migration).toContain("create table public.data_imports");
    expect(migration).toContain("create table public.data_import_errors");
    expect(migration).not.toMatch(/\bdrop\b/i);
  });

  it("define precisão, nulabilidade e unicidade do contrato comercial", () => {
    expect(migration).toMatch(/metric_date date not null/i);
    expect(migration).toMatch(/revenue numeric\(14, 2\) not null/i);
    expect(migration).toMatch(/target_revenue numeric\(14, 2\)(?! not null)/i);
    expect(migration).toMatch(/transaction_count integer/i);
    expect(migration).toMatch(/unique \(store_id, metric_date\)/i);
  });

  it("protege unidade e lote com FKs e constraints não negativas", () => {
    expect(migration).toMatch(
      /store_id uuid not null references public\.stores\(id\) on delete restrict/i,
    );
    expect(migration).toMatch(
      /data_import_id uuid references public\.data_imports\(id\) on delete restrict/i,
    );
    expect(migration).toMatch(/check \(revenue >= 0\)/i);
    expect(migration).toMatch(/check \(transaction_count >= 0\)/i);
  });

  it("reutiliza o trigger existente e evita índice redundante de store_id", () => {
    expect(migration).toContain("execute function public.set_updated_at()");
    expect(migration).toContain("commercial_metrics_metric_date_idx");
    expect(migration).not.toMatch(
      /create index commercial_metrics_store_id_idx/i,
    );
  });

  it("habilita RLS, restringe anon e não concede delete", () => {
    expect(migration).toContain(
      "alter table public.commercial_metrics enable row level security",
    );
    expect(migration).toContain(
      "revoke all on table public.commercial_metrics from anon, authenticated",
    );
    expect(migration).toContain(
      "grant select, insert, update on table public.commercial_metrics to authenticated",
    );
    expect(migration).not.toMatch(/grant[^;]*delete[^;]*commercial_metrics/i);
  });
});
