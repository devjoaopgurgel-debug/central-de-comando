import { z } from "zod";

import type {
  StoreCommandGateway,
  StoreCommandResult,
} from "@/modules/stores/domain/store-command";
import { decideStoreDeletion } from "@/modules/stores/domain/store-deletion-policy";
import type { Store, StoreWritableFields } from "@/modules/stores/domain/store";

type SessionCheck = "authenticated" | "service_error" | "unauthenticated";

async function checkSession(
  gateway: StoreCommandGateway,
): Promise<SessionCheck> {
  try {
    return (await gateway.hasAuthenticatedUser())
      ? "authenticated"
      : "unauthenticated";
  } catch {
    return "service_error";
  }
}

export async function createStoreRecord(
  gateway: StoreCommandGateway,
  values: StoreWritableFields,
): Promise<StoreCommandResult<Store>> {
  const session = await checkSession(gateway);
  if (session === "unauthenticated") {
    return { reason: "unauthenticated", success: false };
  }
  if (session === "service_error") {
    return { reason: "service_error", success: false };
  }

  try {
    const result = await gateway.create(values);

    return result.success
      ? result
      : {
          reason: result.reason === "duplicate" ? "duplicate" : "service_error",
          success: false,
        };
  } catch {
    return { reason: "service_error", success: false };
  }
}

export async function updateStoreRecord(
  gateway: StoreCommandGateway,
  id: string,
  values: StoreWritableFields,
): Promise<StoreCommandResult<Store>> {
  const session = await checkSession(gateway);
  if (session === "unauthenticated") {
    return { reason: "unauthenticated", success: false };
  }
  if (session === "service_error") {
    return { reason: "service_error", success: false };
  }

  if (!z.string().uuid().safeParse(id).success) {
    return { reason: "not_found", success: false };
  }

  try {
    const existing = await gateway.findById(id);

    if (!existing.success) {
      return { reason: "service_error", success: false };
    }

    if (!existing.store) {
      return { reason: "not_found", success: false };
    }

    const result = await gateway.update(id, values);

    return result.success
      ? result
      : {
          reason: result.reason === "duplicate" ? "duplicate" : "service_error",
          success: false,
        };
  } catch {
    return { reason: "service_error", success: false };
  }
}

export async function deleteStoreRecord(
  gateway: StoreCommandGateway,
  id: string,
): Promise<StoreCommandResult<undefined>> {
  const session = await checkSession(gateway);
  if (session === "unauthenticated") {
    return { reason: "unauthenticated", success: false };
  }
  if (session === "service_error") {
    return { reason: "service_error", success: false };
  }

  if (!z.string().uuid().safeParse(id).success) {
    return { reason: "not_found", success: false };
  }

  try {
    const existing = await gateway.findById(id);

    if (!existing.success) {
      return { reason: "service_error", success: false };
    }

    if (!existing.store) {
      return { reason: "not_found", success: false };
    }

    const decision = decideStoreDeletion(existing.store);

    if (!decision.allowed) {
      return {
        message: decision.message,
        reason: "blocked",
        success: false,
      };
    }

    const result = await gateway.delete(id);
    if (!result.success && result.reason === "referenced") {
      return {
        message:
          "Esta unidade possui histórico vinculado e não pode ser excluída. Inative o cadastro para preservá-lo.",
        reason: "blocked",
        success: false,
      };
    }

    return result.success
      ? result
      : { reason: "service_error", success: false };
  } catch {
    return { reason: "service_error", success: false };
  }
}
