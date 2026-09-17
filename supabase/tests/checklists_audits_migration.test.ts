import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const migration = readFileSync(
  fileURLToPath(
    new URL(
      "../migrations/20260916150000_create_checklists_and_audits.sql",
      import.meta.url,
    ),
  ),
  "utf8",
);

describe("migration de checklists e auditorias", () => {
  it("cria os snapshots e os estados operacionais exigidos", () => {
    expect(migration).toContain("create type public.audit_status");
    expect(migration).toContain(
      "'DRAFT', 'IN_PROGRESS', 'COMPLETED', 'CANCELED'",
    );
    expect(migration).toContain(
      "'COMPLIANT', 'NON_COMPLIANT', 'NOT_APPLICABLE'",
    );
    expect(migration).toContain("template_name_snapshot text not null");
    expect(migration).toContain("source_checklist_item_id uuid");
    expect(migration).toContain("on delete restrict");
    expect(migration).toContain(
      "sort_order integer not null check (sort_order >= 0)",
    );
    expect(migration).not.toContain(
      "unique (checklist_template_id, sort_order)",
    );
    expect(migration).toContain("unique (audit_id, sort_order)");
  });

  it("permite empates no template e normaliza o snapshot em posições únicas", () => {
    const templateItems = [
      { id: "b", sort_order: 1 },
      { id: "a", sort_order: 1 },
      { id: "c", sort_order: 4 },
    ];
    const snapshotItems = [...templateItems]
      .sort(
        (left, right) =>
          left.sort_order - right.sort_order || left.id.localeCompare(right.id),
      )
      .map((item, sort_order) => ({ ...item, sort_order }));

    expect(snapshotItems).toEqual([
      { id: "a", sort_order: 0 },
      { id: "b", sort_order: 1 },
      { id: "c", sort_order: 2 },
    ]);
    expect(migration).not.toContain(
      "unique (checklist_template_id, sort_order)",
    );
    expect(migration).toContain(
      "(row_number() over (order by item.sort_order, item.id) - 1)::integer,",
    );
    expect(migration).toContain("order by item.sort_order, item.id;");
    expect(migration).toContain("unique (audit_id, sort_order)");
  });

  it("mantém RLS, sem acesso anônimo nem delete de aplicação", () => {
    for (const table of [
      "checklist_templates",
      "checklist_template_items",
      "audits",
      "audit_items",
    ]) {
      expect(migration).toContain(
        `alter table public.${table} enable row level security;`,
      );
    }
    expect(migration).toContain(
      "revoke all on table public.checklist_templates, public.checklist_template_items, public.audits, public.audit_items from anon, authenticated;",
    );
    expect(migration).toContain(
      "grant select, insert, update on table public.checklist_templates, public.checklist_template_items, public.audits, public.audit_items to authenticated;",
    );
    expect(migration).not.toContain("for delete to authenticated");
    expect(
      migration.match(/\(select auth\.uid\(\)\) is not null/g),
    ).toHaveLength(16);
  });

  it("cria auditoria e snapshot de itens de modo atômico e sem service role", () => {
    expect(migration).toContain(
      "create function public.create_audit_with_snapshot(",
    );
    expect(migration).toContain("security invoker");
    expect(migration).toContain("if not found then");
    expect(migration).toContain("and template.is_active");
    expect(migration).toContain(
      "(row_number() over (order by item.sort_order, item.id) - 1)::integer,",
    );
    expect(migration).toContain(
      "raise exception 'O checklist precisa de ao menos um item';",
    );
    expect(migration).toContain(
      "revoke all on function public.create_audit_with_snapshot(uuid, uuid, date, text, text) from public, anon;",
    );
    expect(migration).toContain(
      "grant execute on function public.create_audit_with_snapshot(uuid, uuid, date, text, text) to authenticated;",
    );
    expect(migration).not.toContain("service_role");
  });
});
