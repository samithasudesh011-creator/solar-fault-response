import { requireUser } from "@/lib/auth-server";

export async function POST(request: Request) {
  const { denied } = await requireUser("admin");
  if (denied) return denied;

  const url = process.env.N8N_READINGS_URL;
  const secret = process.env.N8N_SECRET;
  if (!url || !secret) {
    return Response.json({ error: "Server is not configured" }, { status: 500 });
  }

  const body = await request.json().catch(() => null);
  if (!Array.isArray(body?.readings) || body.readings.length !== 24) {
    return Response.json({ error: "Expected 24 readings" }, { status: 400 });
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": secret },
      body: JSON.stringify({ readings: body.readings }),
      signal: AbortSignal.timeout(45000),
    });
    if (!res.ok) {
      return Response.json({ error: "Workflow failed" }, { status: 502 });
    }
    return Response.json(await res.json());
  } catch {
    return Response.json({ error: "n8n is not reachable" }, { status: 502 });
  }
}

