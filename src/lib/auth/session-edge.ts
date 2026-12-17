export const SESSION_COOKIE = "dreamdo_session";

function sessionSecret() {
  return (
    process.env.AUTH_SECRET ?? "dreamdo-local-dev-secret-change-in-production"
  );
}

function base64UrlEncode(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function signUserId(userId: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(sessionSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(userId),
  );
  return base64UrlEncode(new Uint8Array(signature));
}

export async function verifySessionToken(token: string | undefined) {
  if (!token) return null;
  const dot = token.indexOf(".");
  if (dot === -1) return null;
  const userId = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  if (!userId || !signature) return null;

  const expected = await signUserId(userId);
  if (signature.length !== expected.length) return null;

  let mismatch = 0;
  for (let i = 0; i < signature.length; i += 1) {
    mismatch |= signature.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return mismatch === 0 ? userId : null;
}