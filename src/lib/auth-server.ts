import { cookies } from "next/headers";
import { ACCESS_COOKIE, getUser, isConfigured, type Role, type User } from "@/lib/auth";

type Result = { user: User; denied?: never } | { user?: never; denied: Response };

// Every API route calls this, so a request is checked even if the proxy is bypassed.
export async function requireUser(role?: Role): Promise<Result> {
  const fail = (status: number, error: string) => ({ denied: Response.json({ error }, { status }) });

  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!isConfigured()) return fail(500, "Server is not configured");
  if (!token) return fail(401, "Please sign in");

  try {
    const user = await getUser(token);
    if (!user) return fail(401, "Please sign in");
    if (role === "admin" && user.role !== "admin") return fail(403, "Your account is view only");
    return { user };
  } catch {
    return fail(503, "Sign-in check failed. Try again.");
  }
}
