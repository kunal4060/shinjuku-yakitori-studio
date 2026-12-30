import { env } from "cloudflare:workers";
import { SESSION_COOKIE, createSession, verifyPassword } from "../../../lib/admin-auth";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (req.headers.get("sec-fetch-site") === "cross-site") return new Response(null,{status:403});
  let password = "";
  const type = req.headers.get("content-type") ?? "";
  if (type.includes("application/json")) {
    const body = await req.json().catch(() => null);
    if (body && typeof body === "object" && "password" in body && typeof body.password === "string") {
      password = body.password;
    }
  } else {
    const form = await req.formData().catch(() => new FormData());
    if (form.get("action") === "logout") return logout();
    password = String(form.get("password") ?? "");
  }
  const ok = env.SESSION_SECRET && env.MENU_OWNER_EMAIL?.trim() ? await verifyPassword(password, env.ADMIN_PASSWORD_HASH) : false;
  if (!ok) {
    await new Promise((r) => setTimeout(r, 800));
    if (type.includes("application/x-www-form-urlencoded")) {
      return new Response(null, {status:303,headers:{Location:"/admin?error=login","Cache-Control":"private, no-store"}});
    }
    return new Response("Invalid password. Go back and try again.", {
      status: 401,
      headers: { "Content-Type": "text/plain", "Cache-Control": "private, no-store" },
    });
  }
  const token = await createSession(env.SESSION_SECRET!);
  return new Response(null, {
    status: 303,
    headers: {
      Location: "/admin",
      "Set-Cookie": `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${7 * 24 * 3600}`,
      "Cache-Control": "private, no-store",
    },
  });
}

function logout() {
  return new Response(null, {
    status: 303,
    headers: {
      Location: "/admin",
      "Set-Cookie": `${SESSION_COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`,
      "Cache-Control": "private, no-store",
    },
  });
}
