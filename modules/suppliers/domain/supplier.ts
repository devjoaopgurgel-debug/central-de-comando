import type { Database } from "@/lib/supabase/database.types";
export type Supplier = Database["public"]["Tables"]["suppliers"]["Row"];
export type SupplierCategory =
  Database["public"]["Tables"]["supplier_categories"]["Row"];
export function formatCnpj(value: string | null) {
  if (!value) return "—";
  return value.replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    "$1.$2.$3/$4-$5",
  );
}
