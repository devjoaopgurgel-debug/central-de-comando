import { describe, expect, it } from "vitest";

import {
  filterStores,
  findStoreById,
  listStoreCities,
} from "@/modules/stores/application/filter-stores";
import type { Store } from "@/modules/stores/domain/store";

const baseStore: Store = {
  address: "Rua de Teste, 100",
  city: "Fortaleza",
  code: "UND-01",
  created_at: "2026-09-12T12:00:00Z",
  employees_count: 10,
  id: "10000000-0000-4000-8000-000000000001",
  is_active: true,
  manager_name: "Pessoa Gestora",
  name: "Aldeota",
  opening_date: "2020-01-01",
  ownership_type: "OWNED",
  state: "CE",
  status: "ACTIVE",
  unit_type: "STREET",
  updated_at: "2026-09-12T12:00:00Z",
};

const stores: Store[] = [
  baseStore,
  {
    ...baseStore,
    city: "Eusébio",
    code: "UND-02",
    id: "10000000-0000-4000-8000-000000000002",
    name: "Centro Eusébio",
    status: "ATTENTION",
  },
  {
    ...baseStore,
    city: "Caucaia",
    code: "UND-03",
    id: "10000000-0000-4000-8000-000000000003",
    name: "Litoral",
    status: "CRITICAL",
  },
];

describe("filterStores", () => {
  it("lista todas as unidades sem filtros", () => {
    expect(filterStores(stores, {})).toHaveLength(3);
  });

  it("busca por nome, código ou cidade ignorando acentos", () => {
    expect(filterStores(stores, { query: "eusebio" })).toEqual([stores[1]]);
    expect(filterStores(stores, { query: "UND-03" })).toEqual([stores[2]]);
    expect(filterStores(stores, { query: "aldeota" })).toEqual([stores[0]]);
  });

  it("combina filtros de cidade e status", () => {
    expect(
      filterStores(stores, { city: "Caucaia", status: "CRITICAL" }),
    ).toEqual([stores[2]]);
    expect(filterStores(stores, { city: "Caucaia", status: "ACTIVE" })).toEqual(
      [],
    );
  });

  it("produz cidades únicas e ordenadas", () => {
    expect(listStoreCities(stores)).toEqual([
      "Caucaia",
      "Eusébio",
      "Fortaleza",
    ]);
  });

  it("encontra detalhe e representa unidade inexistente", () => {
    expect(findStoreById(stores, stores[0]!.id)).toEqual(stores[0]);
    expect(findStoreById(stores, "missing")).toBeUndefined();
  });
});
