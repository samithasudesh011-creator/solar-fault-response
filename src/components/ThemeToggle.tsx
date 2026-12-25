"use client";

import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  useEffect(() => {
    try {
      document.documentElement.classList.toggle("dark", localStorage.getItem("theme") !== "light");
    } catch {}
  }, []);

  const toggle = () => {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {}
  };

  return (
    <button type="button" onClick={toggle} aria-label="Switch light or dark theme"
      className="cursor-pointer rounded-full border border-slate-800 bg-slate-900 p-2 text-slate-100">
      <Moon size={16} className="dark:hidden" />
      <Sun size={16} className="hidden dark:block" />
    </button>
  );
}
