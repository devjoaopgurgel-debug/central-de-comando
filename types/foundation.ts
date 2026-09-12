export type FoundationCheckTone = "attention" | "ready";

export type FoundationCheck = {
  detail: string;
  label: string;
  status: string;
  tone: FoundationCheckTone;
};

export type FoundationOverview = {
  checks: FoundationCheck[];
  operationFlow: readonly string[];
  plannedModules: readonly string[];
};
