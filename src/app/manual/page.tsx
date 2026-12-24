"use client";

import { useState } from "react";
import { BookOpen, Send } from "lucide-react";

type Result = { question: string; answer: string; sources: string[] };

const EXAMPLES = [
  "How should I clean a dusty panel?",
  "What should I check on a dead panel?",
  "What causes shading faults?",
];

export default function Page() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function ask(text: string) {
    const q = text.trim();
    if (!q || loading) return;
    setQuestion(q);
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult({ question: q, answer: data.answer, sources: data.sources });
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "Assistant is unavailable. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Manual Assistant</h1>
      <p className="mt-1 text-sm text-slate-400">Ask the maintenance manual.</p>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && ask(question)}
          maxLength={500}
          aria-label="Your question"
          placeholder="Type a maintenance question"
          className="min-w-0 flex-1 rounded-lg border border-slate-800 bg-slate-900 px-4 py-2 text-sm outline-none focus:border-amber-400"
        />
        <button
          onClick={() => ask(question)}
          disabled={loading || !question.trim()}
          className="flex items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-2 text-sm font-medium text-slate-950 disabled:opacity-50"
        >
          <Send size={16} />
          Ask
        </button>
      </div>

      <div className="mt-6" aria-live="polite">
        {loading && <p className="text-sm text-slate-400">Searching the manual…</p>}

        {error && (
          <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-300">{error}</p>
        )}

        {result && (
          <article className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <p className="text-sm text-slate-400">{result.question}</p>
            <p className="mt-3 whitespace-pre-line leading-relaxed">{result.answer}</p>
            {result.sources.length > 0 && (
              <p className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <BookOpen size={14} />
                Source: {[...new Set(result.sources)].join(", ")}
              </p>
            )}
          </article>
        )}

        {!loading && !error && !result && (
          <div>
            <p className="text-sm text-slate-400">No question yet. Try one of these:</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {EXAMPLES.map((example) => (
                <button
                  key={example}
                  onClick={() => ask(example)}
                  className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-left text-sm hover:border-amber-400"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
