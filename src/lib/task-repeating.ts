export const EMPTY_REPEAT_PATTERN = "-------";

export type DayRepeatState = "-" | "o" | "x";

const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export const shortWeekdayLabels = [
  "MO",
  "TU",
  "WE",
  "TH",
  "FR",
  "SA",
  "SU",
] as const;

const dayPrefixPattern = /^(MO|TU|WE|TH|FR|SA|SU):\s*/;

export function stripRepeatingDayPrefix(name: string) {
  return name.replace(dayPrefixPattern, "");
}

export function repeatingTaskNameForScheduledDate(name: string, date: Date) {
  const base = stripRepeatingDayPrefix(name);
  const label = shortWeekdayLabels[weekdayIndex(date)];
  return `${label}: ${base}`;
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Monday = 0 … Sunday = 6 */
export function weekdayIndex(date: Date) {
  return (date.getDay() + 6) % 7;
}

export function startOfIsoWeek(date: Date) {
  const day = startOfDay(date);
  day.setDate(day.getDate() - weekdayIndex(day));
  return day;
}

/** Legacy patterns used `x` only as “on this weekday” (no `o`). */
function isLegacyRepeatPattern(pattern: string) {
  return (
    pattern.length === 7 &&
    /^[x-]{7}$/.test(pattern) &&
    pattern.includes("x") &&
    !pattern.includes("o")
  );
}

export function migrateLegacyRepeatPattern(pattern: string) {
  if (isLegacyRepeatPattern(pattern)) {
    return pattern.replace(/x/g, "o");
  }
  return normalizeRepeatPattern(pattern);
}

export function normalizeRepeatPattern(pattern: string) {
  if (pattern.length !== 7) return EMPTY_REPEAT_PATTERN;
  return pattern
    .split("")
    .map((char) => (char === "o" || char === "x" || char === "-" ? char : "-"))
    .join("");
}

export function isRepeatingPattern(pattern: string) {
  const normalized = normalizeRepeatPattern(pattern);
  return normalized !== EMPTY_REPEAT_PATTERN && /[ox]/.test(normalized);
}

export function parseRepeatingPattern(pattern: string) {
  const normalized = migrateLegacyRepeatPattern(pattern);
  return normalized.split("").map((char, index) => {
    const state = char as DayRepeatState;
    return {
      label: dayLabels[index] ?? "?",
      shortLabel: shortWeekdayLabels[index] ?? "??",
      state,
      /** On the weekly schedule (pending or done this week). */
      scheduled: state === "o" || state === "x",
      /** Done for the current week. */
      done: state === "x",
      /** @deprecated use `scheduled` */
      active: state === "o" || state === "x",
    };
  });
}

/** Set which weekdays repeat (`o`); unselected days become `-`. */
export function encodeRepeatingSchedule(daysOn: boolean[]) {
  if (daysOn.length !== 7) return EMPTY_REPEAT_PATTERN;
  const pattern = daysOn.map((on) => (on ? "o" : "-")).join("");
  return isRepeatingPattern(pattern) ? pattern : EMPTY_REPEAT_PATTERN;
}

/** Encode schedule toggles while preserving done (`x`) on days that stay enabled. */
export function encodeRepeatingScheduleFromCurrent(
  pattern: string,
  daysOn: boolean[],
) {
  if (daysOn.length !== 7) return EMPTY_REPEAT_PATTERN;
  const current = parseRepeatingPattern(pattern);
  const chars = daysOn.map((on, index) => {
    if (!on) return "-";
    return current[index]?.done ? "x" : "o";
  });
  const next = chars.join("");
  return isRepeatingPattern(next) ? next : EMPTY_REPEAT_PATTERN;
}

export function encodeRepeatingPattern(days: boolean[]) {
  return encodeRepeatingSchedule(days);
}

export function isValidRepeatingPattern(pattern: string) {
  return pattern.length === 7 && /^[-ox]{7}$/.test(pattern);
}

export function setPatternDayState(
  pattern: string,
  dayIndex: number,
  state: DayRepeatState,
) {
  const chars = migrateLegacyRepeatPattern(pattern).split("");
  if (dayIndex < 0 || dayIndex > 6) return pattern;
  chars[dayIndex] = state;
  return chars.join("");
}

export function repeatingDayState(pattern: string, date: Date): DayRepeatState {
  const normalized = migrateLegacyRepeatPattern(pattern);
  return (normalized[weekdayIndex(date)] ?? "-") as DayRepeatState;
}

export const monthWeekLabels = ["I", "II", "III", "IV"] as const;

export type RepeatingMonthlySettings = {
  repeatingMonthly: boolean;
  repeatingMonthWeeks: string;
};

/** Calendar month week bucket: 1–7 → I, 8–14 → II, 15–21 → III, 22–end → IV */
export function weekIndexInMonth(date: Date) {
  const day = date.getDate();
  if (day <= 7) return 0;
  if (day <= 14) return 1;
  if (day <= 21) return 2;
  return 3;
}

export function parseRepeatingMonthWeeks(value: string): boolean[] {
  const normalized = (value + "0000").slice(0, 4);
  return normalized.split("").map((char) => char === "1");
}

export function encodeRepeatingMonthWeeks(weeks: boolean[]) {
  return weeks
    .slice(0, 4)
    .map((on) => (on ? "1" : "0"))
    .join("")
    .padEnd(4, "0");
}

export function isRepeatingDueOn(
  pattern: string,
  date: Date,
  monthly?: RepeatingMonthlySettings,
) {
  const state = repeatingDayState(pattern, date);
  if (!(state === "o" || state === "x")) return false;
  if (!monthly?.repeatingMonthly) return true;
  const weeks = parseRepeatingMonthWeeks(monthly.repeatingMonthWeeks);
  return weeks[weekIndexInMonth(date)] ?? false;
}

export function isRepeatingDoneOn(pattern: string, date: Date) {
  return repeatingDayState(pattern, date) === "x";
}

export function isRepeatingDueToday(
  pattern: string,
  now = new Date(),
  monthly?: RepeatingMonthlySettings,
) {
  return isRepeatingDueOn(pattern, now, monthly);
}

export function isRepeatingWeekdayActiveInWeek(
  pattern: string,
  dayIndex: number,
  monthly: RepeatingMonthlySettings,
  now = new Date(),
) {
  const days = parseRepeatingPattern(pattern);
  if (!days[dayIndex]?.scheduled) return false;
  if (!monthly.repeatingMonthly) return true;
  const date = new Date(startOfIsoWeek(now));
  date.setDate(date.getDate() + dayIndex);
  return isRepeatingDueOn(pattern, date, monthly);
}

export function isRepeatingDoneToday(pattern: string, now = new Date()) {
  return isRepeatingDoneOn(pattern, now);
}

export function markRepeatingDoneOn(pattern: string, date: Date) {
  const index = weekdayIndex(date);
  if (repeatingDayState(pattern, date) === "-") return pattern;
  return setPatternDayState(pattern, index, "x");
}

export function markRepeatingPendingOn(pattern: string, date: Date) {
  const index = weekdayIndex(date);
  if (repeatingDayState(pattern, date) === "-") return pattern;
  return setPatternDayState(pattern, index, "o");
}

export function toggleRepeatingDayDone(pattern: string, dayIndex: number) {
  const day = parseRepeatingPattern(pattern)[dayIndex];
  if (!day?.scheduled) return pattern;
  return setPatternDayState(
    pattern,
    dayIndex,
    day.done ? "o" : "x",
  );
}

export function rolloverRepeatingWeek(pattern: string) {
  return migrateLegacyRepeatPattern(pattern)
    .split("")
    .map((char) => (char === "x" ? "o" : char))
    .join("");
}

export function freshWeekRepeatingFromPattern(pattern: string) {
  return migrateLegacyRepeatPattern(pattern)
    .split("")
    .map((char) => (char === "o" || char === "x" ? "o" : "-"))
    .join("");
}

export function ensureRepeatingCurrentWeek(
  repeating: string,
  repeatingWeekStart: Date | null,
  now = new Date(),
) {
  const normalized = migrateLegacyRepeatPattern(repeating);
  const currentWeekStart = startOfIsoWeek(now);
  const storedStart = repeatingWeekStart
    ? startOfIsoWeek(repeatingWeekStart)
    : null;

  if (
    !storedStart ||
    storedStart.getTime() < currentWeekStart.getTime()
  ) {
    return {
      repeating: rolloverRepeatingWeek(normalized),
      repeatingWeekStart: currentWeekStart,
      changed: true,
    };
  }

  return {
    repeating: normalized,
    repeatingWeekStart: storedStart,
    changed: normalized !== repeating || !repeatingWeekStart,
  };
}

/** Next calendar day (strictly after `from`) with pending (`o`) occurrence. */
export function nextRepeatingScheduledDate(
  from: Date,
  pattern: string,
): Date | null {
  const normalized = migrateLegacyRepeatPattern(pattern);
  if (!isRepeatingPattern(normalized)) return null;

  const base = startOfDay(from);
  for (let offset = 1; offset <= 7; offset += 1) {
    const candidate = new Date(base);
    candidate.setDate(candidate.getDate() + offset);
    if (normalized[weekdayIndex(candidate)] === "o") {
      return candidate;
    }
  }

  return null;
}