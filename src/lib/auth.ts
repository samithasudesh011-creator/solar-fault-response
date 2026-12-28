// Supabase Auth over its REST API. Server only: the browser never sees these tokens.
export type Role = "admin" | "viewer";
export type User = { email: string; role: Role };
export type Session = { access_token: string; refresh_token: string };

export const ACCESS_COOKIE = "sf-access";
export const REFRESH_COOKIE = "sf-refresh";

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
};

export const isConfigured = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY);

export function authFetch(path: string, init: { method?: string; token?: string; body?: unknown } = {}) {
  return fetch(`${process.env.SUPABASE_URL}/auth/v1/${path}`, {
    method: init.method ?? "GET",
    headers: {
      apikey: process.env.SUPABASE_ANON_KEY!,
      "Content-Type": "application/json",
      ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
    },
    body: init.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
}

// Asks Supabase who owns the token. Returns null if the token is not valid.
export async function getUser(token: string): Promise<User | null> {
  const res = await authFetch("user", { token });
  if (res.status === 401 || res.status === 403) return null;
  if (!res.ok) throw new Error(`Supabase Auth ${res.status}`);
  const user = await res.json();
  // Anyone without the admin role is read only
  return { email: user.email, role: user.app_metadata?.role === "admin" ? "admin" : "viewer" };
}

export async function refreshSession(refreshToken: string): Promise<Session | null> {
  const res = await authFetch("token?grant_type=refresh_token", { method: "POST", body: { refresh_token: refreshToken } });
  return res.ok ? res.json() : null;
}

// Reads the expiry only. It does not prove the token is genuine; getUser does that.
export function expiresSoon(token: string) {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(part)).exp * 1000 < Date.now() + 60000;
  } catch {
    return true;
  }
}
