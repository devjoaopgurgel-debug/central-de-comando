"use client";

import { RecordDeleteDialog } from "@/modules/history/ui/record-delete-dialog";

export function DeleteStoreDialog({
  storeCode,
  storeId,
  storeName,
}: {
  storeCode: string;
  storeId: string;
  storeName: string;
}) {
  return <RecordDeleteDialog entityType="store" id={storeId} name={`${storeCode} — ${storeName}`} reinforced />;
}
