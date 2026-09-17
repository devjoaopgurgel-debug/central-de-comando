import "server-only";

import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import {
  buildStoreLogoPath,
  isStoreLogoPathForStore,
  STORE_LOGO_BUCKET,
  validateStoreLogoContent,
  validateStoreLogoFile,
} from "@/modules/stores/domain/store-logo";

type StoreLogoResult = { success: true } | { message: string; success: false };

function isUuid(value: string): boolean {
  return z.string().uuid().safeParse(value).success;
}

function unavailableMessage(): string {
  return "Não foi possível atualizar a imagem da unidade. Tente novamente.";
}

async function findCurrentLogoPath(storeId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stores")
    .select("logo_path")
    .eq("id", storeId)
    .maybeSingle();

  if (error) return { message: unavailableMessage(), success: false as const };
  if (!data) {
    return {
      message: "A unidade não existe mais ou não foi encontrada.",
      success: false as const,
    };
  }

  return { logoPath: data.logo_path, success: true as const, supabase };
}

export async function getStoreLogoUrl(
  storeId: string,
  logoPath: string | null,
): Promise<string | null> {
  if (!isStoreLogoPathForStore(storeId, logoPath)) return null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.storage
      .from(STORE_LOGO_BUCKET)
      .createSignedUrl(logoPath, 60 * 10);

    return error || !data?.signedUrl ? null : data.signedUrl;
  } catch {
    return null;
  }
}

export async function uploadStoreLogo(
  storeId: string,
  file: File,
): Promise<StoreLogoResult> {
  if (!isUuid(storeId)) {
    return { message: "A unidade informada não existe.", success: false };
  }

  const validation = validateStoreLogoFile(file);
  if (!validation.success) return validation;

  const content = new Uint8Array(await file.arrayBuffer());
  const contentValidation = validateStoreLogoContent(file.type, content);
  if (!contentValidation.success) return contentValidation;

  try {
    const current = await findCurrentLogoPath(storeId);
    if (!current.success) return current;

    const path = buildStoreLogoPath(storeId, file.type);
    const { error: uploadError } = await current.supabase.storage
      .from(STORE_LOGO_BUCKET)
      .upload(path, content, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) return { message: unavailableMessage(), success: false };

    const { data: updatedStore, error: updateError } = await current.supabase
      .from("stores")
      .update({ logo_path: path })
      .eq("id", storeId)
      .select("id")
      .maybeSingle();

    if (updateError || !updatedStore) {
      await current.supabase.storage.from(STORE_LOGO_BUCKET).remove([path]);
      return { message: unavailableMessage(), success: false };
    }

    if (current.logoPath) {
      await current.supabase.storage
        .from(STORE_LOGO_BUCKET)
        .remove([current.logoPath]);
    }

    return { success: true };
  } catch {
    return { message: unavailableMessage(), success: false };
  }
}

export async function removeStoreLogo(
  storeId: string,
): Promise<StoreLogoResult> {
  if (!isUuid(storeId)) {
    return { message: "A unidade informada não existe.", success: false };
  }

  try {
    const current = await findCurrentLogoPath(storeId);
    if (!current.success) return current;
    if (!current.logoPath) return { success: true };

    const { data: updatedStore, error: updateError } = await current.supabase
      .from("stores")
      .update({ logo_path: null })
      .eq("id", storeId)
      .select("id")
      .maybeSingle();

    if (updateError || !updatedStore) {
      return { message: unavailableMessage(), success: false };
    }

    // The database is intentionally cleared first: an unavailable bucket never
    // prevents the profile from falling back to its initials.
    await current.supabase.storage
      .from(STORE_LOGO_BUCKET)
      .remove([current.logoPath]);

    return { success: true };
  } catch {
    return { message: unavailableMessage(), success: false };
  }
}
