import type { Store } from "@/modules/stores/domain/store";

export type StoreDeletionDecision =
  { allowed: true } | { allowed: false; message: string };

export function decideStoreDeletion(_store: Store): StoreDeletionDecision {
  void _store;

  // Regras conhecidas antes da persistência ficam aqui. Dependências podem
  // surgir entre a consulta e o DELETE; a FK continua sendo a garantia final.
  return { allowed: true };
}
