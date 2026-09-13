import type { StoreWritableFields } from "@/modules/stores/domain/store";

export type StoreFormState = {
  fieldErrors?: Partial<Record<keyof StoreWritableFields, string[]>>;
  message?: string;
};

export type DeleteStoreState = {
  message?: string;
};

export const initialStoreFormState: StoreFormState = {};
export const initialDeleteStoreState: DeleteStoreState = {};
