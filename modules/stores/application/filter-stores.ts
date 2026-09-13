import type { Store, StoreFilters } from "@/modules/stores/domain/store";

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase("pt-BR");
}

export function filterStores(
  stores: readonly Store[],
  filters: StoreFilters,
): Store[] {
  const query = filters.query ? normalize(filters.query) : "";
  const city = filters.city ? normalize(filters.city) : "";

  return stores.filter((store) => {
    const matchesQuery =
      !query ||
      [store.code, store.name, store.city].some((value) =>
        normalize(value).includes(query),
      );
    const matchesCity = !city || normalize(store.city) === city;
    const matchesStatus = !filters.status || store.status === filters.status;
    const matchesActiveState =
      filters.isActive === undefined || store.is_active === filters.isActive;

    return matchesQuery && matchesCity && matchesStatus && matchesActiveState;
  });
}

export function listStoreCities(stores: readonly Store[]): string[] {
  return [...new Set(stores.map((store) => store.city))].sort((a, b) =>
    a.localeCompare(b, "pt-BR"),
  );
}

export function findStoreById(
  stores: readonly Store[],
  id: string,
): Store | undefined {
  return stores.find((store) => store.id === id);
}
