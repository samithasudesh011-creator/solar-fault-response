"use client";

import { useState, type FormEvent } from "react";
import { Sun } from "lucide-react";

const input = "w-full rounded-lg border border-slate-800 bg-slate-950 px-4 py-2 text-sm outline-none focus:border-amber-400";

export default function Page() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (res.ok) {
        window.location.assign("/");
        return;
      }
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Could not sign in");
    } catch {
      setError("Could not sign in");
    }
    setBusy(false);
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <div>
          <h1 className="flex items-center gap-2 text-lg font-semibold">
            <Sun size={18} className="text-amber-400" /> Solar Fault Response
          </h1>
          <p className="mt-1 text-sm text-slate-400">Sign in to view the array.</p>
        </div>
        <label className="block space-y-1 text-sm">
          <span className="text-slate-400">Email</span>
          <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="text-slate-400">Password</span>
          <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
        </label>
        {error && <p role="alert" className="text-sm text-rose-400">{error}</p>}
        <button type="submit" disabled={busy} className="w-full cursor-pointer rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-50">
          {busy ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}
