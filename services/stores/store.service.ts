import "server-only";

import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import {
  filterStores,
  listStoreCities,
} from "@/modules/stores/application/filter-stores";
import { suggestStoreCode } from "@/modules/stores/application/suggest-store-code";
import type { StoreCommandGateway } from "@/modules/stores/domain/store-command";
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

export async function hasDeletedStoreCode(code: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("stores").select("id").eq("code", code).not("deleted_at", "is", null).maybeSingle();
  return Boolean(data);
}

export async function listStores(
  filters: StoreFilters = {},
): Promise<StoreListResult> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("stores")
      .select("*")
      .is("deleted_at", null)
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
      .is("deleted_at", null)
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

export async function suggestNextStoreCode(): Promise<string> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("stores")
      .select("code")
      .is("deleted_at", null)
      .order("code", { ascending: true });

    if (error) return "";

    return suggestStoreCode((data ?? []).map(({ code }) => code));
  } catch {
    return "";
  }
}

export async function createSupabaseStoreCommandGateway(): Promise<StoreCommandGateway> {
  const supabase = await createClient();

  return {
    async create(values) {
      const { data, error } = await supabase
        .from("stores")
        .insert(values)
        .select("*")
        .single();

      if (error) {
        return {
          reason: error.code === "23505" ? "duplicate" : "error",
          success: false,
        };
      }

      return { success: true, value: data };
    },
    async delete(id) {
      const { data, error } = await supabase.rpc("soft_delete_record", {
        p_entity_id: id,
        p_entity_type: "store",
      });
      return error || !data
        ? { reason: "error", success: false }
        : { success: true, value: undefined };
    },
    async findById(id) {
      const { data, error } = await supabase
        .from("stores")
        .select("*")
        .eq("id", id)
        .is("deleted_at", null)
        .maybeSingle();

      return error
        ? { reason: "error", success: false }
        : { store: data, success: true };
    },
    async hasAuthenticatedUser() {
      const { data, error } = await supabase.auth.getClaims();

      if (error) {
        const unavailable =
          error.status === 0 ||
          (typeof error.status === "number" && error.status >= 500) ||
          error.name === "AuthRetryableFetchError";

        if (unavailable) throw error;
        return false;
      }

      return Boolean(data?.claims?.sub);
    },
    async update(id, values) {
      const { data, error } = await supabase
        .from("stores")
        .update(values)
        .eq("id", id)
        .select("*")
        .maybeSingle();

      if (error || !data) {
        return {
          reason: error?.code === "23505" ? "duplicate" : "error",
          success: false,
        };
      }

      return { success: true, value: data };
    },
  };
}
