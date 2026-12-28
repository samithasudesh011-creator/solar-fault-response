import { requireUser } from "@/lib/auth-server";

export async function POST(request: Request) {
  const { denied } = await requireUser("admin");
  if (denied) return denied;

  const url = process.env.N8N_APPROVE_URL;
  const secret = process.env.N8N_SECRET;
  if (!url || !secret) {
    return Response.json({ error: "Server is not configured" }, { status: 500 });
  }

  const body = await request.json().catch(() => null);
  const { incident_id, decision } = body ?? {};
  if (!Number.isInteger(incident_id) || !["approved", "rejected", "resolved"].includes(decision)) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": secret },
      body: JSON.stringify({ incident_id, decision }),
      signal: AbortSignal.timeout(10000),
    });
    if (res.status === 409) {
      return Response.json({ error: "Already decided" }, { status: 409 });
    }
    if (!res.ok) {
      return Response.json({ error: "Workflow failed" }, { status: 502 });
    }
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "n8n is not reachable" }, { status: 502 });
  }
}
