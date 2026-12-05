"use client";

import { useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  Info,
  Layers,
  PhoneCall,
  Printer,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { VERIFIED_SAFETY_RESOURCES } from "@/lib/safety-resources";
import { AnalysisApiResponse, RiskLevel } from "@/lib/schemas";
import { UrlChecksPanel } from "./UrlChecksPanel";

interface FraudReportViewProps {
  result: AnalysisApiResponse;
  onAnalyzeAnother: () => void;
}

const RISK_THEME: Record<
  RiskLevel,
  {
    badge: string;
    border: string;
    bar: string;
    bg: string;
    label: string;
    headline: string;
  }
> = {
  CRITICAL: {
    badge: "border-red-500/60 bg-red-500/20 text-red-200",
    border: "border-red-500/50",
    bar: "bg-red-500",
    bg: "bg-red-950/30",
    label: "CRITICAL RISK",
    headline: "Strong signs of an active scam attempt. Stop all contact now.",
  },
  HIGH: {
    badge: "border-orange-500/60 bg-orange-500/20 text-orange-200",
    border: "border-orange-500/45",
    bar: "bg-orange-500",
    bg: "bg-orange-950/25",
    label: "HIGH RISK",
    headline: "Multiple high-risk fraud indicators detected. Do not act on this request.",
  },
  MODERATE: {
    badge: "border-amber-500/50 bg-amber-500/15 text-amber-200",
    border: "border-amber-500/40",
    bar: "bg-amber-400",
    bg: "bg-amber-950/20",
    label: "MODERATE RISK",
    headline: "Suspicious signs detected. Verify independently before taking action.",
  },
  LOW: {
    badge: "border-emerald-500/50 bg-emerald-500/15 text-emerald-200",
    border: "border-emerald-500/35",
    bar: "bg-emerald-500",
    bg: "bg-emerald-950/15",
    label: "LOW RISK",
    headline: "No major fraud indicators detected in the submitted text.",
  },
};

const SEVERITY_BADGE = {
  critical: "border-red-500/40 bg-red-500/15 text-red-300",
  high: "border-orange-500/40 bg-orange-500/15 text-orange-300",
  moderate: "border-amber-500/40 bg-amber-500/15 text-amber-300",
  low: "border-slate-600 bg-slate-800 text-slate-300",
};

const CLASSIFICATION_LABEL = {
  confirmed_evidence: "Confirmed Evidence",
  suspicious_indicator: "Suspicious Indicator",
  unverified_claim: "Unverified Claim",
  missing_information: "Missing Info",
};

function formatPlainTextReport(result: AnalysisApiResponse): string {
  const { report } = result;
  const lines: string[] = [
    "CYBERPROTECT FRAUD RISK ASSESSMENT REPORT",
    "========================================",
    `Analyzed At: ${new Date(result.analyzed_at).toLocaleString()}`,
    `Input Channel: ${result.input_channel.toUpperCase()}`,
    `Analysis Mode: ${
      result.mode === "ai"
        ? `Gemini AI (${result.model_used ?? "gemini-2.5-flash"})`
        : "LIMITED LOCAL HEURISTIC MODE (NOT AI)"
    }`,
    "",
    `RISK SCORE: ${report.risk_score}/100 (${report.risk_level})`,
    `PRIMARY THREAT: ${report.primary_threat}`,
    `CATEGORIES: ${report.threat_categories.join(", ")}`,
    `CONFIDENCE: ${report.confidence.toUpperCase()}`,
    "",
    "SUMMARY",
    "-------",
    report.summary,
    "",
    "WHAT YOU SHOULD DO RIGHT NOW",
    "----------------------------",
    ...report.immediate_safety_plan.map(
      (s) => `${s.step_number}. ${s.title}: ${s.instruction}`
    ),
    "",
    "SCAM TACTIC BREAKDOWN",
    "---------------------",
    ...(report.scam_tactics.length > 0
      ? report.scam_tactics.map(
          (t, idx) =>
            `${idx + 1}. ${t.tactic_name}\n   Evidence: "${t.supporting_evidence}"\n   How It Manipulates: ${t.how_it_manipulates}\n   Protective Action: ${t.protective_action}`
        )
      : ["No manipulative scam tactics detected in submitted content."]),
    "",
    "PLAIN-ENGLISH EXPLANATION",
    "-------------------------",
    report.explanation,
    "",
    "DETECTED INDICATORS & EVIDENCE",
    "------------------------------",
    ...(report.detected_indicators.length > 0
      ? report.detected_indicators.map(
          (ind, idx) =>
            `${idx + 1}. [${ind.severity.toUpperCase()}] ${ind.name}\n   Evidence: "${ind.evidence}"\n   Why Suspicious: ${ind.explanation}\n   Exploitation Risk: ${ind.exploitation_risk}`
        )
      : ["None detected in submitted content."]),
    "",
    "RECOMMENDED ACTIONS",
    "-------------------",
    ...report.recommended_actions.map(
      (a) => `${a.priority}. ${a.action} — ${a.reason}`
    ),
    "",
    "VERIFIED OFFICIAL HELPLINES (INDIA)",
    "-----------------------------------",
    "- National Cyber Crime Helpline: 1930",
    "- National Cyber Crime Portal: https://www.cybercrime.gov.in",
    "- Emergency Services: 112",
    "",
    result.disclaimer,
  ];
  return lines.join("\n");
}

export function FraudReportView({
  result,
  onAnalyzeAnother,
}: FraudReportViewProps) {
  const { report } = result;
  const theme = RISK_THEME[report.risk_level];
  const [copied, setCopied] = useState(false);
  const [showEvidenceDetails, setShowEvidenceDetails] = useState(true);

  const handleCopySafety = async () => {
    const text = [
      `CyberProtect Assessment: ${report.risk_level} (${report.risk_score}/100) — ${report.primary_threat}`,
      "",
      "WHAT YOU SHOULD DO RIGHT NOW:",
      ...report.immediate_safety_plan.map(
        (s) => `${s.step_number}. ${s.title}: ${s.instruction}`
      ),
      "",
      "RECOMMENDED ACTIONS:",
      ...report.recommended_actions.map((a) => `- ${a.action}`),
      "",
      "Official Cyber Crime Helpline (India): 1930 | https://www.cybercrime.gov.in",
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleDownloadReport = () => {
    const content = formatPlainTextReport(result);
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cyberprotect-report-${report.risk_level.toLowerCase()}-${result.id.slice(
      0,
      8
    )}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6" aria-live="polite">
      {/* Honest Mode / Fallback Banner */}
      {result.mode === "local_fallback" && (
        <div
          role="alert"
          className="rounded-xl border border-amber-500/50 bg-amber-500/10 p-4 flex items-start gap-3"
        >
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-amber-200">
              Limited Local Heuristic Mode — Not a Full AI Assessment
            </p>
            <p className="text-xs text-amber-100/90 leading-relaxed">
              {result.error_notice ??
                "Gemini AI could not be reached, so CyberProtect ran local pattern checks only."}
            </p>
          </div>
        </div>
      )}

      {/* Critical / High Unmistakable Warning */}
      {(report.risk_level === "CRITICAL" || report.risk_level === "HIGH") && (
        <div
          role="alert"
          className="print-card rounded-2xl border-2 border-red-500/70 bg-red-950/45 p-5 sm:p-6 flex items-start gap-4"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500 text-white">
            <AlertOctagon className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-red-300">
              Urgent Fraud Warning
            </p>
            <h3 className="print-text-dark text-lg sm:text-xl font-bold text-white">
              {report.risk_level === "CRITICAL"
                ? "STOP IMMEDIATELY — Do not send money, share OTPs, or stay on this call"
                : "HIGH FRAUD RISK — Pause and verify through official channels first"}
            </h3>
            <p className="print-muted text-sm text-red-100/90 leading-relaxed">
              {theme.headline} No genuine police officer, court, bank, or employer requires secret payments, OTPs, or remote screen access.
            </p>
          </div>
        </div>
      )}

      {/* Action Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0d1424] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <span
            className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[11px] font-medium ${
              result.mode === "ai"
                ? "border-sky-500/30 bg-sky-500/10 text-sky-300"
                : "border-amber-500/40 bg-amber-500/10 text-amber-300"
            }`}
          >
            {result.mode === "ai"
              ? `Gemini AI (${result.model_used ?? "gemini-3.5-flash-lite"})`
              : "Limited Local Mode (Not AI)"}
          </span>
          {result.input_channel === "screenshot" && (
            <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-300">
              Basis: Browser OCR Text
            </span>
          )}
          {result.url_inspections && result.url_inspections.length > 0 && (
            <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-300">
              + Local URL Parser
            </span>
          )}
          <span className="hidden sm:inline">
            Analyzed {new Date(result.analyzed_at).toLocaleTimeString()}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopySafety}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-300">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Safety Plan</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownloadReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print / PDF</span>
          </button>
          <button
            type="button"
            onClick={onAnalyzeAnother}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Analyse Another</span>
          </button>
        </div>
      </div>

      {/* A & B: Risk Score + Threat Classification Card */}
      <section
        aria-label="Risk assessment overview"
        className={`print-card rounded-2xl border ${theme.border} ${theme.bg} p-6 sm:p-7 space-y-6`}
      >
        <div className="grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`rounded-md border px-2.5 py-1 font-mono text-xs font-bold tracking-wider ${theme.badge}`}
              >
                {theme.label}
              </span>
              <span className="rounded-md border border-slate-700 bg-slate-900/90 px-2.5 py-1 text-xs text-slate-300">
                Confidence:{" "}
                <strong className="capitalize text-white">
                  {report.confidence}
                </strong>
              </span>
            </div>

            <h2 className="print-text-dark text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {report.primary_threat}
            </h2>
            <p className="print-muted text-sm sm:text-base leading-relaxed text-slate-200">
              {report.summary}
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {report.threat_categories.map((cat) => (
                <span
                  key={cat}
                  className="rounded-lg border border-slate-700/90 bg-slate-900/90 px-3 py-1 text-xs font-medium text-slate-200"
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>

          {/* Visual Risk Gauge */}
          <div className="rounded-xl border border-slate-800/90 bg-[#090f1d] p-5 space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Detected Risk Score
              </span>
              <span className="font-mono text-3xl font-bold text-white">
                {report.risk_score}
                <span className="text-base font-normal text-slate-400">/100</span>
              </span>
            </div>

            <div
              role="progressbar"
              aria-valuenow={report.risk_score}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Risk score ${report.risk_score} out of 100`}
              className="h-3.5 w-full overflow-hidden rounded-full bg-slate-800"
            >
              <div
                className={`h-full transition-all duration-500 ${theme.bar}`}
                style={{ width: `${Math.max(4, report.risk_score)}%` }}
              />
            </div>

            <div className="flex justify-between font-mono text-[10px] text-slate-500">
              <span>0 LOW</span>
              <span>25 MOD</span>
              <span>50 HIGH</span>
              <span>75+ CRIT</span>
            </div>

            <p className="text-[11px] leading-relaxed text-slate-400">
              Measures detected risk indicators in the submitted text—not a mathematical probability or guarantee.
            </p>
          </div>
        </div>
      </section>

      {/* STEP 4: MOST ACTIONABLE SECTION — WHAT YOU SHOULD DO RIGHT NOW */}
      <section
        aria-label="Immediate safety plan"
        className="print-card rounded-2xl border-2 border-sky-500/45 bg-[#0b1528] p-6 sm:p-7 space-y-5"
      >
        <div className="flex items-start gap-3.5 border-b border-slate-800 pb-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500 text-slate-950">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-400">
              Immediate Safety Plan
            </p>
            <h3 className="print-text-dark text-xl font-bold text-white">
              WHAT YOU SHOULD DO RIGHT NOW
            </h3>
          </div>
        </div>

        <ol className="space-y-3.5">
          {report.immediate_safety_plan
            .slice()
            .sort((a, b) => a.step_number - b.step_number)
            .map((step) => (
              <li
                key={step.step_number}
                className="flex items-start gap-4 rounded-xl border border-slate-800 bg-[#090f1d] p-4"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/20 font-mono text-sm font-bold text-sky-300 border border-sky-500/30">
                  {step.step_number}
                </span>
                <div className="space-y-1">
                  <h4 className="print-text-dark text-base font-semibold text-white">
                    {step.title}
                  </h4>
                  <p className="print-muted text-sm leading-relaxed text-slate-300">
                    {step.instruction}
                  </p>
                </div>
              </li>
            ))}
        </ol>

        {/* Verified Reporting & Assistance Box */}
        <div className="rounded-xl border border-slate-800 bg-[#070d1a] p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-white">
            <div className="flex items-center gap-2">
              <PhoneCall className="h-4 w-4 text-sky-400" aria-hidden="true" />
              <span className="print-text-dark">
                Need Help or Already Shared Money / OTP? Use Verified Official Channels
              </span>
            </div>
            <span className="text-[11px] font-normal text-slate-400">
              CyberProtect is an independent tool, not a government authority.
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {VERIFIED_SAFETY_RESOURCES.map((res) => (
              <div
                key={res.name}
                className="rounded-lg border border-slate-800/80 bg-[#0c1322] p-3 space-y-1"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="print-text-dark text-xs font-semibold text-slate-100">
                    {res.name}
                  </span>
                  <span className="rounded bg-sky-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-300">
                    {res.contact}
                  </span>
                </div>
                <p className="print-muted text-[11px] text-slate-400 leading-relaxed">
                  {res.when_to_use}
                </p>
                {res.url && (
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="no-print inline-flex items-center gap-1 text-[11px] font-medium text-sky-400 hover:text-sky-300"
                  >
                    <span>{res.url}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DIFFERENTIATOR: SCAM TACTIC BREAKDOWN */}
      <section
        aria-label="Scam tactic breakdown"
        className="print-card rounded-2xl border border-slate-800 bg-[#0d1424] p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-start gap-3 border-b border-slate-800 pb-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400">
            <Layers className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="print-text-dark text-base sm:text-lg font-semibold text-white">
              Scam Tactic Breakdown
            </h3>
            <p className="print-muted mt-0.5 text-xs text-slate-400">
              How psychological and technical pressure techniques work—grounded in your submitted text.
            </p>
          </div>
        </div>

        {report.scam_tactics && report.scam_tactics.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {report.scam_tactics.map((tactic, idx) => (
              <div
                key={`${tactic.tactic_name}-${idx}`}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#090f1d] p-4 space-y-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="print-text-dark text-sm font-semibold text-white">
                      {tactic.tactic_name}
                    </h4>
                    <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                      Tactic #{idx + 1}
                    </span>
                  </div>

                  <div className="rounded-lg border border-amber-500/25 bg-amber-500/5 px-3 py-2 font-mono text-xs text-amber-200 break-words">
                    <span className="text-slate-400">Evidence: </span>
                    &ldquo;{tactic.supporting_evidence}&rdquo;
                  </div>

                  <p className="print-muted text-xs leading-relaxed text-slate-300">
                    <strong className="text-slate-100">How it manipulates: </strong>
                    {tactic.how_it_manipulates}
                  </p>
                </div>

                <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/5 px-3 py-2 text-xs text-emerald-200">
                  <strong className="text-emerald-300">Protective action: </strong>
                  {tactic.protective_action}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-xs leading-relaxed text-emerald-200">
            No coercive or deceptive scam tactics were identified in the submitted text. Even when no tactics are detected, never assume a message is guaranteed safe—verify unexpected requests independently.
          </div>
        )}
      </section>

      {/* D & E: Plain-English Explanation + Prioritized Recommended Actions */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section
          aria-label="Plain-English explanation"
          className="print-card rounded-2xl border border-slate-800 bg-[#0d1424] p-5 sm:p-6 space-y-3"
        >
          <div className="flex items-center gap-2 text-white">
            <Info className="h-5 w-5 text-sky-400" aria-hidden="true" />
            <h3 className="print-text-dark text-base font-semibold">
              Why CyberProtect Assessed It This Way
            </h3>
          </div>
          <p className="print-muted text-sm leading-relaxed text-slate-300 whitespace-pre-line">
            {report.explanation}
          </p>

          {report.uncertainty_notes.length > 0 && (
            <div className="mt-4 rounded-xl border border-slate-800 bg-[#090f1d] p-3.5 space-y-1.5">
              <p className="text-xs font-semibold text-slate-200">
                Confidence &amp; Uncertainty Notes
              </p>
              <ul className="space-y-1 text-xs text-slate-400 list-disc pl-4">
                {report.uncertainty_notes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section
          aria-label="Prioritized recommended actions"
          className="print-card rounded-2xl border border-slate-800 bg-[#0d1424] p-5 sm:p-6 space-y-3"
        >
          <div className="flex items-center gap-2 text-white">
            <ShieldCheck className="h-5 w-5 text-emerald-400" aria-hidden="true" />
            <h3 className="print-text-dark text-base font-semibold">
              Prioritized Safety Recommendations
            </h3>
          </div>
          <ul className="space-y-2.5">
            {report.recommended_actions
              .slice()
              .sort((a, b) => a.priority - b.priority)
              .map((rec) => (
                <li
                  key={`${rec.priority}-${rec.action}`}
                  className="rounded-xl border border-slate-800 bg-[#090f1d] p-3.5 space-y-1"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <div>
                      <p className="print-text-dark text-sm font-semibold text-slate-100">
                        {rec.action}
                      </p>
                      <p className="print-muted mt-0.5 text-xs text-slate-400 leading-relaxed">
                        {rec.reason}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
          </ul>
        </section>
      </div>

      {/* URL Structural Inspection (if applicable) */}
      {result.url_inspections && result.url_inspections.length > 0 && (
        <UrlChecksPanel inspections={result.url_inspections} />
      )}

      {/* C: Evidence Detected & Breakdown */}
      <section
        aria-label="Evidence detected"
        className="print-card rounded-2xl border border-slate-800 bg-[#0d1424] p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h3 className="print-text-dark text-base font-semibold text-white">
              Evidence Behind This Assessment
            </h3>
            <p className="print-muted mt-0.5 text-xs text-slate-400">
              Exact phrases and indicators grounded directly in the content you submitted.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowEvidenceDetails((prev) => !prev)}
            className="no-print inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            <span>{showEvidenceDetails ? "Hide Details" : "View Evidence"}</span>
            {showEvidenceDetails ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {showEvidenceDetails && (
          <div className="space-y-5">
            {report.evidence_quotes.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Exact Quotes Found in Submission
                </p>
                <div className="flex flex-wrap gap-2">
                  {report.evidence_quotes.map((quote, idx) => (
                    <span
                      key={idx}
                      className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 font-mono text-xs text-amber-200 break-all"
                    >
                      &ldquo;{quote}&rdquo;
                    </span>
                  ))}
                </div>
              </div>
            )}

            {report.detected_indicators.length > 0 ? (
              <div className="space-y-3">
                {report.detected_indicators.map((ind, idx) => (
                  <div
                    key={`${ind.name}-${idx}`}
                    className="rounded-xl border border-slate-800 bg-[#090f1d] p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="print-text-dark text-sm font-semibold text-white">
                        {ind.name}
                      </h4>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-300">
                          {CLASSIFICATION_LABEL[ind.classification]}
                        </span>
                        <span
                          className={`rounded border px-2 py-0.5 font-mono text-[11px] uppercase ${
                            SEVERITY_BADGE[ind.severity]
                          }`}
                        >
                          {ind.severity}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-800/80 bg-slate-950/70 px-3 py-2 font-mono text-xs text-slate-300 break-words">
                      <span className="text-slate-500">Detected: </span>
                      &ldquo;{ind.evidence}&rdquo;
                    </div>

                    <div className="grid gap-2 sm:grid-cols-2 text-xs">
                      <div>
                        <span className="font-semibold text-slate-200">
                          Why it is suspicious:{" "}
                        </span>
                        <span className="print-muted text-slate-300">
                          {ind.explanation}
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-200">
                          How fraudsters exploit it:{" "}
                        </span>
                        <span className="print-muted text-slate-300">
                          {ind.exploitation_risk}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-emerald-200">
                No suspicious indicators were flagged in the submitted text. Remember to still verify unexpected money or credential requests independently.
              </div>
            )}

            {/* 4-Category Evidence Distinction */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 pt-2">
              <div className="rounded-xl border border-slate-800 bg-[#090f1d] p-3.5 space-y-1.5">
                <p className="text-xs font-semibold text-emerald-300">
                  Confirmed Evidence
                </p>
                <ul className="space-y-1 text-[11px] text-slate-300 list-disc pl-3.5">
                  {report.evidence_breakdown.confirmed_evidence.length > 0 ? (
                    report.evidence_breakdown.confirmed_evidence.map((x, i) => (
                      <li key={i}>{x}</li>
                    ))
                  ) : (
                    <li className="text-slate-500">None highlighted</li>
                  )}
                </ul>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#090f1d] p-3.5 space-y-1.5">
                <p className="text-xs font-semibold text-amber-300">
                  Suspicious Indicators
                </p>
                <ul className="space-y-1 text-[11px] text-slate-300 list-disc pl-3.5">
                  {report.evidence_breakdown.suspicious_indicators.length > 0 ? (
                    report.evidence_breakdown.suspicious_indicators.map((x, i) => (
                      <li key={i}>{x}</li>
                    ))
                  ) : (
                    <li className="text-slate-500">None detected</li>
                  )}
                </ul>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#090f1d] p-3.5 space-y-1.5">
                <p className="text-xs font-semibold text-orange-300">
                  Unverified Claims
                </p>
                <ul className="space-y-1 text-[11px] text-slate-300 list-disc pl-3.5">
                  {report.evidence_breakdown.unverified_claims.length > 0 ? (
                    report.evidence_breakdown.unverified_claims.map((x, i) => (
                      <li key={i}>{x}</li>
                    ))
                  ) : (
                    <li className="text-slate-500">None identified</li>
                  )}
                </ul>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#090f1d] p-3.5 space-y-1.5">
                <p className="text-xs font-semibold text-sky-300">
                  Missing Information
                </p>
                <ul className="space-y-1 text-[11px] text-slate-300 list-disc pl-3.5">
                  {report.evidence_breakdown.missing_information.length > 0 ? (
                    report.evidence_breakdown.missing_information.map((x, i) => (
                      <li key={i}>{x}</li>
                    ))
                  ) : (
                    <li className="text-slate-500">None noted</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}
      </section>

      <p className="print-muted text-center text-xs text-slate-400 leading-relaxed px-2">
        {result.disclaimer}
      </p>
    </div>
  );
}
