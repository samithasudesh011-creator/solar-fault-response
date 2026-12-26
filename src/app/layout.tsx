import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Sidebar from "@/components/Sidebar";
import RegisterSW from "@/components/RegisterSW";
import InstallPrompt from "@/components/InstallPrompt";

import { LiveProvider } from "@/lib/live";
import "./globals.css";

const mono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Solar Fault Response",
  description: "Demo: solar fault detection and response with simulated data",
  appleWebApp: { capable: true, title: "Solar Fault" },
  icons: { apple: "/icons/apple-180.png" },
};

export const viewport: Viewport = { themeColor: "#020617" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-slate-950 text-slate-100">
        <RegisterSW />
        <InstallPrompt />
        <LiveProvider>
          <div className="flex min-h-screen flex-col">
            <Sidebar />
            <div className="flex min-w-0 flex-1 flex-col">
                <main className="flex-1 p-3 md:p-4">{children}</main>
            </div>
          </div>
        </LiveProvider>
      </body>
    </html>
  );
}
