import type { ObjectiveType } from "@/generated/prisma/enums";

export type ObjectiveProgressParts = {
  type: ObjectiveType;
  percent: number;
  count: number;
  total: number;
  done: boolean;
};

export function formatObjectiveProgress(parts: ObjectiveProgressParts): string {
  switch (parts.type) {
    case "percent":
      return `${parts.percent}% done`;
    case "number":
      return `${parts.count}/${parts.total}`;
    case "todo":
      return parts.done ? "Done" : "Not done";
    default:
      return "";
  }
}