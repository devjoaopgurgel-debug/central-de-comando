import { describe, expect, it } from "vitest";

import { deleteDialogReducer } from "@/modules/stores/ui/delete-dialog-state";

describe("deleteDialogReducer", () => {
  it("abre o diálogo e cancela sem confirmar a exclusão", () => {
    expect(deleteDialogReducer(false, "open")).toBe(true);
    expect(deleteDialogReducer(true, "cancel")).toBe(false);
  });
});
