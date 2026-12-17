export const DEMO_SESSION_MINUTES = 15;

export function demoExpiresAt(from = new Date()) {
  return new Date(from.getTime() + DEMO_SESSION_MINUTES * 60 * 1000);
}