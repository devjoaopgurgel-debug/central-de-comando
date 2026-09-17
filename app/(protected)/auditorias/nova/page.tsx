import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { createAuditAction } from "@/app/(protected)/auditorias/actions";
import { listChecklistTemplates } from "@/services/audits/audits.service";
import { listStores } from "@/services/stores/store.service";
import { activeNames, listResponsibles } from "@/services/registries/general-registries.service";
export default async function NewAuditPage({
  searchParams,
}: {
  searchParams: Promise<{ unidade?: string }>;
}) {
  const p = await searchParams;
  const [templates, stores, responsibles] = await Promise.all([
    listChecklistTemplates(true),
    listStores(),
    listResponsibles(),
  ]);
  const selected =
    stores.success &&
    stores.stores.some((s) => s.id === p.unidade && s.is_active)
      ? p.unidade
      : "";
  return (
    <PageContainer size="wide">
      <PageHeader
        description="Escolha uma unidade e um checklist ativo. Os itens serão copiados para preservar o histórico."
        eyebrow="Operação"
        title="Nova auditoria"
      />
      <datalist id="audit-responsibles">
        {responsibles.success ? activeNames(responsibles.records).map((name) => <option key={name} value={name} />) : null}
      </datalist>
      <form action={createAuditAction} className="mt-7 grid max-w-2xl gap-5">
        <label className="grid gap-1.5 text-xs font-semibold">
          Unidade
          <select
            className="rounded-control border-line min-h-10 border px-3 text-sm"
            defaultValue={selected}
            name="store_id"
            required
          >
            <option value="">Selecione</option>
            {stores.success
              ? stores.stores
                  .filter((s) => s.is_active)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} · {s.name}
                    </option>
                  ))
              : null}
          </select>
        </label>
        <label className="grid gap-1.5 text-xs font-semibold">
          Checklist
          <select
            className="rounded-control border-line min-h-10 border px-3 text-sm"
            name="checklist_template_id"
            required
          >
            <option value="">Selecione</option>
            {templates.success
              ? templates.templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))
              : null}
          </select>
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="grid gap-1.5 text-xs font-semibold">
            Data
            <input
              className="rounded-control border-line min-h-10 border px-3 text-sm"
              defaultValue={new Date().toISOString().slice(0, 10)}
              name="audit_date"
              required
              type="date"
            />
          </label>
          <label className="grid gap-1.5 text-xs font-semibold">
            Responsável
            <input
            className="rounded-control border-line min-h-10 border px-3 text-sm"
            defaultValue="Rubens"
            list="audit-responsibles"
              name="responsible_name"
              required
            />
          </label>
        </div>
        <label className="grid gap-1.5 text-xs font-semibold">
          Observação inicial
          <textarea
            className="rounded-control border-line min-h-24 border px-3 py-2 text-sm"
            name="notes"
          />
        </label>
        <button
          className="rounded-control bg-accent min-h-10 px-4 text-sm font-bold text-white"
          type="submit"
        >
          Criar auditoria
        </button>
      </form>
    </PageContainer>
  );
}
