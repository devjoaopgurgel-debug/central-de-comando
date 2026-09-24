import Link from "next/link";
import { notFound } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { toggleChecklistAction } from "@/app/(protected)/checklists/actions";
import { getChecklistTemplate } from "@/services/audits/audits.service";
import { RecordDeleteDialog } from "@/modules/history/ui/record-delete-dialog";
export default async function ChecklistPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getChecklistTemplate(id);
  if (!result.success) notFound();
  const t = result.template;
  return (
    <PageContainer size="wide">
      <PageHeader
        actions={
          <>
            <form action={toggleChecklistAction.bind(null, t.id, !t.is_active)}>
              <button
                className="rounded-control border-line min-h-9 border px-3 text-xs font-bold"
                type="submit"
              >
                {t.is_active ? "Inativar" : "Ativar"}
              </button>
            </form>
            <Link
              className="rounded-control border-line min-h-9 border px-3 text-xs font-bold"
              href={`/checklists/${t.id}/editar`}
            >
              Editar
            </Link>
            <RecordDeleteDialog entityType="checklist_template" id={t.id} name={t.name} />
          </>
        }
        description={t.description ?? "Sem descrição."}
        eyebrow={t.category ?? "Checklist"}
        title={t.name}
      />
      <Card className="mt-7 overflow-hidden">
        <ol className="divide-line divide-y">
          {t.items.map((item, index) => (
            <li className="p-4" key={item.id}>
              <p className="font-bold">
                {index + 1}. {item.title}
                {item.is_required ? " *" : ""}
              </p>
              {item.description ? (
                <p className="text-ink-muted mt-1 text-sm">
                  {item.description}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      </Card>
    </PageContainer>
  );
}
