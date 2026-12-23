export default function Header() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3 md:px-8">
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <span className="h-2 w-2 rounded-full bg-slate-500" />
        Not connected
      </div>
      <span className="rounded-full border border-amber-400/40 px-3 py-1 text-xs text-amber-400">
        Simulated data
      </span>
    </header>
  );
}
