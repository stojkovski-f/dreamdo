import type { ObjectiveType } from "@/generated/prisma/enums";

export type ObjectiveReachState = {
  type: ObjectiveType;
  percent: number;
  count: number;
  total: number;
  done: boolean;
};

export function isObjectiveReached(state: ObjectiveReachState): boolean {
  if (state.done) return true;
  if (state.type === "percent" && state.percent >= 100) return true;
  if (state.type === "number" && state.total > 0 && state.count >= state.total) {
    return true;
  }
  return false;
}