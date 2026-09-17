import { describe, expect, it } from "vitest";
import {
  auditComplianceIndex,
  auditNonComplianceCount,
  auditProgress,
  canCompleteAudit,
  completedAtForAudit,
} from "@/modules/audits/domain/audit";

const item = (
  result: "COMPLIANT" | "NON_COMPLIANT" | "NOT_APPLICABLE" | null,
  is_required = true,
) => ({ result, is_required }) as never;
describe("projeções de auditoria", () => {
  it("deriva progresso, índice e não conformidades sem persistir score", () => {
    const items = [
      item("COMPLIANT"),
      item("NON_COMPLIANT"),
      item("NOT_APPLICABLE"),
      item(null, false),
    ];
    expect(auditProgress(items)).toMatchObject({
      answered: 3,
      total: 4,
      percent: 75,
    });
    expect(auditComplianceIndex(items)).toBe(0.5);
    expect(auditNonComplianceCount(items)).toBe(1);
  });
  it("bloqueia conclusão quando obrigatório está pendente e aceita N/A", () => {
    expect(canCompleteAudit([item(null)])).toBe(false);
    expect(canCompleteAudit([item("NOT_APPLICABLE")])).toBe(true);
    expect(auditComplianceIndex([item("NOT_APPLICABLE")])).toBeNull();
  });

  it("trata todos os resultados sem inventar resposta e exclui N/A do índice", () => {
    const items = [
      item("COMPLIANT"),
      item("NON_COMPLIANT"),
      item("NOT_APPLICABLE"),
      item(null),
    ];

    expect(auditProgress(items)).toEqual({
      answered: 3,
      percent: 75,
      total: 4,
    });
    expect(auditComplianceIndex(items)).toBe(0.5);
    expect(auditNonComplianceCount(items)).toBe(1);
  });

  it("registra completed_at apenas na conclusão e o limpa ao reabrir ou cancelar", () => {
    const now = "2026-09-16T12:00:00.000Z";
    expect(completedAtForAudit("COMPLETED", now)).toBe(now);
    expect(completedAtForAudit("IN_PROGRESS", now)).toBeNull();
    expect(completedAtForAudit("CANCELED", now)).toBeNull();
  });
});
