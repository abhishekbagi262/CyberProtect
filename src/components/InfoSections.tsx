"use client";

import {
  AlertCircle,
  ExternalLink,
  FileSearch,
  Lock,
  PhoneCall,
  Shield,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { VERIFIED_SAFETY_RESOURCES } from "@/lib/safety-resources";

export function HowItProtectsSection({
  onStartCheck,
}: {
  onStartCheck: () => void;
}) {
  const pillars = [
    {
      icon: Shield,
      title: "Stops Scams at the Approach Stage",
      body: "Most fraud losses begin with a frightening call, urgent SMS, or tempting link—before any money moves. CyberProtect helps you pause and inspect the approach calmly.",
    },
    {
      icon: FileSearch,
      title: "Context-Aware AI, Not Blind Keywords",
      body: "Legitimate banks also mention 'OTP', 'payment', or 'urgent'. CyberProtect reads full intent, impersonation cues, secrecy demands, and requested actions so normal messages are not falsely flagged.",
    },
    {
      icon: UserCheck,
      title: "Evidence Grounded in Your Actual Input",
      body: "Every warning highlights exact phrases or URL structures found in what you submitted, explains why scammers use that tactic, and separates confirmed evidence from unverified claims.",
    },
    {
      icon: Lock,
      title: "Safe URL & Local Screenshot Handling",
      body: "Submitted URLs are never visited or executed by our server. Screenshots are scanned locally inside your browser using OCR so you can review and edit text before sending.",
    },
  ];

  const commonTactics = [
    {
      title: "Digital Arrest & Police/CBI Impersonation",
      detail:
        "Fraudsters claim your Aadhaar or parcel is tied to a crime and force you to stay on video call while paying 'verification bail'. Real Indian police and courts never arrest or collect bail over Skype or WhatsApp.",
    },
    {
      title: "Fake KYC & Account Block Threats",
      detail:
        "SMS messages warning your bank account or SIM will shut down today unless you open a lookalike link and submit your OTP, PIN, or CVV.",
    },
    {
      title: "Remote-Access & Screen-Share Traps",
      detail:
        "Callers pretending to help with refunds or investments ask you to install AnyDesk, TeamViewer, or RustDesk—letting them watch your OTPs and drain accounts.",
    },
    {
      title: "Prepaid Task & Guaranteed-Return Scams",
      detail:
        "Offers paying thousands daily for liking videos or promising 300% guaranteed IPO profits, demanding 'security deposits' or registration fees upfront.",
    },
    {
      title: "AI Cloned-Voice & Family Emergency Scams",
      detail:
        "Callers using synthetic or panicked voices claim a relative is in an accident or police custody, urging immediate secret UPI transfers to a stranger's account.",
    },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-800 bg-[#0d1424] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <h2 className="text-2xl font-semibold text-white">
              How CyberProtect Protects You
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Built for parents, students, job seekers, and everyday smartphone users facing pressure tactics.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartCheck}
            className="inline-flex items-center justify-center rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 shrink-0"
          >
            Check a Message Now
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-xl border border-slate-800 bg-[#090f1d] p-5 space-y-2.5"
              >
                <div className="flex items-center gap-2.5 text-sky-400">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  <h3 className="text-base font-semibold text-white">
                    {pillar.title}
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-slate-300">
                  {pillar.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-[#0d1424] p-6 sm:p-8 space-y-5">
        <h3 className="text-lg font-semibold text-white">
          Approach-Stage Scam Tactics We Detect
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {commonTactics.map((tactic) => (
            <div
              key={tactic.title}
              className="rounded-xl border border-slate-800/90 bg-[#090f1d] p-4 space-y-1.5"
            >
              <h4 className="text-sm font-semibold text-amber-300">
                {tactic.title}
              </h4>
              <p className="text-xs leading-relaxed text-slate-300">
                {tactic.detail}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function AboutAndSafetySection() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-800 bg-[#0d1424] p-6 sm:p-8 space-y-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-white">
              About, Privacy &amp; Safety Commitments
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Transparent security boundaries and verified reporting channels.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-[#090f1d] p-5 space-y-2">
            <h3 className="text-sm font-semibold text-white">
              Privacy &amp; Data Handling
            </h3>
            <ul className="space-y-2 text-xs leading-relaxed text-slate-300 list-disc pl-4">
              <li>
                No account login is required, and we do not maintain a central database of your messages or screenshots.
              </li>
              <li>
                Screenshots are processed locally inside your browser using OCR; image files are not stored on our server.
              </li>
              <li>
                Submitted URLs are checked structurally in code and are never fetched, visited, or executed.
              </li>
              <li>
                Do not paste your own bank passwords, full card numbers, or active OTPs when checking a suspicious message—remove sensitive digits before submitting if needed.
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#090f1d] p-5 space-y-2">
            <h3 className="text-sm font-semibold text-white">
              Advisory Scope &amp; Limitations
            </h3>
            <ul className="space-y-2 text-xs leading-relaxed text-slate-300 list-disc pl-4">
              <li>
                CyberProtect is an independent advisory assistance tool—it is not a government portal, bank, or law-enforcement authority.
              </li>
              <li>
                Automated risk scores (0–100) measure detected scam patterns—not a mathematical guarantee of safety or proof of fraud.
              </li>
              <li>
                A clean or low-risk result does not guarantee a sender is genuine; always verify financial requests independently.
              </li>
              <li>
                If the Gemini AI service is temporarily unreachable, CyberProtect informs you honestly and offers a clearly labelled Limited Local Heuristic Mode.
              </li>
            </ul>
          </div>
        </div>

        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
          <p className="text-xs leading-relaxed text-amber-100">
            <strong>Golden Rule:</strong> Never share an OTP, UPI PIN, ATM PIN, CVV, or screen-sharing access to &ldquo;receive&rdquo; money, &ldquo;cancel&rdquo; a charge, or &ldquo;verify&rdquo; your innocence.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-[#0d1424] p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5">
          <PhoneCall className="h-5 w-5 text-sky-400" aria-hidden="true" />
          <h3 className="text-lg font-semibold text-white">
            Verified Official Reporting &amp; Help Resources
          </h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {VERIFIED_SAFETY_RESOURCES.map((res) => (
            <div
              key={res.name}
              className="rounded-xl border border-slate-800 bg-[#090f1d] p-4 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm font-semibold text-white">{res.name}</h4>
                <span className="rounded bg-sky-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-sky-300">
                  {res.contact}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {res.description}
              </p>
              <p className="text-xs text-slate-400 leading-relaxed">
                <strong className="text-slate-200">When to use:</strong>{" "}
                {res.when_to_use}
              </p>
              {res.url && (
                <a
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 hover:text-sky-300"
                >
                  <span>Visit official portal</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
