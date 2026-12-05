import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CyberProtect — Detect. Understand. Stop. | AI Fraud Shield",
  description:
    "Check suspicious messages, links, screenshots, and phone call transcripts before you share money, OTPs, or personal details.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased scroll-smooth">
      <body className="min-h-full flex flex-col bg-[#070b14] text-slate-100 font-sans selection:bg-sky-500/30 selection:text-sky-100">
        {children}
      </body>
    </html>
  );
}
