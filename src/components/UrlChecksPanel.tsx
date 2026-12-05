"use client";

import { AlertTriangle, CheckCircle2, Info, Link2, XCircle } from "lucide-react";
import { UrlInspectionResult } from "@/lib/schemas";

interface UrlChecksPanelProps {
  inspections: UrlInspectionResult[];
}

export function UrlChecksPanel({ inspections }: UrlChecksPanelProps) {
  if (inspections.length === 0) return null;

  return (
    <section
      aria-label="URL structural inspection"
      className="print-card rounded-2xl border border-slate-800 bg-[#0d1424] p-5 sm:p-6 space-y-5"
    >
      <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400">
            <Link2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="print-text-dark text-base font-semibold text-white">
              Safe Structural URL Inspection
            </h3>
            <p className="print-muted mt-0.5 text-xs text-slate-400">
              Inspected locally without opening, resolving, or visiting the website.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {inspections.map((item, idx) => (
          <div key={`${item.raw_input}-${idx}`} className="space-y-4">
            <div className="rounded-xl border border-slate-800 bg-[#090f1d] p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Inspected Link {inspections.length > 1 ? `#${idx + 1}` : ""}
                </span>
                {item.hostname && (
                  <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs text-slate-200">
                    Host: {item.hostname}
                  </span>
                )}
              </div>
              <p className="break-all font-mono text-sm text-sky-300">
                {item.raw_input}
              </p>
              {item.lookalike_targets.length > 0 && (
                <p className="text-xs font-medium text-red-300">
                  Possible brand spoofing targeting: {item.lookalike_targets.join(", ")}
                </p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {item.checks.map((check) => {
                const icon =
                  check.status === "pass" ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  ) : check.status === "fail" ? (
                    <XCircle className="h-4 w-4 shrink-0 text-red-400" />
                  ) : check.status === "warn" ? (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                  ) : (
                    <Info className="h-4 w-4 shrink-0 text-sky-400" />
                  );

                const borderClass =
                  check.status === "fail"
                    ? "border-red-500/30 bg-red-500/5"
                    : check.status === "warn"
                    ? "border-amber-500/30 bg-amber-500/5"
                    : check.status === "pass"
                    ? "border-emerald-500/20 bg-emerald-500/5"
                    : "border-slate-800 bg-[#090f1d]";

                return (
                  <div
                    key={check.id}
                    className={`rounded-xl border p-3.5 ${borderClass}`}
                  >
                    <div className="flex items-center gap-2">
                      {icon}
                      <span className="print-text-dark text-sm font-semibold text-slate-100">
                        {check.label}
                      </span>
                    </div>
                    <p className="print-muted mt-1.5 text-xs leading-relaxed text-slate-300">
                      {check.detail}
                    </p>
                  </div>
                );
              })}
            </div>

            <p className="print-muted text-xs text-slate-400 italic">
              {item.safety_note}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
