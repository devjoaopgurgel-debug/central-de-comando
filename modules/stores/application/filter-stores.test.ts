import { describe, expect, it } from "vitest";

import {
  filterStores,
  findStoreById,
  listStoreCities,
} from "@/modules/stores/application/filter-stores";
import type { Store } from "@/modules/stores/domain/store";

const baseStore: Store = {
  address: "Rua de Teste, 100",
  city: "Cidade Alfa",
  code: "UND-41",
  created_at: "2026-09-12T12:00:00Z",
  deleted_at: null,
  employees_count: 10,
  id: "10000000-0000-4000-8000-000000000001",
  is_active: true,
  logo_path: null,
  manager_name: "Pessoa Gestora",
  name: "Unidade Norte",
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
    city: "Cidade Beta",
    code: "UND-42",
    id: "10000000-0000-4000-8000-000000000002",
    name: "Unidade Centro",
    status: "ATTENTION",
  },
  {
    ...baseStore,
    city: "Cidade Gama",
    code: "UND-43",
    id: "10000000-0000-4000-8000-000000000003",
    is_active: false,
    name: "Unidade Litoral",
    status: "CRITICAL",
  },
];

describe("filterStores", () => {
  it("representa um banco vazio sem erro", () => {
    expect(filterStores([], {})).toEqual([]);
    expect(listStoreCities([])).toEqual([]);
  });

  it("lista todas as unidades sem filtros", () => {
    expect(filterStores(stores, {})).toHaveLength(3);
  });

  it("busca por nome, código ou cidade ignorando acentos", () => {
    expect(filterStores(stores, { query: "beta" })).toEqual([stores[1]]);
    expect(filterStores(stores, { query: "UND-43" })).toEqual([stores[2]]);
    expect(filterStores(stores, { query: "norte" })).toEqual([stores[0]]);
  });

  it("filtra cadastros ativos e inativos", () => {
    expect(filterStores(stores, { isActive: true })).toEqual([
      stores[0],
      stores[1],
    ]);
    expect(filterStores(stores, { isActive: false })).toEqual([stores[2]]);
  });

  it("combina filtros de cidade e status", () => {
    expect(
      filterStores(stores, { city: "Cidade Gama", status: "CRITICAL" }),
    ).toEqual([stores[2]]);
    expect(
      filterStores(stores, { city: "Cidade Gama", status: "ACTIVE" }),
    ).toEqual([]);
  });

  it("produz cidades únicas e ordenadas", () => {
    expect(listStoreCities(stores)).toEqual([
      "Cidade Alfa",
      "Cidade Beta",
      "Cidade Gama",
    ]);
  });

  it("encontra detalhe e representa unidade inexistente", () => {
    expect(findStoreById(stores, stores[0]!.id)).toEqual(stores[0]);
    expect(findStoreById(stores, "missing")).toBeUndefined();
  });
});
