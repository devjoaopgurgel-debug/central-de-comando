import type { Store, StoreWritableFields } from "@/modules/stores/domain/store";

export type StorePersistenceResult<T> =
  | { success: true; value: T }
  | { reason: "duplicate" | "error" | "referenced"; success: false };

export type StoreLookupResult =
  { store: Store | null; success: true } | { reason: "error"; success: false };

export type StoreCommandGateway = {
  create(values: StoreWritableFields): Promise<StorePersistenceResult<Store>>;
  delete(id: string): Promise<StorePersistenceResult<undefined>>;
  findById(id: string): Promise<StoreLookupResult>;
  hasAuthenticatedUser(): Promise<boolean>;
  update(
    id: string,
    values: StoreWritableFields,
  ): Promise<StorePersistenceResult<Store>>;
};

export type StoreCommandFailureReason =
  "blocked" | "duplicate" | "not_found" | "service_error" | "unauthenticated";

export type StoreCommandResult<T> =
  | { success: true; value: T }
  | { message?: string; reason: StoreCommandFailureReason; success: false };
