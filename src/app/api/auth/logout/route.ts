import { cookies } from "next/headers";
import { ACCESS_COOKIE, REFRESH_COOKIE, authFetch, isConfigured } from "@/lib/auth";

export async function POST() {
  const jar = await cookies();
  const token = jar.get(ACCESS_COOKIE)?.value;
  if (token && isConfigured()) {
    // Ends this session in Supabase. The cookies are cleared even if this fails.
    await authFetch("logout?scope=local", { method: "POST", token }).catch(() => null);
  }
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
  return Response.json({ ok: true });
}
