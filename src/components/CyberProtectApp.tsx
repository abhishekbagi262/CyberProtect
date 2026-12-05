"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import {
  AlertTriangle,
  FileText,
  Link2,
  Loader2,
  MessageSquareWarning,
  Phone,
  ScanText,
  Shield,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { DEMO_SAMPLES, DemoSample } from "@/lib/samples";
import { AnalysisApiResponse, InputChannel } from "@/lib/schemas";
import { FraudReportView } from "./FraudReportView";
import { HistoryPanel } from "./HistoryPanel";
import { AboutAndSafetySection, HowItProtectsSection } from "./InfoSections";
import { ActiveSection, Navbar } from "./Navbar";
import { ScreenshotScanner } from "./ScreenshotScanner";

const HISTORY_STORAGE_KEY = "cyberprotect_session_history_v1";
const SAVE_PREF_KEY = "cyberprotect_save_history_pref_v1";
const STORAGE_CHANGE_EVENT = "cyberprotect_storage_sync";
const EMPTY_HISTORY: AnalysisApiResponse[] = [];

function subscribeStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_CHANGE_EVENT, callback);
  };
}

let cachedHistoryRaw: string | null = null;
let cachedHistoryParsed: AnalysisApiResponse[] = EMPTY_HISTORY;

function getHistorySnapshot(): AnalysisApiResponse[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (raw === cachedHistoryRaw) return cachedHistoryParsed;
    cachedHistoryRaw = raw;
    if (!raw) {
      cachedHistoryParsed = EMPTY_HISTORY;
      return cachedHistoryParsed;
    }
    const parsed = JSON.parse(raw) as AnalysisApiResponse[];
    cachedHistoryParsed = Array.isArray(parsed) ? parsed.slice(0, 15) : EMPTY_HISTORY;
    return cachedHistoryParsed;
  } catch {
    return EMPTY_HISTORY;
  }
}

function getSavePrefSnapshot(): boolean {
  try {
    return window.localStorage.getItem(SAVE_PREF_KEY) !== "false";
  } catch {
    return true;
  }
}

interface ApiErrorState {
  message: string;
  code?: string;
  canUseLocalFallback?: boolean;
  pendingChannel?: InputChannel;
  pendingContent?: string;
}

const CHANNEL_TABS: Array<{
  id: InputChannel;
  label: string;
  shortDesc: string;
  icon: typeof MessageSquareWarning;
}> = [
  {
    id: "message",
    label: "Analyse a Message",
    shortDesc: "SMS, WhatsApp, email, or chat",
    icon: MessageSquareWarning,
  },
  {
    id: "url",
    label: "URL Checker",
    shortDesc: "Inspect a suspicious website link",
    icon: Link2,
  },
  {
    id: "screenshot",
    label: "Screenshot Scanner",
    shortDesc: "Extract & check screenshot text",
    icon: ScanText,
  },
  {
    id: "transcript",
    label: "Call Transcript",
    shortDesc: "Check a suspicious phone/video call",
    icon: Phone,
  },
];

