import { cookies } from "next/headers";
import { ACCESS_COOKIE, REFRESH_COOKIE, authFetch, cookieOptions, isConfigured } from "@/lib/auth";

export async function POST(request: Request) {
  if (!isConfigured()) return Response.json({ error: "Server is not configured" }, { status: 500 });

  const body = await request.json().catch(() => null);
  const { email, password } = body ?? {};
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return Response.json({ error: "Enter your email and password" }, { status: 400 });
  }

  try {
    const res = await authFetch("token?grant_type=password", { method: "POST", body: { email, password } });
    if (res.status === 429) return Response.json({ error: "Too many attempts. Wait a minute." }, { status: 429 });
    if (res.status === 400) return Response.json({ error: "Wrong email or password" }, { status: 401 });
    if (!res.ok) throw new Error(`Supabase Auth ${res.status}`);

    const session = await res.json();
    const jar = await cookies();
    jar.set(ACCESS_COOKIE, session.access_token, cookieOptions);
    jar.set(REFRESH_COOKIE, session.refresh_token, cookieOptions);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Sign in is unavailable. Try again." }, { status: 502 });
  }
}
