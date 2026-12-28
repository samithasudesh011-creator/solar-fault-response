import { connection } from "next/server";
import { requireUser } from "@/lib/auth-server";

export async function GET() {
  await connection(); // Do not cache at build time

  const { user, denied } = await requireUser();
  if (denied) return denied;

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) {
    return Response.json({ error: "Server is not configured" }, { status: 500 });
  }

  const get = async (path: string) => {
    const res = await fetch(`${url}/rest/v1/${path}`, {
      headers: { apikey: key },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`Supabase ${res.status}`);
    return res.json();
  };

  try {
    const [panels, incidents, events] = await Promise.all([
      get("panels?select=*&order=id"),
      get("incidents?select=*&order=created_at.desc&limit=50"),
      get("events?select=*&order=created_at.desc&limit=50"),
    ]);
    return Response.json({ panels, incidents, events, user });
  } catch {
    return Response.json({ error: "Could not load data" }, { status: 502 });
  }
}