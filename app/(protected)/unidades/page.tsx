import { FilterX, Plus, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageContainer } from "@/components/layout/page-container";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { FilterBar } from "@/components/ui/filter-bar";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import {
  isStoreStatus,
  STORE_STATUSES,
  STORE_STATUS_META,
  type StoreFilters,
} from "@/modules/stores/domain/store";
import { StoreList } from "@/modules/stores/ui/store-list";
import { listStores } from "@/services/stores/store.service";

export const metadata: Metadata = { title: "Unidades" };

type UnitsPageProps = {
  searchParams: Promise<{
    city?: string | string[];
    active?: string | string[];
    notice?: string | string[];
    q?: string | string[];
    status?: string | string[];
  }>;
};

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function UnitsPage({ searchParams }: UnitsPageProps) {
  const params = await searchParams;
  const query = first(params.q)?.trim();
  const city = first(params.city)?.trim();
  const statusValue = first(params.status);
  const activeValue = first(params.active);
  const isActive =
    activeValue === "active"
      ? true
      : activeValue === "inactive"
        ? false
        : undefined;
  const filters: StoreFilters = {
    city: city || undefined,
    isActive,
    query: query || undefined,
    status: isStoreStatus(statusValue) ? statusValue : undefined,
  };
  const filtered = Boolean(
    filters.city ||
    filters.query ||
    filters.status ||
    filters.isActive !== undefined,
  );
  const result = await listStores(filters);
  const notice = first(params.notice);

  return (
    <PageContainer size="wide">
      <PageHeader
        actions={
          <Link
            className="rounded-control border-accent bg-accent hover:bg-accent-hover inline-flex min-h-10 items-center gap-2 border px-4 py-2 text-sm font-semibold text-white transition-colors"
            href="/unidades/nova"
          >
            <Plus aria-hidden="true" className="size-4" />
            Nova unidade
          </Link>
        }
        description="Cadastre, localize e mantenha as unidades da rede em uma visão única."
        eyebrow="Rede"
        title="Unidades"
      />

      {notice === "deleted" ? (
        <div className="mt-6">
          <Alert title="Unidade excluída" tone="healthy">
            Item excluído. Você pode restaurá-lo em Histórico.
          </Alert>
        </div>
      ) : null}

      {result.success ? (
        <>
          <div className="mt-6">
            <FilterBar
              actions={
                filtered ? (
                  <Link
                    className="text-primary hover:text-primary-hover inline-flex items-center gap-1.5 text-xs font-bold"
                    href="/unidades"
                  >
                    <FilterX aria-hidden="true" className="size-3.5" />
                    Limpar
                  </Link>
                ) : undefined
              }
              resultLabel={`${result.stores.length} de ${result.total}`}
            >
              <form
                className="contents"
                id="unit-filters"
                method="get"
                role="search"
              >
                <Input
                  defaultValue={query}
                  id="q"
                  label="Buscar unidade"
                  name="q"
                  placeholder="Nome, código ou cidade"
                  type="search"
                />
                <Select
                  defaultValue={city ?? ""}
                  id="city"
                  label="Cidade"
                  name="city"
                >
                  <option value="">Todas</option>
                  {result.cities.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </Select>
                <Select
                  defaultValue={filters.status ?? ""}
                  id="status"
                  label="Status"
                  name="status"
                >
                  <option value="">Todos</option>
                  {STORE_STATUSES.map((item) => (
                    <option key={item} value={item}>
                      {STORE_STATUS_META[item].label}
                    </option>
                  ))}
                </Select>
                <Select
                  defaultValue={activeValue ?? ""}
                  id="active"
                  label="Cadastro"
                  name="active"
                >
                  <option value="">Ativos e inativos</option>
                  <option value="active">Somente ativos</option>
                  <option value="inactive">Somente inativos</option>
                </Select>
                <Button
                  className="self-end"
                  icon={<Search aria-hidden="true" className="size-4" />}
                  type="submit"
                >
                  Aplicar
                </Button>
              </form>
            </FilterBar>
          </div>

          <Card className="mt-3 overflow-hidden">
            <StoreList filtered={filtered} stores={result.stores} />
          </Card>
        </>
      ) : (
        <Card className="mt-7">
          <ErrorState
            action={
              <Link
                className="rounded-control border-line bg-surface text-ink shadow-low hover:border-primary inline-flex min-h-8 items-center border px-3 text-xs font-semibold transition-colors"
                href="/unidades"
              >
                Tentar novamente
              </Link>
            }
            description={result.message}
            title="Cadastro indisponível"
          />
        </Card>
      )}
    </PageContainer>
  );
}
