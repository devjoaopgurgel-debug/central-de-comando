import {
  ArrowLeft,
  BarChart3,
  Boxes,
  ClipboardCheck,
  Hammer,
  MapPin,
  PackageSearch,
  Pencil,
  Route,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  STORE_OWNERSHIP_TYPE_LABELS,
  STORE_STATUS_META,
  STORE_UNIT_TYPE_LABELS,
} from "@/modules/stores/domain/store";
import { DeleteStoreDialog } from "@/modules/stores/ui/delete-store-dialog";
import { getStoreById } from "@/services/stores/store.service";
import { formatDate, formatDateTime } from "@/utils/format";

export const metadata: Metadata = { title: "Detalhes da unidade" };

type UnitPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string | string[] }>;
};

const futureAreas = [
  {
    description:
      "Indicadores comerciais serão exibidos quando essa fonte estiver integrada.",
    icon: BarChart3,
    title: "Comercial",
  },
  {
    description:
      "Rotinas operacionais serão organizadas aqui em uma etapa futura.",
    icon: Boxes,
    title: "Operação",
  },
  {
    description:
      "Posição e movimentações de estoque ainda não estão disponíveis.",
    icon: PackageSearch,
    title: "Estoque",
  },
  {
    description:
      "Registros de auditoria serão incluídos quando o fluxo for definido.",
    icon: ClipboardCheck,
    title: "Auditoria",
  },
  {
    description: "Ordens e histórico de manutenção ainda não possuem dados.",
    icon: Hammer,
    title: "Manutenção",
  },
  {
    description:
      "O histórico de visitas será disponibilizado em uma próxima etapa.",
    icon: Route,
    title: "Visitas",
  },
  {
    description:
      "Planos de ação serão conectados à unidade quando o módulo existir.",
    icon: ClipboardCheck,
    title: "Plano de ação",
  },
] as const;

function DetailItem({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="border-line border-b py-4 last:border-b-0 sm:border-b-0 sm:py-0">
      <dt className="text-ink-muted text-[10px] font-bold tracking-[0.08em] uppercase">
        {label}
      </dt>
      <dd className="text-ink mt-1.5 text-sm font-semibold">{value}</dd>
    </div>
  );
}

export default async function UnitPage({
  params,
  searchParams,
}: UnitPageProps) {
  const { id } = await params;
  const noticeValue = (await searchParams).notice;
  const notice = Array.isArray(noticeValue) ? noticeValue[0] : noticeValue;
  const result = await getStoreById(id);

  if (!result.success && result.kind === "not_found") {
    notFound();
  }

  if (!result.success) {
    return (
      <main className="mx-auto w-full max-w-[1280px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8 lg:py-10">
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
                href={`/unidades/${id}`}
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
  const status = STORE_STATUS_META[store.status];

  return (
    <main className="mx-auto w-full max-w-[1280px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8 lg:py-10">
      <Link
        className="text-primary mb-5 inline-flex items-center gap-1.5 text-xs font-bold"
        href="/unidades"
      >
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        Voltar para unidades
      </Link>

      <PageHeader
        actions={
          <>
            <StatusBadge label={status.label} tone={status.tone} />
            <Link
              className="rounded-control border-line bg-surface text-ink shadow-low hover:border-primary inline-flex min-h-8 items-center gap-1.5 border px-3 text-xs font-semibold transition-colors"
              href={`/unidades/${store.id}/editar`}
            >
              <Pencil aria-hidden="true" className="size-3.5" />
              Editar
            </Link>
            <DeleteStoreDialog
              storeCode={store.code}
              storeId={store.id}
              storeName={store.name}
            />
          </>
        }
        description={`${store.address} · ${store.city}/${store.state}`}
        eyebrow={store.code}
        title={store.name}
      />

      {notice === "created" || notice === "updated" ? (
        <div className="mt-6">
          <Alert
            title={
              notice === "created"
                ? "Unidade criada com sucesso."
                : "Unidade atualizada com sucesso."
            }
            tone="healthy"
          >
            Os dados exibidos abaixo já refletem o cadastro salvo.
          </Alert>
        </div>
      ) : null}

      <Card className="mt-7 overflow-hidden">
        <div className="border-line flex items-center gap-3 border-b px-5 py-4 sm:px-6">
          <span className="bg-primary-soft text-primary grid size-9 place-items-center rounded-full">
            <MapPin aria-hidden="true" className="size-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold">Dados cadastrais</h2>
            <p className="text-ink-muted mt-0.5 text-[11px]">
              Informações registradas no cadastro mestre
            </p>
          </div>
        </div>

        <dl className="grid px-5 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-6 sm:p-6 lg:grid-cols-4">
          <DetailItem label="Código" value={store.code} />
          <DetailItem label="Nome" value={store.name} />
          <DetailItem
            label="Cidade / UF"
            value={`${store.city}/${store.state}`}
          />
          <DetailItem label="Endereço" value={store.address} />
          <DetailItem label="Gerente" value={store.manager_name} />
          <DetailItem
            label="Tipo de unidade"
            value={STORE_UNIT_TYPE_LABELS[store.unit_type]}
          />
          <DetailItem
            label="Propriedade"
            value={STORE_OWNERSHIP_TYPE_LABELS[store.ownership_type]}
          />
          <DetailItem
            label="Data de abertura"
            value={formatDate(store.opening_date)}
          />
          <DetailItem
            label="Equipe"
            value={`${store.employees_count} ${store.employees_count === 1 ? "pessoa" : "pessoas"}`}
          />
          <DetailItem label="Status" value={status.label} />
          <DetailItem
            label="Cadastro ativo"
            value={store.is_active ? "Sim" : "Não"}
          />
          <DetailItem
            label="Última atualização"
            value={formatDateTime(store.updated_at)}
          />
        </dl>
      </Card>

      <section aria-labelledby="future-areas-title" className="mt-9">
        <div className="mb-5">
          <p className="text-primary text-[11px] font-bold tracking-[0.12em] uppercase">
            Próximas integrações
          </p>
          <h2
            className="mt-1 text-xl font-semibold tracking-[-0.025em]"
            id="future-areas-title"
          >
            Áreas da unidade
          </h2>
          <p className="text-ink-muted mt-2 text-sm leading-6">
            Estes espaços estão preparados, mas permanecem sem dados até a
            implementação dos respectivos módulos.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {futureAreas.map(({ description, icon: Icon, title }) => (
            <Card className="p-5" key={title}>
              <div className="flex items-start gap-3">
                <span className="bg-surface-muted text-ink-muted grid size-9 shrink-0 place-items-center rounded-full">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold">{title}</h3>
                    <span className="border-line bg-surface-muted text-ink-muted rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase">
                      Sem dados
                    </span>
                  </div>
                  <p className="text-ink-muted mt-2 text-xs leading-5">
                    {description}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
