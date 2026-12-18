export function dreamToMilestoneDefaults(description: string) {
  const trimmed = description.trim();
  const firstLine = trimmed.split(/\n/)[0]?.trim() ?? "";
  const title =
    firstLine.length > 120 ? `${firstLine.slice(0, 117)}…` : firstLine || "Dream";

  return { title, description: trimmed };
}