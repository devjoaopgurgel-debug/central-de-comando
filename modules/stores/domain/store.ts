import type { StatusTone } from "@/components/ui/status-badge";
import type { StoreRow } from "@/lib/supabase/database.types";

export type Store = StoreRow;
export type StoreStatus = Store["status"];
export type StoreUnitType = Store["unit_type"];
export type StoreOwnershipType = Store["ownership_type"];

export type StoreWritableFields = Pick<
  Store,
  | "address"
  | "city"
  | "code"
  | "employees_count"
  | "is_active"
  | "manager_name"
  | "name"
  | "opening_date"
  | "ownership_type"
  | "state"
  | "status"
  | "unit_type"
>;

export type StoreFilters = {
  city?: string;
  isActive?: boolean;
  query?: string;
  status?: StoreStatus;
};

export const STORE_STATUS_META: Record<
  StoreStatus,
  { label: string; tone: StatusTone }
> = {
  ACTIVE: { label: "Ativa", tone: "healthy" },
  ATTENTION: { label: "Atenção", tone: "attention" },
  CRITICAL: { label: "Crítica", tone: "critical" },
  INACTIVE: { label: "Inativa", tone: "neutral" },
};

export const STORE_UNIT_TYPE_LABELS: Record<StoreUnitType, string> = {
  EXPRESS: "Express",
  MALL: "Shopping",
  STREET: "Rua",
};

export const STORE_OWNERSHIP_TYPE_LABELS: Record<StoreOwnershipType, string> = {
  FRANCHISED: "Franqueada",
  OWNED: "Própria",
};

export const STORE_STATUSES = [
  "ACTIVE",
  "ATTENTION",
  "CRITICAL",
  "INACTIVE",
] as const satisfies readonly StoreStatus[];

export const STORE_UNIT_TYPES = [
  "STREET",
  "MALL",
  "EXPRESS",
] as const satisfies readonly StoreUnitType[];

export const STORE_OWNERSHIP_TYPES = [
  "OWNED",
  "FRANCHISED",
] as const satisfies readonly StoreOwnershipType[];

export function isStoreStatus(value: string | undefined): value is StoreStatus {
  return STORE_STATUSES.some((status) => status === value);
}
