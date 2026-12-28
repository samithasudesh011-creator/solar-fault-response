import { requireUser } from "@/lib/auth-server";

export async function POST(req: Request) {
  const { denied } = await requireUser();
  if (denied) return denied;

  const body = await req.json().catch(() => null);
  const question = typeof body?.question === "string" ? body.question.trim() : "";

  if (!question || question.length > 500) {
    return Response.json({ error: "Question must be 1-500 characters" }, { status: 400 });
  }

  try {
    const res = await fetch(process.env.N8N_ASK_URL!, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.N8N_SECRET!,
      },
      body: JSON.stringify({ question }),
      signal: AbortSignal.timeout(60000),
    });
    if (!res.ok) throw new Error(`n8n ${res.status}`);

    const data = await res.json();
    if (!data.ok) throw new Error("Assistant failed");

    return Response.json({ answer: data.answer, sources: data.sources ?? [] });
  } catch {
    return Response.json({ error: "Assistant is unavailable. Try again." }, { status: 502 });
  }
}
