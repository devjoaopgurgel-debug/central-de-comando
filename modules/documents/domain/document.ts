import type { Database } from "@/lib/supabase/database.types";
export type DocumentRecord = Database["public"]["Tables"]["documents"]["Row"];
export type DocumentCategory =
  Database["public"]["Tables"]["document_categories"]["Row"];
export const DOCUMENT_BUCKET = "unit-documents";
export const DOCUMENT_MAX_BYTES = 20 * 1024 * 1024;
export const DOCUMENT_MIME_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;
export const DOCUMENT_EXTENSIONS = [
  "pdf",
  "png",
  "jpg",
  "jpeg",
  "webp",
  "xls",
  "xlsx",
  "doc",
  "docx",
] as const;
export function documentValidity(
  item: Pick<DocumentRecord, "expires_on">,
  today: string,
) {
  if (!item.expires_on) return "none" as const;
  if (item.expires_on < today) return "expired" as const;
  const limit = new Date(`${today}T12:00:00Z`);
  limit.setUTCDate(limit.getUTCDate() + 30);
  return item.expires_on <= limit.toISOString().slice(0, 10)
    ? ("soon" as const)
    : ("valid" as const);
}
