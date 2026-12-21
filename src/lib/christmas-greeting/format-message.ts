import { CHRISTMAS_BASE_GREETING } from "@/lib/christmas-greeting/constants";

/** Full card copy (email link + opened greeting). */
export function formatChristmasGreetingMessage(
  toName: string,
  fromName: string,
  extra: string,
): string {
  const trimmedExtra = extra.trim();
  const parts = [
    `Dear ${toName},`,
    "",
    CHRISTMAS_BASE_GREETING,
  ];

  if (trimmedExtra) {
    parts.push("", trimmedExtra);
  }

  parts.push("", "Kind regards,", fromName);

  return parts.join("\n");
}