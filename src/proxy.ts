import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, REFRESH_COOKIE, cookieOptions, expiresSoon, isConfigured, refreshSession } from "@/lib/auth";

// Sends signed-out visitors to /login and renews old sessions.
// The API routes do the real token check (see lib/auth-server.ts).
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/login" || pathname.startsWith("/api/auth/")) return NextResponse.next();

  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  if (access && !expiresSoon(access)) return NextResponse.next();

  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  const session = refresh && isConfigured() ? await refreshSession(refresh).catch(() => null) : null;
  if (session) {
    // Update the request too, so the route sees the new token
    request.cookies.set(ACCESS_COOKIE, session.access_token);
    request.cookies.set(REFRESH_COOKIE, session.refresh_token);
    const response = NextResponse.next({ request: { headers: request.headers } });
    response.cookies.set(ACCESS_COOKIE, session.access_token, cookieOptions);
    response.cookies.set(REFRESH_COOKIE, session.refresh_token, cookieOptions);
    return response;
  }

  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Please sign in" }, { status: 401 });
  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|solar-fault.apk|icons/|\\.well-known/).*)"],
};
