import { headers } from "next/headers";
import { env } from "cloudflare:workers";
import { SESSION_COOKIE, verifySession } from "../lib/admin-auth";

export type ChatGPTUser = {
  userId: string;
  displayName: string;
  email: string;
  fullName: string | null;
};

// Public Cloudflare deployment: identity comes only from the signed session
// cookie issued by /api/admin-login after password verification. The old
// oai-authenticated-user-* headers are intentionally NOT trusted here.
export async function getChatGPTUser(): Promise<ChatGPTUser | null> {
  const requestHeaders = await headers();
  const cookie = requestHeaders.get("cookie") ?? "";
  const match = cookie.match(new RegExp(`(?:^|;\\s*)${SESSION_COOKIE}=([^;]+)`));
  const ok = await verifySession(match?.[1] ?? null, env.SESSION_SECRET);
  if (!ok) return null;
  const email = env.MENU_OWNER_EMAIL ?? "";
  return { userId: "owner", displayName: email, email, fullName: null };
}
