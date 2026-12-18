import {
  dateFromDateKey,
  dateKeyFromDate,
  startOfDayLocal,
} from "@/lib/calendar-dates";

export const TIME_BLOCK_COLOR_IDS = [
  "violet",
  "rose",
  "sky",
  "mint",
  "peach",
] as const;
export type TimeBlockColorId = (typeof TIME_BLOCK_COLOR_IDS)[number];

export const TIME_BLOCK_STATUSES = [
  "scheduled",
  "attended",
  "missed",
  "archived",
] as const;
export type TimeBlockStatus = (typeof TIME_BLOCK_STATUSES)[number];

const TIMELINE_DAY_START_HOUR = 6;

export type TimeBlockRecord = {
  id: string;
  dateKey: string;
  startMin: number;
  endMin: number;
  description: string;
  isEvent: boolean;
  location: string;
  eventLink: string;
  color: TimeBlockColorId;
  status: TimeBlockStatus;
};

export function timeBlockStatusOrDefault(status: string): TimeBlockStatus {
  return (TIME_BLOCK_STATUSES as readonly string[]).includes(status)
    ? (status as TimeBlockStatus)
    : "scheduled";
}

export function timeBlockIsFinished(status: TimeBlockStatus) {
  return (
    status === "attended" ||
    status === "missed" ||
    status === "archived"
  );
}

export function timeBlockIsHiddenFromAgenda(status: TimeBlockStatus) {
  return status === "missed" || status === "archived";
}

export function timeBlockDisplayLabel(block: Pick<TimeBlockRecord, "description" | "isEvent">) {
  const text = block.description.trim();
  if (text) return text;
  return block.isEvent ? "Event" : "Time block";
}

export function timeBlockStartsAt(dateKey: string, startMin: number) {
  const day = dateFromDateKey(dateKey);
  return new Date(
    day.getTime() +
      (TIMELINE_DAY_START_HOUR * 60 + startMin) * 60 * 1000,
  );
}

export function timeBlockEndsAt(dateKey: string, endMin: number) {
  const day = dateFromDateKey(dateKey);
  return new Date(
    day.getTime() +
      (TIMELINE_DAY_START_HOUR * 60 + endMin) * 60 * 1000,
  );
}

export function timeBlockIsPastEnd(
  dateKey: string,
  endMin: number,
  now: Date = new Date(),
) {
  return now.getTime() >= timeBlockEndsAt(dateKey, endMin).getTime();
}

export function timeBlockCanRevertAttendedToScheduled(
  block: Pick<TimeBlockRecord, "status" | "dateKey" | "endMin">,
  now: Date = new Date(),
) {
  return (
    block.status === "attended" &&
    !timeBlockIsPastEnd(block.dateKey, block.endMin, now)
  );
}

export function formatTimeBlockStartLabel(startMin: number) {
  const totalMinutes = TIMELINE_DAY_START_HOUR * 60 + startMin;
  const hour24 = Math.floor(totalMinutes / 60) % 24;
  const minute = totalMinutes % 60;
  const hour12 = hour24 % 12 || 12;
  const suffix = hour24 < 12 ? "am" : "pm";
  return minute === 0
    ? `${hour12}${suffix}`
    : `${hour12}:${String(minute).padStart(2, "0")}${suffix}`;
}

export function formatTimeBlockAgendaDate(dateKey: string) {
  const date = dateFromDateKey(dateKey);
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export type TimeBlockAgendaVariant = "today" | "upcoming" | "done";

export function timeBlockColorOrDefault(color: string): TimeBlockColorId {
  return (TIME_BLOCK_COLOR_IDS as readonly string[]).includes(color)
    ? (color as TimeBlockColorId)
    : "violet";
}

export function timeBlockFromPrisma(row: {
  id: string;
  date: Date;
  startMinute: number;
  endMinute: number;
  description: string;
  isEvent: boolean;
  location: string | null;
  eventLink: string | null;
  color: string;
  status: string;
}): TimeBlockRecord {
  return {
    id: row.id,
    dateKey: dateKeyFromDate(startOfDayLocal(row.date)),
    startMin: row.startMinute,
    endMin: row.endMinute,
    description: row.description,
    isEvent: row.isEvent,
    location: row.location ?? "",
    eventLink: row.eventLink ?? "",
    color: timeBlockColorOrDefault(row.color),
    status: timeBlockStatusOrDefault(row.status),
  };
}

export function timeBlockToPrismaData(block: Omit<TimeBlockRecord, "id">) {
  return {
    date: dateFromDateKey(block.dateKey),
    startMinute: block.startMin,
    endMinute: block.endMin,
    description: block.description,
    isEvent: block.isEvent,
    location: block.isEvent && block.location.trim() ? block.location.trim() : null,
    eventLink:
      block.isEvent && block.eventLink.trim() ? block.eventLink.trim() : null,
    color: block.color,
    status: block.status,
  };
}