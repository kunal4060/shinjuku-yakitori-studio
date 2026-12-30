// Password + signed-cookie admin auth (replaces trusted-header ChatGPT Sites auth,
// which must never be exposed on a public workers.dev URL: headers can be spoofed).
const enc = new TextEncoder();
function b64url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function unb64url(s: string): Uint8Array {
  const t = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(t + "=".repeat((4 - (t.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
export async function verifyPassword(password: string, stored: string | undefined): Promise<boolean> {
  if (!stored || !password) return false;
  const parts = stored.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2") return false;
  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations < 10000) return false;
  const salt = unb64url(parts[2]);
  const expected = unb64url(parts[3]);
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations },
    key,
    expected.length * 8,
  );
  return timingSafeEqual(new Uint8Array(bits), expected);
}
async function hmac(secret: string, data: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}
export async function createSession(secret: string): Promise<string> {
  const payload = b64url(enc.encode(JSON.stringify({ sub: "owner", exp: Date.now() + 7 * 24 * 3600 * 1000 })));
  return `${payload}.${b64url(await hmac(secret, payload))}`;
}
export async function verifySession(token: string | null, secret: string | undefined): Promise<boolean> {
  if (!token || !secret) return false;
  try {
    const parts = token.split(".");
    if (parts.length !== 2 || !parts[0] || !parts[1]) return false;
    const [payload,sig]=parts;
    if (!timingSafeEqual(unb64url(sig), await hmac(secret, payload))) return false;
    const data = JSON.parse(new TextDecoder().decode(unb64url(payload)));
    return data.sub === "owner" && typeof data.exp === "number" && data.exp > Date.now();
  } catch {
    return false;
  }
}
export const SESSION_COOKIE = "sy_admin";
