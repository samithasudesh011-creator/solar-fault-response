import { connection } from "next/server";

export async function GET() {
  await connection(); // build වෙලාවේ cache වෙන්න දෙන්න එපා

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
    return Response.json({ panels, incidents, events });
  } catch {
    return Response.json({ error: "Could not load data" }, { status: 502 });
  }
}