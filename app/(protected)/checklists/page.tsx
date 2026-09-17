import { Plus } from "lucide-react";
import Link from "next/link";
import { PageContainer } from "@/components/layout/page-container";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { listChecklistTemplates } from "@/services/audits/audits.service";
export default async function ChecklistsPage() {
  const result = await listChecklistTemplates();
  return (
    <PageContainer size="wide">
      <PageHeader
        actions={
          <Link
            className="rounded-control border-accent bg-accent inline-flex min-h-10 items-center gap-2 border px-4 text-sm font-semibold text-white"
            href="/checklists/novo"
          >
            <Plus className="size-4" />
            Novo checklist
          </Link>
        }
        description="Crie modelos reutilizáveis para padronizar as auditorias das unidades."
        eyebrow="Operação"
        title="Checklists"
      />
      {result.success && result.templates.length ? (
        <div className="mt-7 grid gap-3">
          {result.templates.map((template) => (
            <Link
              className="rounded-panel border-line bg-surface hover:bg-surface-subtle block border p-5"
              href={`/checklists/${template.id}`}
              key={template.id}
            >
              <div className="flex justify-between gap-3">
                <div>
                  <h2 className="font-bold">{template.name}</h2>
                  <p className="text-ink-muted mt-1 text-sm">
                    {template.category ?? "Sem categoria"} ·{" "}
                    {template.items.length} itens
                  </p>
                </div>
                <span
                  className={
                    template.is_active
                      ? "text-healthy text-xs font-bold"
                      : "text-ink-muted text-xs font-bold"
                  }
                >
                  {template.is_active ? "Ativo" : "Inativo"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <Card className="mt-7">
          <EmptyState
            action={
              <Link
                className="rounded-control bg-accent px-4 py-2 text-sm font-semibold text-white"
                href="/checklists/novo"
              >
                Novo checklist
              </Link>
            }
            description="Crie modelos de checklist para padronizar as auditorias das unidades."
            title="Nenhum checklist cadastrado."
          />
        </Card>
      )}
    </PageContainer>
  );
}
