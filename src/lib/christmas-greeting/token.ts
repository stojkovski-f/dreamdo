import { createHmac, timingSafeEqual } from "node:crypto";
import { CHRISTMAS_GREETING_EXPIRES_AT_MS } from "@/lib/christmas-greeting/constants";

export type ChristmasGreetingPayload = {
  v: 1;
  toName: string;
  fromName: string;
  /** Full card text (base greeting + optional extra). */
  message: string;
  exp: number;
};

function getSigningSecret(): string {
  return (
    process.env.AUTH_SECRET?.trim() ||
    "dreamdo-local-dev-secret-change-in-production"
  );
}

function signBody(body: string): string {
  return createHmac("sha256", getSigningSecret())
    .update(`christmas-greeting:v1:${body}`)
    .digest("base64url");
}

export function createChristmasGreetingToken(
  input: Omit<ChristmasGreetingPayload, "v" | "exp">,
): string {
  const payload: ChristmasGreetingPayload = {
    v: 1,
    ...input,
    exp: CHRISTMAS_GREETING_EXPIRES_AT_MS,
  };
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const sig = signBody(body);
  return `${body}.${sig}`;
}

export function verifyChristmasGreetingToken(
  token: string,
): ChristmasGreetingPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;

  const expected = signBody(body);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }

  try {
    const json = Buffer.from(body, "base64url").toString("utf8");
    const payload = JSON.parse(json) as ChristmasGreetingPayload;
    if (payload.v !== 1) return null;
    if (typeof payload.exp !== "number" || Date.now() > payload.exp) return null;
    if (
      !payload.toName ||
      !payload.fromName ||
      !payload.message ||
      typeof payload.toName !== "string" ||
      typeof payload.fromName !== "string" ||
      typeof payload.message !== "string"
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}