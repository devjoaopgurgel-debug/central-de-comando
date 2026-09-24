import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { setDocumentArchivedAction } from "@/app/(protected)/documentos/actions";
import { RecordDeleteDialog } from "@/modules/history/ui/record-delete-dialog";
import {
  createDocumentSignedUrl,
  getDocument,
} from "@/services/documents/documents.service";

export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getDocument(id);
  if (!result.success) notFound();
  const url = await createDocumentSignedUrl(result.item);
  const item = result.item;
  const context = item.action_plan_id
    ? "Ação"
    : item.audit_id
      ? "Auditoria"
      : item.field_visit_id
        ? "Visita"
        : item.maintenance_request_id
          ? "Manutenção"
          : "Documento geral";
  return (
    <PageContainer>
      <PageHeader
        eyebrow="Documentos"
        title={item.title}
        description={`${item.store.code} · ${item.store.name}`}
        actions={<><Link className="rounded-control border-line min-h-10 border px-4 py-2 text-sm font-bold" href={`/documentos/${item.id}/editar`}>Editar informações</Link><RecordDeleteDialog entityType="document" id={item.id} name={item.title} /></>}
      />
      <div className="border-line bg-surface mt-7 grid gap-4 border p-5 text-sm">
        <Info
          label="Categoria"
          value={item.document_category_name_snapshot ?? "Sem categoria"}
        />
        <Info label="Arquivo" value={item.original_file_name} />
        <Info label="Tipo" value={item.mime_type} />
        <Info
          label="Tamanho"
          value={`${(item.file_size_bytes / 1024 / 1024).toFixed(2)} MB`}
        />
        <Info
          label="Data do documento"
          value={item.document_date ?? "Não informada"}
        />
        <Info label="Validade" value={item.expires_on ?? "Não informada"} />
        <Info label="Contexto" value={context} />
        <Info label="Descrição" value={item.description ?? "Sem descrição"} />
        <Info
          label="Cadastrado em"
          value={new Date(item.created_at).toLocaleDateString("pt-BR")}
        />
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        {url && (
          <>
            <a
              className="rounded-control bg-primary min-h-10 px-4 py-2 text-sm font-bold text-white"
              href={url}
              rel="noreferrer"
              target="_blank"
            >
              Abrir
            </a>
            <a
              className="rounded-control border-line min-h-10 border px-4 py-2 text-sm font-bold"
              download={item.original_file_name}
              href={url}
            >
              Baixar
            </a>
          </>
        )}
        <form
          action={setDocumentArchivedAction.bind(
            null,
            item.id,
            !item.is_archived,
          )}
        >
          <button
            className="rounded-control text-primary min-h-10 px-4 text-sm font-bold"
            type="submit"
          >
            {item.is_archived ? "Restaurar" : "Arquivar"}
          </button>
        </form>
      </div>
      {url && item.mime_type.startsWith("image/") && (
        <Image
          alt={`Prévia de ${item.title}`}
          className="border-line mt-6 max-h-[32rem] max-w-full border object-contain"
          height={900}
          unoptimized
          src={url}
          width={1200}
        />
      )}{" "}
      {url && item.mime_type === "application/pdf" && (
        <p className="text-ink-muted mt-5 text-sm">
          Use “Abrir” para visualizar o PDF em uma nova guia.
        </p>
      )}
    </PageContainer>
  );
}
function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-ink-muted text-xs font-bold uppercase">{label}</dt>
      <dd className="mt-1 whitespace-pre-wrap">{value}</dd>
    </div>
  );
}
