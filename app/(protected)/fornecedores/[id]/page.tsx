import Link from "next/link";
import { notFound } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { formatCnpj } from "@/modules/suppliers/domain/supplier";
import { setSupplierActiveAction } from "@/app/(protected)/fornecedores/actions";
import { getSupplier } from "@/services/suppliers/suppliers.service";
import { RecordDeleteDialog } from "@/modules/history/ui/record-delete-dialog";
type MaintenanceUse = {
  id: string;
  title: string;
  status: string;
  stores: { code: string; name: string };
};
export default async function SupplierDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const r = await getSupplier(id);
  if (!r.success) notFound();
  const s = r.item;
  return (
    <PageContainer>
      <PageHeader
        eyebrow={s.supplier_category_name_snapshot ?? "Sem categoria"}
        title={s.name}
        description={s.is_active ? "Fornecedor ativo" : "Fornecedor inativo"}
        actions={
          <>
            <Link
              className="rounded-control border-line border px-3 py-2 text-sm"
              href={`/fornecedores/${id}/editar`}
            >
              Editar
            </Link>
            <form action={setSupplierActiveAction.bind(null, id, !s.is_active)}>
              <button className="text-primary px-3 py-2 text-sm">
                {s.is_active ? "Inativar" : "Reativar"}
              </button>
            </form>
            <RecordDeleteDialog entityType="supplier" id={id} name={s.name} />
          </>
        }
      />
      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <Section
          title="Contato"
          values={[s.contact_name, s.phone, s.whatsapp, s.email]}
        />
        <Section
          title="Dados cadastrais"
          values={[s.legal_name, formatCnpj(s.cnpj)]}
        />
        <Section
          title="Localização"
          values={[
            s.address,
            s.city && s.state ? `${s.city}/${s.state}` : null,
          ]}
        />
        <Section title="Observações" values={[s.notes]} />
      </div>
      <section className="mt-7">
        <h2 className="font-bold">Uso na rede</h2>
        <p className="text-ink-muted text-sm">
          {r.maintenance.length} ocorrência(s) recente(s) de manutenção.
        </p>
        {(r.maintenance as MaintenanceUse[]).map((m) => (
          <Link
            className="border-line bg-surface mt-2 block border p-3"
            href={`/manutencoes/${m.id}`}
            key={m.id}
          >
            {m.stores.code} · {m.stores.name} — {m.title} · {m.status}
          </Link>
        ))}
      </section>
    </PageContainer>
  );
}
function Section({
  title,
  values,
}: {
  title: string;
  values: (string | null)[];
}) {
  return (
    <section className="border-line bg-surface border p-4">
      <h2 className="font-bold">{title}</h2>
      {values.filter(Boolean).map((v) => (
        <p className="text-ink-muted mt-2 text-sm" key={v}>
          {v}
        </p>
      )) || <p className="text-ink-muted mt-2 text-sm">Não informado.</p>}
    </section>
  );
}
