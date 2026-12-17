export type UpdateTone = "today" | "recent" | "older";

const toneSeverity: Record<UpdateTone, number> = {
  today: 0,
  recent: 1,
  older: 2,
};

export const updateToneDotClass: Record<UpdateTone, string> = {
  today: "bg-green-500",
  recent: "bg-amber-400 dark:bg-amber-300",
  older: "bg-red-600 dark:bg-red-500",
};

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function daysSince(updatedAt: Date, now: Date) {
  return Math.round(
    (startOfDay(now).getTime() - startOfDay(updatedAt).getTime()) / 86_400_000,
  );
}

export function updateTone(days: number): UpdateTone {
  if (days <= 0) return "today";
  if (days <= 2) return "recent";
  return "older";
}

export function worstUpdateTone(tones: UpdateTone[]): UpdateTone | null {
  if (tones.length === 0) return null;
  return tones.reduce((worst, tone) =>
    toneSeverity[tone] > toneSeverity[worst] ? tone : worst,
  );
}

export function worstPrioUpdateTone(
  updatedAts: Date[],
  now: Date,
): UpdateTone | null {
  return worstUpdateTone(updatedAts.map((at) => updateTone(daysSince(at, now))));
}