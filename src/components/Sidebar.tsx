"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sun } from "lucide-react";
import Header from "@/components/Header";
import InstallPrompt from "@/components/InstallPrompt";

const links = [
  { href: "/", label: "Overview" },
  { href: "/incidents", label: "Incidents" },
  { href: "/manual", label: "Manual Assistant" },
];

export default function Sidebar() {
  const pathname = usePathname();
  if (pathname === "/login") return null;

  return (
    <aside className="sticky top-0 z-40 flex min-h-13 flex-wrap items-center gap-x-6 gap-y-1 border-b border-slate-800 bg-slate-900 px-4">
      <span className="flex items-center gap-2 py-3 text-sm font-semibold">
        <Sun size={16} className="text-amber-400" /> Solar Fault Response
      </span>
      <nav className="flex gap-1 text-sm">
        {links.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}
            className={`rounded-md px-3 py-1.5 ${pathname === href ? "bg-slate-950 font-medium text-slate-100" : "text-slate-400 hover:text-slate-100"}`}>
            {label}
          </Link>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-2 py-2">
        <InstallPrompt />
        <Header />
      </div>
    </aside>
  );
}
