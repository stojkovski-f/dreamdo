function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function daysBetween(from: Date, to: Date) {
  return Math.round((to.getTime() - from.getTime()) / 86_400_000);
}

export function describeTaskScheduledAt(
  scheduledAt: Date,
  now: Date = new Date(),
): string {
  const days = daysBetween(startOfDay(now), startOfDay(scheduledAt));
  if (days < 0) {
    const ago = -days;
    if (ago < 30) return ago === 1 ? "1 day ago" : `${ago} days ago`;
    const months = Math.max(1, Math.round(ago / 30));
    return months === 1 ? "1 month ago" : `${months} months ago`;
  }
  if (days === 0) return "today";
  if (days < 30) return days === 1 ? "in 1 day" : `in ${days} days`;
  const months = Math.max(1, Math.round(days / 30));
  return months === 1 ? "in 1 month" : `in ${months} months`;
}