function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function formatTimelineDate(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function remainingTimeBarColor(remainingRatio: number) {
  if (remainingRatio > 0.4) return "bg-green-500";
  if (remainingRatio >= 0.15) return "bg-amber-400";
  return "bg-red-500";
}

export type ProjectTimelineGeometry = {
  start: Date;
  end: Date;
  today: Date;
  elapsedPercent: number;
  remainingPercent: number;
  todayPercent: number;
  remainingRatio: number;
  pastDeadline: boolean;
};

export function computeProjectTimeline(
  createdAt: Date,
  targetDate: Date,
  now: Date,
): ProjectTimelineGeometry | null {
  const start = startOfDay(createdAt);
  const end = startOfDay(targetDate);
  const today = startOfDay(now);
  const totalMs = end.getTime() - start.getTime();
  if (totalMs <= 0) return null;

  const pastDeadline = today.getTime() > end.getTime();
  const elapsedMs = Math.max(
    0,
    Math.min(today.getTime() - start.getTime(), totalMs),
  );
  const remainingMs = Math.max(0, end.getTime() - today.getTime());

  const elapsedPercent = (elapsedMs / totalMs) * 100;
  const remainingPercent = pastDeadline ? 0 : (remainingMs / totalMs) * 100;
  const todayPercent = Math.max(
    0,
    Math.min(100, ((today.getTime() - start.getTime()) / totalMs) * 100),
  );
  const remainingRatio = remainingMs / totalMs;

  return {
    start,
    end,
    today,
    elapsedPercent,
    remainingPercent,
    todayPercent,
    remainingRatio,
    pastDeadline,
  };
}