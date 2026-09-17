export const STORE_LOGO_BUCKET = "store-logos";
export const STORE_LOGO_MAX_BYTES = 5 * 1024 * 1024;

const EXTENSION_BY_MIME_TYPE = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

export type StoreLogoFile = {
  size: number;
  type: string;
};

export type StoreLogoValidation =
  { success: true } | { message: string; success: false };

const STORE_LOGO_FILE_NAME =
  "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.(png|jpg|webp)";

export function validateStoreLogoFile(
  file: StoreLogoFile,
): StoreLogoValidation {
  if (!(file.type in EXTENSION_BY_MIME_TYPE)) {
    return {
      message: "Selecione uma imagem PNG, JPEG ou WebP.",
      success: false,
    };
  }

  if (file.size <= 0 || file.size > STORE_LOGO_MAX_BYTES) {
    return {
      message: "A imagem deve ter no máximo 5 MB.",
      success: false,
    };
  }

  return { success: true };
}

export function getStoreLogoExtension(mimeType: string): string | null {
  return (
    EXTENSION_BY_MIME_TYPE[mimeType as keyof typeof EXTENSION_BY_MIME_TYPE] ??
    null
  );
}

export function hasStoreLogoPath(
  path: string | null | undefined,
): path is string {
  return Boolean(path?.trim());
}

export function isStoreLogoPathForStore(
  storeId: string,
  path: string | null | undefined,
): path is string {
  return Boolean(
    path && new RegExp(`^${storeId}/${STORE_LOGO_FILE_NAME}$`, "i").test(path),
  );
}

export function validateStoreLogoContent(
  mimeType: string,
  bytes: Uint8Array,
): StoreLogoValidation {
  const isPng =
    bytes.length >= 8 &&
    [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every(
      (value, index) => bytes[index] === value,
    );
  const isJpeg =
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff;
  const isWebp =
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  const isValid =
    (mimeType === "image/png" && isPng) ||
    (mimeType === "image/jpeg" && isJpeg) ||
    (mimeType === "image/webp" && isWebp);

  return isValid
    ? { success: true }
    : {
        message:
          "O conteúdo do arquivo não corresponde a uma imagem permitida.",
        success: false,
      };
}

export function buildStoreLogoPath(storeId: string, mimeType: string): string {
  const extension = getStoreLogoExtension(mimeType);
  if (!extension) throw new Error("Formato de logo não suportado.");

  // A UUID prevents a failed replacement from destroying the currently used logo.
  return `${storeId}/${crypto.randomUUID()}.${extension}`;
}
