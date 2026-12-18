export function startOfDayLocal(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function dateKeyFromDate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function dateFromDateKey(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function addMonths(date: Date, delta: number) {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1);
}

export function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

/** Monday = 0 … Sunday = 6 */
export function weekdayIndexMondayFirst(date: Date) {
  return (date.getDay() + 6) % 7;
}

export function formatCalendarMonthTitle(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatCalendarListDateParts(key: string) {
  const date = dateFromDateKey(key);
  const day = String(date.getDate()).padStart(2, "0");
  const month = new Intl.DateTimeFormat("en-GB", { month: "short" })
    .format(date)
    .replace(/\./g, "")
    .toUpperCase();
  return { dayMonth: `${day} ${month}`, year: String(date.getFullYear()) };
}

export function groupByDateKey<T>(
  items: T[],
  getDate: (item: T) => Date,
): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const key = dateKeyFromDate(startOfDayLocal(getDate(item)));
    const bucket = map.get(key);
    if (bucket) bucket.push(item);
    else map.set(key, [item]);
  }
  return map;
}

export function sortedDateKeys(map: Map<string, unknown>) {
  return [...map.keys()].sort();
}

export function startOfWeekMonday(date: Date) {
  const day = startOfDayLocal(date);
  const index = weekdayIndexMondayFirst(day);
  day.setDate(day.getDate() - index);
  return day;
}

export function addWeeks(weekStartMonday: Date, delta: number) {
  const next = new Date(weekStartMonday);
  next.setDate(next.getDate() + delta * 7);
  return next;
}

export function weekDayDates(weekStartMonday: Date) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStartMonday);
    date.setDate(date.getDate() + index);
    return date;
  });
}

/** ISO 8601 week number (Mon–Sun week containing `date`). */
export function isoWeekNumber(weekStartMonday: Date) {
  const days = weekDayDates(weekStartMonday);
  const thursday = days[3];
  const year = thursday.getFullYear();
  const jan4 = new Date(year, 0, 4);
  const jan4Monday = startOfWeekMonday(jan4);
  const diffDays = Math.round(
    (startOfDayLocal(thursday).getTime() - jan4Monday.getTime()) / 86_400_000,
  );
  return 1 + Math.floor(diffDays / 7);
}

export function formatWeekPageTitle(weekStartMonday: Date) {
  const start = weekDayDates(weekStartMonday)[0];
  const weekNum = String(isoWeekNumber(weekStartMonday)).padStart(2, "0");
  const monthYear = new Intl.DateTimeFormat("en-GB", {
    month: "short",
    year: "numeric",
  })
    .format(start)
    .replace(/\./g, "")
    .toUpperCase();
  return {
    line1: `WEEK ${weekNum}`,
    line2: monthYear,
  };
}

export function parseWeekStartParam(value: string | undefined) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = dateFromDateKey(value);
  if (weekdayIndexMondayFirst(date) !== 0) return null;
  return date;
}