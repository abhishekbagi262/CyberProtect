"use client";

import { Clock, Eye, ShieldCheck, Trash2 } from "lucide-react";
import { AnalysisApiResponse, RiskLevel } from "@/lib/schemas";

interface HistoryPanelProps {
  history: AnalysisApiResponse[];
  saveEnabled: boolean;
  onToggleSave: (enabled: boolean) => void;
  onSelectEntry: (entry: AnalysisApiResponse) => void;
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
  onGoToAnalyzer: () => void;
}

const BADGE_STYLES: Record<RiskLevel, string> = {
  CRITICAL: "border-red-500/40 bg-red-500/15 text-red-300",
  HIGH: "border-orange-500/40 bg-orange-500/15 text-orange-300",
  MODERATE: "border-amber-500/40 bg-amber-500/15 text-amber-300",
  LOW: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
};

const CHANNEL_LABELS = {
  message: "Message",
  url: "Website URL",
  screenshot: "Screenshot OCR",
  transcript: "Call Transcript",
};

export function HistoryPanel({
  history,
  saveEnabled,
  onToggleSave,
  onSelectEntry,
  onDeleteEntry,
  onClearAll,
  onGoToAnalyzer,
}: HistoryPanelProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-slate-800 bg-[#0d1424] p-5 sm:p-6">
        <div>
          <h2 className="text-xl font-semibold text-white">Analysis History</h2>
          <p className="mt-1 text-sm text-slate-400">
            Stored only in this browser&apos;s local storage for your convenience. Nothing is shared with other users.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200">
            <input
              type="checkbox"
              checked={saveEnabled}
              onChange={(e) => onToggleSave(e.target.checked)}
              className="h-4 w-4 rounded border-slate-600 bg-slate-800 text-sky-500 focus:ring-sky-400"
            />
            <span>Save session history locally</span>
          </label>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear All</span>
            </button>
          )}
        </div>
      </div>

      {history.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#0d1424] p-10 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-400">
            <Clock className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-white">
            No saved analyses in this browser yet
          </h3>
          <p className="mx-auto max-w-md text-sm text-slate-400">
            When you check a suspicious message, URL, screenshot, or call transcript, you can revisit the full report here.
          </p>
          <button
            type="button"
            onClick={onGoToAnalyzer}
            className="mt-2 inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Check Something Now</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 hover:border-slate-700 transition-colors"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 font-mono text-xs font-semibold ${
                      BADGE_STYLES[entry.report.risk_level]
                    }`}
                  >
                    {entry.report.risk_level} ({entry.report.risk_score}/100)
                  </span>
                  <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-xs text-slate-300">
                    {CHANNEL_LABELS[entry.input_channel]}
                  </span>
                  <span className="rounded border border-slate-800 bg-slate-950 px-2 py-0.5 text-[11px] text-slate-400">
                    {entry.mode === "ai" ? "Gemini AI" : "Local Heuristic Mode"}
                  </span>
                  <span className="text-xs text-slate-500">
                    {new Date(entry.analyzed_at).toLocaleString()}
                  </span>
                </div>
                <p className="text-sm font-semibold text-white">
                  {entry.report.primary_threat}
                </p>
                <p className="truncate text-xs text-slate-400">
                  {entry.content_preview}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onSelectEntry(entry)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-700"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>View Report</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteEntry(entry.id)}
                  aria-label="Delete this history entry"
                  className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-400 hover:border-red-500/40 hover:text-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
