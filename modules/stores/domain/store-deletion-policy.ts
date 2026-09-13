import type { Store } from "@/modules/stores/domain/store";

export type StoreDeletionDecision =
  { allowed: true } | { allowed: false; message: string };

export function decideStoreDeletion(_store: Store): StoreDeletionDecision {
  void _store;

  // Ponto único para adicionar bloqueios quando módulos dependentes passarem
  // a referenciar unidades. No cadastro atual, a exclusão é permitida.
  return { allowed: true };
}
