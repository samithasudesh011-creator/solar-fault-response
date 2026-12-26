import { NextResponse, type NextRequest } from "next/server";

// Password gate: without it anyone with the URL could approve jobs.
export function proxy(request: NextRequest) {
  const password = process.env.DASHBOARD_PASSWORD;
  if (!password) {
    if (process.env.NODE_ENV !== "production") return NextResponse.next();
    return new NextResponse("Set DASHBOARD_PASSWORD", { status: 500 });
  }
  if (request.headers.get("authorization") === `Basic ${btoa(`admin:${password}`)}`) {
    return NextResponse.next();
  }
  return new NextResponse("Login required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Solar Fault Response"' },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|solar-fault.apk|icons/|\\.well-known/).*)"],
};
