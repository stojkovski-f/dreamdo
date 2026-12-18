import {
  isRepeatingDueOn,
  isRepeatingPattern,
  migrateLegacyRepeatPattern,
  repeatingDayState,
  startOfIsoWeek,
  weekdayIndex,
  type RepeatingMonthlySettings,
} from "@/lib/task-repeating";

/** Longest run of due-but-not-done (`o`) days earlier this ISO week (today excluded). */
export function maxConsecutiveRepeatingMissesThisWeek(
  pattern: string,
  monthly: RepeatingMonthlySettings,
  now = new Date(),
): number {
  const normalized = migrateLegacyRepeatPattern(pattern);
  if (!isRepeatingPattern(normalized)) return 0;

  const weekStart = startOfIsoWeek(now);
  const todayIdx = weekdayIndex(now);
  let currentStreak = 0;
  let maxStreak = 0;

  for (let dayIndex = 0; dayIndex < todayIdx; dayIndex += 1) {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + dayIndex);

    if (!isRepeatingDueOn(normalized, date, monthly)) {
      currentStreak = 0;
      continue;
    }

    const state = repeatingDayState(normalized, date);
    if (state === "x") {
      currentStreak = 0;
    } else if (state === "o") {
      currentStreak += 1;
      maxStreak = Math.max(maxStreak, currentStreak);
    } else {
      currentStreak = 0;
    }
  }

  return maxStreak;
}

export function repeatingMissStreakWithinLimit(
  tasks: Array<{
    repeating: string;
    repeatingMonthly: boolean;
    repeatingMonthWeeks: string;
  }>,
  now = new Date(),
  maxAllowedConsecutiveMisses = 2,
) {
  return tasks.every((task) => {
    const max = maxConsecutiveRepeatingMissesThisWeek(
      task.repeating,
      {
        repeatingMonthly: task.repeatingMonthly,
        repeatingMonthWeeks: task.repeatingMonthWeeks,
      },
      now,
    );
    return max <= maxAllowedConsecutiveMisses;
  });
}