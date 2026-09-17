"use server";

import { revalidatePath } from "next/cache";

import type { StoreLogoActionState } from "@/app/(protected)/unidades/[id]/logo-form-state";
import {
  removeStoreLogo,
  uploadStoreLogo,
} from "@/services/stores/store-logo.service";

export async function uploadStoreLogoAction(
  storeId: string,
  _previousState: StoreLogoActionState,
  formData: FormData,
): Promise<StoreLogoActionState> {
  void _previousState;
  const file = formData.get("logo");
  if (!(file instanceof File)) {
    return { message: "Selecione uma imagem para continuar." };
  }

  const result = await uploadStoreLogo(storeId, file);
  if (!result.success) return { message: result.message };

  revalidatePath(`/unidades/${storeId}`);
  return { message: "Imagem atualizada com sucesso.", success: true };
}

export async function removeStoreLogoAction(
  storeId: string,
  _previousState: StoreLogoActionState,
  _formData: FormData,
): Promise<StoreLogoActionState> {
  void _previousState;
  void _formData;
  const result = await removeStoreLogo(storeId);
  if (!result.success) return { message: result.message };

  revalidatePath(`/unidades/${storeId}`);
  return { message: "Imagem removida com sucesso.", success: true };
}
