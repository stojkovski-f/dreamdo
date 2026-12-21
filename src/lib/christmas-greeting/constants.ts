/** Shown on every card before the custom or preset text. */
export const CHRISTMAS_BASE_GREETING =
  "Merry Christmas and a Happy New Year!";

export const CHRISTMAS_CUSTOM_MESSAGE_MAX_CHARS = 200;

export const CHRISTMAS_NAME_MAX_LENGTH = 80;

/** Greeting links stop working after this instant (UTC). */
export const CHRISTMAS_GREETING_EXPIRES_AT_MS = Date.parse(
  "2027-02-01T00:00:00.000Z",
);

export function isChristmasGreetingEnabled(): boolean {
  const flag = process.env.CHRISTMAS_GREETING_ENABLED?.trim().toLowerCase();
  return flag !== "false" && flag !== "0";
}
