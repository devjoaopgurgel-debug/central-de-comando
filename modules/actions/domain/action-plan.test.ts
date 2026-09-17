import { describe, expect, it } from "vitest";
import {
  completedAtFor,
  isOverdue,
  taskProgress,
} from "@/modules/actions/domain/action-plan";
import {
  actionPlanSchema,
  actionTaskSchema,
} from "@/schemas/action-plan.schema";

const action = {
  action_description: "Fazer",
  category: null,
  cost: null,
  due_date: "2026-09-20",
  priority: "HIGH",
  problem: "Problema",
  responsible_name: "Carlos",
  status: "OPEN",
  store_id: "10000000-0000-4000-8000-000000000001",
  title: "Ação",
};
describe("action plans", () => {
  it("valida ação e tarefa", () => {
    expect(actionPlanSchema.safeParse(action).success).toBe(true);
    expect(
      actionTaskSchema.safeParse({
        action_plan_id: action.store_id,
        title: "Tarefa",
        status: "PENDING",
        description: null,
        responsible_name: null,
        due_date: null,
      }).success,
    ).toBe(true);
  });
  it("rejeita texto vazio e custo negativo", () => {
    expect(actionPlanSchema.safeParse({ ...action, title: "" }).success).toBe(
      false,
    );
    expect(actionPlanSchema.safeParse({ ...action, cost: "-1" }).success).toBe(
      false,
    );
  });
  it("deriva atraso sem marcar hoje, concluída ou cancelada", () => {
    expect(isOverdue("OPEN", "2026-09-14", "2026-09-15")).toBe(true);
    expect(isOverdue("OPEN", "2026-09-15", "2026-09-15")).toBe(false);
    expect(isOverdue("COMPLETED", "2026-09-14", "2026-09-15")).toBe(false);
    expect(isOverdue("CANCELED", "2026-09-14", "2026-09-15")).toBe(false);
  });
  it("preenche e limpa completed_at nas transições", () => {
    expect(completedAtFor("COMPLETED", "2026-09-15T12:00:00Z")).toBe(
      "2026-09-15T12:00:00Z",
    );
    expect(completedAtFor("OPEN")).toBeNull();
  });
  it("calcula progresso", () => {
    expect(
      taskProgress([{ status: "COMPLETED" }, { status: "PENDING" }] as never),
    ).toEqual({ completed: 1, total: 2 });
  });
});
