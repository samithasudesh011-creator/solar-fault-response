"use client";

import { useEffect, useState } from "react";

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const SKIP_KEY = "install-skipped";

export default function InstallPrompt() {
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [installed, setInstalled] = useState(true);
  const [open, setOpen] = useState(false);
  const [help, setHelp] = useState("");

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) return;

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    const timer = setTimeout(() => {
      setInstalled(false);
      try {
        setOpen(!localStorage.getItem(SKIP_KEY));
      } catch {
        setOpen(true);
      }
    }, 1500);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) return null;

  const android = /android/i.test(navigator.userAgent);

  const install = async () => {
    if (!event) {
      const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
      setHelp(
        ios
          ? "In Safari, tap Share, then Add to Home Screen."
          : "Open the browser menu and choose Install app or Add to Home screen. If it is missing, try this page in Microsoft Edge.",
      );
      return;
    }
    await event.prompt();
    const { outcome } = await event.userChoice;
    setEvent(null);
    if (outcome === "accepted") setInstalled(true);
  };

  const skip = () => {
    try {
      localStorage.setItem(SKIP_KEY, "1");
    } catch {}
    setOpen(false);
    setHelp("");
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-3 right-3 z-50 rounded-full bg-sky-400 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg"
      >
        Install app
      </button>
    );
  }

  return (
    <div className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-sm rounded-xl border border-slate-700 bg-slate-900 p-4 text-slate-100 shadow-2xl">
      <p className="font-semibold">Install Solar Fault app</p>
      <p className="mt-1 text-sm text-slate-400">{help || "Open it from your home screen like any other app."}</p>
      <div className="mt-3 flex justify-end gap-2">
        {android && (
          <a href="/solar-fault.apk" download className="rounded-lg px-4 py-2 text-sm text-sky-400">
            Download APK
          </a>
        )}
        <button onClick={skip} className="rounded-lg px-4 py-2 text-sm text-slate-300">
          Skip
        </button>
        <button onClick={install} className="rounded-lg bg-sky-400 px-4 py-2 text-sm font-semibold text-slate-950">
          Install
        </button>
      </div>
    </div>
  );
}
