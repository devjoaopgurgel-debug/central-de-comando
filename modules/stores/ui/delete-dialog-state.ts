export type DeleteDialogEvent = "cancel" | "open";

export function deleteDialogReducer(
  _isOpen: boolean,
  event: DeleteDialogEvent,
): boolean {
  return event === "open";
}
