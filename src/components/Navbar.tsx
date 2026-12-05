"use client";

import { useState } from "react";
import { Menu, ShieldAlert, X } from "lucide-react";

export type ActiveSection = "analyzer" | "history" | "how-it-works" | "safety";

interface NavbarProps {
  activeSection: ActiveSection;
  onNavigate: (section: ActiveSection) => void;
  historyCount: number;
}

const NAV_ITEMS: Array<{ id: ActiveSection; label: string }> = [
  { id: "analyzer", label: "Check Content" },
  { id: "history", label: "Analysis History" },
  { id: "how-it-works", label: "How It Protects You" },
  { id: "safety", label: "About & Safety" },
];

export function Navbar({
  activeSection,
  onNavigate,
  historyCount,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (id: ActiveSection) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-800/90 bg-[#070b14]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={() => handleSelect("analyzer")}
          className="flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-lg p-1 -m-1"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-semibold tracking-tight text-white">
                CyberProtect
              </span>
              <span className="hidden sm:inline-block rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-300">
                Fraud Shield
              </span>
            </div>
            <p className="text-xs text-slate-400">Detect. Understand. Stop.</p>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => handleSelect(item.id)}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  active
                    ? "bg-slate-800 text-white border border-slate-700"
                    : "text-slate-300 hover:bg-slate-900 hover:text-white border border-transparent"
                }`}
              >
                <span>{item.label}</span>
                {item.id === "history" && historyCount > 0 && (
                  <span className="ml-2 inline-flex items-center justify-center rounded-full bg-sky-500/20 px-2 py-0.5 font-mono text-xs text-sky-300">
                    {historyCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="md:hidden inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-200 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-slate-800 bg-[#0b1120] px-4 py-3 space-y-1.5"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => handleSelect(item.id)}
                className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                  active
                    ? "bg-slate-800 text-white border border-slate-700"
                    : "text-slate-300 hover:bg-slate-900 hover:text-white"
                }`}
              >
                <span>{item.label}</span>
                {item.id === "history" && historyCount > 0 && (
                  <span className="rounded-full bg-sky-500/20 px-2 py-0.5 font-mono text-xs text-sky-300">
                    {historyCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
