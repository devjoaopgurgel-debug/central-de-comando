import "server-only";

import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import {
  filterStores,
  listStoreCities,
} from "@/modules/stores/application/filter-stores";
import type { Store, StoreFilters } from "@/modules/stores/domain/store";

export type StoreListResult =
  | {
      cities: string[];
      stores: Store[];
      success: true;
      total: number;
    }
  | { message: string; success: false };

export type StoreDetailResult =
  | { store: Store; success: true }
  | { kind: "error" | "not_found"; message: string; success: false };

export async function listStores(
  filters: StoreFilters = {},
): Promise<StoreListResult> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("stores")
      .select("*")
      .order("code", { ascending: true });

    if (error) {
      return {
        message:
          "Não foi possível consultar as unidades no Supabase. Tente novamente.",
        success: false,
      };
    }

    const stores = data ?? [];

    return {
      cities: listStoreCities(stores),
      stores: filterStores(stores, filters),
      success: true,
      total: stores.length,
    };
  } catch {
    return {
      message:
        "A conexão com o cadastro de unidades está indisponível. Tente novamente.",
      success: false,
    };
  }
}

export async function getStoreById(id: string): Promise<StoreDetailResult> {
  if (!z.string().uuid().safeParse(id).success) {
    return {
      kind: "not_found",
      message: "A unidade informada não existe.",
      success: false,
    };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("stores")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      return {
        kind: "error",
        message:
          "Não foi possível consultar esta unidade no Supabase. Tente novamente.",
        success: false,
      };
    }

    if (!data) {
      return {
        kind: "not_found",
        message: "A unidade informada não foi encontrada.",
        success: false,
      };
    }

    return { store: data, success: true };
  } catch {
    return {
      kind: "error",
      message:
        "A conexão com o cadastro de unidades está indisponível. Tente novamente.",
      success: false,
    };
  }
}
