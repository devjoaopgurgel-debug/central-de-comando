import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import { StoreForm } from "@/modules/stores/ui/store-form";
import { getStoreById } from "@/services/stores/store.service";

export const metadata: Metadata = { title: "Editar unidade" };

type EditUnitPageProps = { params: Promise<{ id: string }> };

export default async function EditUnitPage({ params }: EditUnitPageProps) {
  const { id } = await params;
  const result = await getStoreById(id);

  if (!result.success && result.kind === "not_found") {
    notFound();
  }

  if (!result.success) {
    return (
      <main className="mx-auto w-full max-w-[980px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8 lg:py-10">
        <Link
          className="text-primary mb-6 inline-flex items-center gap-1.5 text-xs font-bold"
          href="/unidades"
        >
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          Voltar para unidades
        </Link>
        <Card>
          <ErrorState
            action={
              <Link
                className="rounded-control border-line bg-surface text-ink shadow-low hover:border-primary inline-flex min-h-8 items-center border px-3 text-xs font-semibold transition-colors"
                href={`/unidades/${id}/editar`}
              >
                Tentar novamente
              </Link>
            }
            description={result.message}
            title="Unidade indisponível"
          />
        </Card>
      </main>
    );
  }

  const { store } = result;

  return (
    <main className="mx-auto w-full max-w-[980px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8 lg:py-10">
      <Link
        className="text-primary mb-5 inline-flex items-center gap-1.5 text-xs font-bold"
        href={`/unidades/${store.id}`}
      >
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        Voltar para a unidade
      </Link>

      <PageHeader
        description="Atualize os dados cadastrais. O identificador interno permanece inalterado."
        eyebrow={store.code}
        title={`Editar ${store.name}`}
      />

      <StoreForm mode="edit" store={store} />
    </main>
  );
}
