import Link from "next/link";
import { documentValidity } from "@/modules/documents/domain/document";
import {
  listDocumentsForContext,
  type DocumentContext,
} from "@/services/documents/documents.service";
export async function ContextDocuments({
  context,
  storeId,
}: {
  context: DocumentContext;
  storeId: string;
}) {
  const result = await listDocumentsForContext(context, storeId);
  const items = result.success ? result.items : [];
  const query = new URLSearchParams({
    unidade: storeId,
    [context.kind === "action"
      ? "acao"
      : context.kind === "audit"
        ? "auditoria"
        : context.kind === "visit"
          ? "visita"
          : "manutencao"]: context.id,
  });
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Fortaleza",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(new Date())
    .replace(/\//g, "-");
  return (
    <section className="border-line mt-7 border-t pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-bold">
            Documentos e evidências
          </h2>
          <p className="text-ink-muted text-sm">
            Arquivos vinculados a este registro.
          </p>
        </div>
        <Link
          className="rounded-control bg-accent min-h-10 px-4 py-2 text-sm font-bold text-white"
          href={`/documentos/novo?${query}`}
        >
          Adicionar evidência
        </Link>
      </div>
      {items.length ? (
        <div className="mt-4 grid gap-2">
          {items.map((item) => (
            <Link
              className="border-line bg-surface hover:border-accent border p-3 text-sm"
              href={`/documentos/${item.id}`}
              key={item.id}
            >
              <span className="font-bold">{item.title}</span>
              <span className="text-ink-muted">
                {" "}
                · {item.original_file_name}
              </span>
              {documentValidity(item, today) === "expired" && (
                <span className="text-danger ml-2 font-bold">Vencido</span>
              )}
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-ink-muted mt-4 text-sm">
          Ainda não há evidências vinculadas.
        </p>
      )}
    </section>
  );
}
