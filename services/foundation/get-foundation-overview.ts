import "server-only";

import { getSupabaseEnvironmentState } from "@/config/environment";
import {
  OPERATION_FLOW,
  PLANNED_MODULES,
} from "@/modules/foundation/domain/foundation";
import type { FoundationCheck, FoundationOverview } from "@/types/foundation";

const supabaseCheckByState = {
  configured: {
    detail: "URL e chave pública validadas por schema.",
    label: "Supabase",
    status: "Configurado",
    tone: "ready",
  },
  invalid: {
    detail: "Revise os dois valores públicos antes de usar o client.",
    label: "Supabase",
    status: "Configuração inválida",
    tone: "attention",
  },
  missing: {
    detail: "A estrutura está pronta; faltam as credenciais do projeto.",
    label: "Supabase",
    status: "Aguardando ambiente",
    tone: "attention",
  },
} as const satisfies Record<string, FoundationCheck>;

export function getFoundationOverview(): FoundationOverview {
  const supabaseState = getSupabaseEnvironmentState();

  return {
    checks: [
      {
        detail: "App Router com Server Components como padrão.",
        label: "Aplicação",
        status: "Next.js 16",
        tone: "ready",
      },
      {
        detail: "Modo strict e verificações adicionais habilitados.",
        label: "Tipos",
        status: "TypeScript strict",
        tone: "ready",
      },
      supabaseCheckByState[supabaseState],
      {
        detail: "Diretório SQL e seed rastreáveis no repositório.",
        label: "Banco",
        status: "Migrations prontas",
        tone: "ready",
      },
    ],
    operationFlow: OPERATION_FLOW,
    plannedModules: PLANNED_MODULES,
  };
}