export function CyberProtectApp() {
  const [activeSection, setActiveSection] = useState<ActiveSection>("analyzer");
  const [activeTab, setActiveTab] = useState<InputChannel>("message");

  const [messageInput, setMessageInput] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [ocrText, setOcrText] = useState("");
  const [transcriptInput, setTranscriptInput] = useState("");

  const [showSampleDrawer, setShowSampleDrawer] = useState(false);
  const [selectedSampleLabel, setSelectedSampleLabel] = useState<string | null>(
    null
  );

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [apiError, setApiError] = useState<ApiErrorState | null>(null);
  const [currentResult, setCurrentResult] =
    useState<AnalysisApiResponse | null>(null);

  const history = useSyncExternalStore(
    subscribeStorage,
    getHistorySnapshot,
    () => EMPTY_HISTORY
  );
  const saveHistoryEnabled = useSyncExternalStore(
    subscribeStorage,
    getSavePrefSnapshot,
    () => true
  );

  const reportSectionRef = useRef<HTMLDivElement | null>(null);

  const persistHistory = useCallback(
    (next: AnalysisApiResponse[], enabled = saveHistoryEnabled) => {
      try {
        if (enabled) {
          window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
          window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
        }
      } catch {
        // Ignore quota errors
      }
    },
    [saveHistoryEnabled]
  );

  const handleToggleSaveHistory = (enabled: boolean) => {
    try {
      window.localStorage.setItem(SAVE_PREF_KEY, String(enabled));
      if (!enabled) {
        window.localStorage.removeItem(HISTORY_STORAGE_KEY);
      }
      window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
    } catch {
      // Ignore
    }
  };

  const handleDeleteHistoryEntry = (id: string) => {
    const next = history.filter((item) => item.id !== id);
    persistHistory(next);
  };

  const handleClearHistory = () => {
    try {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
      window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
    } catch {
      // Ignore
    }
  };

  const runAnalysis = async (
    channel: InputChannel,
    rawContent: string,
    useLocalFallback = false
  ) => {
    const trimmed = rawContent.trim();
    if (trimmed.length < 3) {
      setApiError({
        message: "Please enter at least 3 characters before running an analysis.",
      });
      return;
    }

    setIsAnalyzing(true);
    setApiError(null);

    const controller = new AbortController();
    const clientTimeout = setTimeout(() => controller.abort(), 55_000);

    try {
      const endpoint = channel === "url" ? "/api/analyze-url" : "/api/analyze";
      const payload =
        channel === "url"
          ? { url: trimmed, useLocalFallback }
          : { channel, content: trimmed, useLocalFallback };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const rawText = await res.text();
      let data: Record<string, unknown> | null = null;
      try {
        data = JSON.parse(rawText) as Record<string, unknown>;
      } catch {
        data = null;
      }

      if (!res.ok || !data) {
        const fallbackMsg =
          res.status === 504
            ? "The server took too long to respond (HTTP 504). Please retry or run Limited Local Mode."
            : res.status >= 500
              ? `The analysis server returned an unexpected response (HTTP ${res.status}). Please retry or use Limited Local Mode.`
              : "Analysis service returned an invalid response.";

        setApiError({
          message:
            typeof data?.error === "string" ? data.error : fallbackMsg,
          code: typeof data?.code === "string" ? data.code : `HTTP_${res.status}`,
          canUseLocalFallback:
            data && typeof data.can_use_local_fallback === "boolean"
              ? data.can_use_local_fallback
              : res.status >= 500 || res.status === 429,
          pendingChannel: channel,
          pendingContent: trimmed,
        });
        return;
      }

      const result = data as unknown as AnalysisApiResponse;
      setCurrentResult(result);

      if (saveHistoryEnabled) {
        const updated = [result, ...history.filter((h) => h.id !== result.id)].slice(
          0,
          15
        );
        persistHistory(updated, true);
      }

      setTimeout(() => {
        reportSectionRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    } catch (err: unknown) {
      const isAbort =
        err instanceof Error && err.name === "AbortError";
      setApiError({
        message: isAbort
          ? "The AI request timed out after 55 seconds. Please retry or run Limited Local Mode below."
          : "Network request could not complete. Check your connection, retry AI analysis, or run Limited Local Mode below.",
        code: isAbort ? "CLIENT_TIMEOUT" : "NETWORK_ERROR",
        canUseLocalFallback: true,
        pendingChannel: channel,
        pendingContent: trimmed,
      });
    } finally {
      clearTimeout(clientTimeout);
      setIsAnalyzing(false);
    }
  };

  const handleLoadSample = (sample: DemoSample) => {
    setActiveSection("analyzer");
    setActiveTab(sample.channel);
    setApiError(null);
    setCurrentResult(null);
    setSelectedSampleLabel(sample.title);
    setShowSampleDrawer(false);

    if (sample.channel === "message") setMessageInput(sample.content);
    if (sample.channel === "url") setUrlInput(sample.content);
    if (sample.channel === "transcript") setTranscriptInput(sample.content);
    if (sample.channel === "screenshot") setOcrText(sample.content);
  };

  const handleAnalyzeAnother = () => {
    setCurrentResult(null);
    setApiError(null);
    setSelectedSampleLabel(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        historyCount={history.length}
      />

      {/* Calm Emergency Safety Strip */}
      <div className="no-print border-b border-amber-500/25 bg-amber-950/25 px-4 py-2.5 text-center text-xs text-amber-100">
        <span className="font-semibold text-amber-300">On a threatening call right now?</span>{" "}
        Police, CBI, and courts never conduct &ldquo;digital arrests&rdquo; or verify bail on video calls.{" "}
        <span className="font-semibold">Hang up first, then check here.</span>
      </div>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {activeSection === "analyzer" && (
          <div className="space-y-8">
            {/* Hero / Primary Directive */}
            <section className="no-print flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
              <div className="space-y-2.5 max-w-3xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300">
                  <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Approach-Stage Scam Prevention</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  CHECK BEFORE YOU TRUST
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Paste a suspicious message, website link, screenshot, or phone call transcript. CyberProtect inspects fraud tactics, shows exact evidence, and gives you a clear safety plan before you lose money or access.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowSampleDrawer((prev) => !prev)}
                  aria-expanded={showSampleDrawer}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#0d1424] px-4 py-2.5 text-sm font-medium text-slate-100 hover:border-sky-500/50 hover:bg-slate-900 transition-colors"
                >
                  <Sparkles className="h-4 w-4 text-sky-400" />
                  <span>{showSampleDrawer ? "Hide Samples" : `Try a sample (${DEMO_SAMPLES.length})`}</span>
                </button>
              </div>
            </section>

            {/* Quick Workflow Orientation + 1-Click Scenario Pills */}
            <div className="no-print flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-xl border border-slate-800/90 bg-[#0b1120] px-4 py-3 text-xs text-slate-300">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span>
                  <strong className="text-sky-400">1.</strong> Paste message, URL, screenshot, or call transcript
                </span>
                <span className="hidden sm:inline text-slate-600">/</span>
                <span>
                  <strong className="text-sky-400">2.</strong> AI &amp; safe URL inspection
                </span>
                <span className="hidden sm:inline text-slate-600">/</span>
                <span>
                  <strong className="text-sky-400">3.</strong> Evidence &amp; immediate safety plan
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-slate-400 mr-1">Quick load:</span>
                {DEMO_SAMPLES.filter((s) =>
                  ["digital-arrest", "bank-kyc-otp", "voice-clone-family", "legitimate-message"].includes(
                    s.id
                  )
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleLoadSample(s)}
                    className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                      s.id === "legitimate-message"
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                        : "border-slate-700 bg-slate-900 text-slate-200 hover:border-sky-500/50"
                    }`}
                  >
                    {s.id === "digital-arrest"
                      ? "Digital Arrest"
                      : s.id === "bank-kyc-otp"
                        ? "Fake Bank KYC"
                        : s.id === "voice-clone-family"
                          ? "Voice-Clone Scam"
                          : "Legitimate Alert"}
                  </button>
                ))}
              </div>
            </div>

            {/* Sample Scenarios Drawer */}
            {showSampleDrawer && (
              <section
                aria-label="Sample fraud and legitimate scenarios"
                className="no-print rounded-2xl border border-slate-800 bg-[#0d1424] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Select a Scenario to Populate the Analyzer
                    </h2>
                    <p className="text-xs text-slate-400">
                      Populates the real input field so you can run a live analysis—including a legitimate bank alert control sample.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSampleDrawer(false)}
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    Close
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {DEMO_SAMPLES.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => handleLoadSample(sample)}
                      className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#090f1d] p-3.5 text-left hover:border-sky-500/50 hover:bg-slate-900/80 transition-colors"
                    >
                      <div className="space-y-1.5">
                        <span
                          className={`inline-block rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                            sample.id.includes("legitimate") || sample.id.includes("legit")
                              ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                              : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                          }`}
                        >
                          {sample.badge}
                        </span>
                        <p className="text-sm font-semibold text-white">
                          {sample.title}
                        </p>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {sample.description}
                        </p>
                      </div>
                      <span className="mt-3 text-[11px] font-medium text-sky-400">
                        Load into {sample.channel} checker →
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Central Multi-Channel Analysis Workspace */}
            <section
              aria-label="Suspicious content submission"
              className="no-print rounded-2xl border border-slate-800 bg-[#0d1424] p-4 sm:p-6 space-y-5"
            >
              {/* Input Mode Selector */}
              <div
                role="tablist"
                aria-label="Choose what type of content you want to check"
                className="grid grid-cols-2 lg:grid-cols-4 gap-2.5"
              >
                {CHANNEL_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setApiError(null);
                      }}
                      className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                        active
                          ? "border-sky-500/60 bg-sky-500/10 text-white"
                          : "border-slate-800 bg-[#090f1d] text-slate-300 hover:border-slate-700 hover:text-white"
                      }`}
                    >
                      <Icon
                        className={`mt-0.5 h-5 w-5 shrink-0 ${
                          active ? "text-sky-400" : "text-slate-400"
                        }`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold leading-tight">
                          {tab.label}
                        </div>
                        <div className="mt-1 text-[11px] text-slate-400 leading-snug">
                          {tab.shortDesc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {selectedSampleLabel && (
                <div className="flex items-center justify-between rounded-lg border border-sky-500/25 bg-sky-500/10 px-3.5 py-2 text-xs text-sky-200">
                  <span>
                    Sample loaded: <strong>{selectedSampleLabel}</strong>. Click the button below to run live analysis.
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedSampleLabel(null)}
                    className="text-sky-300 hover:text-white"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* Tab 1: Text Message */}
              {activeTab === "message" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runAnalysis("message", messageInput);
                  }}
                  className="space-y-3"
                >
                  <label
                    htmlFor="message-input"
                    className="block text-sm font-medium text-slate-200"
                  >
                    Paste suspicious SMS, WhatsApp message, email, or social media DM
                  </label>
                  <textarea
                    id="message-input"
                    rows={6}
                    maxLength={12000}
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder="Example: 'URGENT: Your bank KYC has expired. Click here and enter OTP to avoid account freeze...'"
                    className="w-full rounded-xl border border-slate-700 bg-[#090f1d] px-4 py-3.5 text-base text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
                  />
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <p className="text-xs text-slate-400">
                      Privacy tip: remove your own active OTPs or bank passwords before checking. ({messageInput.trim().length}/12,000)
                    </p>
                    <button
                      type="submit"
                      disabled={isAnalyzing || messageInput.trim().length < 3}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-6 py-3 text-base font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          <span>Analysing Message...</span>
                        </>
                      ) : (
                        <>
                          <ShieldAlert className="h-5 w-5" />
                          <span>Analyse Message</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {/* Tab 2: URL Checker */}
              {activeTab === "url" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runAnalysis("url", urlInput);
                  }}
                  className="space-y-3"
                >
                  <label
                    htmlFor="url-input"
                    className="block text-sm font-medium text-slate-200"
                  >
                    Enter suspicious website link (CyberProtect inspects the URL safely without opening it)
                  </label>
                  <input
                    id="url-input"
                    type="text"
                    maxLength={2048}
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://example-bank-kyc-update.xyz/login"
                    className="w-full rounded-xl border border-slate-700 bg-[#090f1d] px-4 py-3.5 font-mono text-sm sm:text-base text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
                  />
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <p className="text-xs text-slate-400">
                      Checks HTTPS, IP hosts, lookalike domains, embedded &lsquo;@&rsquo; credentials, and redirect parameters.
                    </p>
                    <button
                      type="submit"
                      disabled={isAnalyzing || urlInput.trim().length < 3}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-6 py-3 text-base font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          <span>Inspecting URL...</span>
                        </>
                      ) : (
                        <>
                          <Link2 className="h-5 w-5" />
                          <span>Check URL Safely</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {/* Tab 3: Screenshot OCR */}
              {activeTab === "screenshot" && (
                <ScreenshotScanner
                  extractedText={ocrText}
                  onTextChange={setOcrText}
                  onAnalyzeText={(text) => runAnalysis("screenshot", text)}
                  isAnalyzing={isAnalyzing}
                />
              )}

              {/* Tab 4: Call Transcript */}
              {activeTab === "transcript" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runAnalysis("transcript", transcriptInput);
                  }}
                  className="space-y-3"
                >
                  <label
                    htmlFor="transcript-input"
                    className="block text-sm font-medium text-slate-200"
                  >
                    Paste or type what the caller said during the phone or video call
                  </label>
                  <textarea
                    id="transcript-input"
                    rows={6}
                    maxLength={12000}
                    value={transcriptInput}
                    onChange={(e) => setTranscriptInput(e.target.value)}
                    placeholder="Example: 'Caller claimed to be from CBI / Customs, said a parcel on my Aadhaar had illegal items, told me not to hang up or tell my family...'"
                    className="w-full rounded-xl border border-slate-700 bg-[#090f1d] px-4 py-3.5 text-base text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
                  />
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <p className="text-xs text-slate-400">
                      Detects digital arrest coercion, authority impersonation, secrecy pressure, and UPI/screen-share demands. ({transcriptInput.trim().length}/12,000)
                    </p>
                    <button
                      type="submit"
                      disabled={isAnalyzing || transcriptInput.trim().length < 3}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-6 py-3 text-base font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          <span>Analysing Call Transcript...</span>
                        </>
                      ) : (
                        <>
                          <FileText className="h-5 w-5" />
                          <span>Analyse Call Transcript</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {/* Live Analysis Progress Status */}
              {isAnalyzing && (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex items-center gap-3 rounded-xl border border-sky-500/35 bg-sky-500/10 px-4 py-3 text-xs text-sky-200"
                >
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-sky-400" />
                  <span>
                    Inspecting URL structure and evaluating scam tactics, evidence quotes, and safety steps with Gemini AI...
                  </span>
                </div>
              )}

              {/* Honest Error & Optional Limited Local Fallback */}
              {apiError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-red-200">
                        AI Analysis Could Not Complete
                      </p>
                      <p className="text-xs text-red-100/90 leading-relaxed">
                        {apiError.message}
                      </p>
                    </div>
                  </div>

                  {apiError.pendingChannel && apiError.pendingContent && (
                    <div className="flex flex-wrap items-center gap-2.5 pl-8">
                      <button
                        type="button"
                        disabled={isAnalyzing}
                        onClick={() =>
                          runAnalysis(
                            apiError.pendingChannel!,
                            apiError.pendingContent!,
                            false
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/50 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/25"
                      >
                        <span>Retry Gemini AI</span>
                      </button>
                      {apiError.canUseLocalFallback && (
                        <button
                          type="button"
                          disabled={isAnalyzing}
                          onClick={() =>
                            runAnalysis(
                              apiError.pendingChannel!,
                              apiError.pendingContent!,
                              true
                            )
                          }
                          className="inline-flex items-center gap-2 rounded-lg border border-amber-500/50 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
                        >
                          <span>Run Limited Local Check (Not AI)</span>
                        </button>
                      )}
                      <span className="text-[11px] text-slate-400">
                        Local check uses pattern &amp; URL rules only—clearly labelled as non-AI.
                      </span>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Analysis Report Output */}
            <div ref={reportSectionRef}>
              {currentResult && (
                <FraudReportView
                  result={currentResult}
                  onAnalyzeAnother={handleAnalyzeAnother}
                />
              )}
            </div>
          </div>
        )}

        {activeSection === "history" && (
          <HistoryPanel
            history={history}
            saveEnabled={saveHistoryEnabled}
            onToggleSave={handleToggleSaveHistory}
            onSelectEntry={(entry) => {
              setCurrentResult(entry);
              setActiveSection("analyzer");
              setTimeout(() => {
                reportSectionRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }, 120);
            }}
            onDeleteEntry={handleDeleteHistoryEntry}
            onClearAll={handleClearHistory}
            onGoToAnalyzer={() => setActiveSection("analyzer")}
          />
        )}

        {activeSection === "how-it-works" && (
          <HowItProtectsSection
            onStartCheck={() => setActiveSection("analyzer")}
          />
        )}

        {activeSection === "safety" && <AboutAndSafetySection />}
      </main>

      <footer className="no-print border-t border-slate-800/90 bg-[#050810] px-4 py-5 text-center text-xs text-slate-400">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            <strong className="text-slate-200">CyberProtect</strong> — Detect. Understand. Stop.
          </span>
          <span>
            Advisory fraud-shield tool. Always verify financial requests directly through official channels.
          </span>
        </div>
      </footer>
    </div>
  );
}
