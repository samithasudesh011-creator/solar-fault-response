"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, LayoutDashboard, Sun, TriangleAlert } from "lucide-react";

const links = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/incidents", label: "Incidents", icon: TriangleAlert },
  { href: "/manual", label: "Manual Assistant", icon: BookOpen },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="border-b border-slate-800 bg-slate-900 md:w-64 md:shrink-0 md:border-b-0 md:border-r">
      <div className="flex items-center gap-3 px-4 py-4 md:px-5">
        <span className="rounded-lg bg-amber-400 p-2 text-slate-950">
          <Sun size={20} />
        </span>
        <span className="font-semibold">Solar Fault Response</span>
      </div>
      <nav className="grid grid-cols-3 gap-1 px-2 pb-3 pt-1 md:flex md:flex-col md:px-3">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-1 rounded-lg px-2 py-2 text-center text-xs transition-colors md:flex-row md:gap-3 md:px-3 md:text-left md:text-sm ${
                active
                  ? "bg-amber-400/10 text-amber-400"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
