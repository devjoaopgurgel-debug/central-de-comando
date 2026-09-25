export const FIRST_ACCESS_DESTINATION = "/definir-senha";

export type FirstAccessFailureReason =
  "completed" | "expired" | "finalization" | "invalid" | "unexpected";

type AuthFailure = {
  code?: string;
  message?: string;
};

export function getSafeFirstAccessDestination(value: string | null) {
  return value === FIRST_ACCESS_DESTINATION ? value : FIRST_ACCESS_DESTINATION;
}

export function getFirstAccessFailureReason(
  error: AuthFailure | null,
): FirstAccessFailureReason {
  const details = `${error?.code ?? ""} ${error?.message ?? ""}`.toLowerCase();

  return details.includes("expired") || error?.code === "otp_expired"
    ? "expired"
    : "invalid";
}

export function parseFirstAccessFailureReason(
  value: string | string[] | undefined,
): FirstAccessFailureReason | null {
  const reason = Array.isArray(value) ? value[0] : value;

  return reason === "completed" ||
    reason === "expired" ||
    reason === "finalization" ||
    reason === "invalid" ||
    reason === "unexpected"
    ? reason
    : null;
}
