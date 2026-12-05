import {
  ADVISORY_DISCLAIMER,
  AnalysisApiResponse,
  DetectedIndicator,
  FraudAnalysisReport,
  InputChannel,
  RecommendedAction,
  RiskLevel,
  ScamTactic,
  ThreatCategory,
  UrlInspectionResult,
} from "./schemas";

interface PatternRule {
  id: string;
  name: string;
  tacticName: string;
  protectiveAction: string;
  category: ThreatCategory;
  severity: "low" | "moderate" | "high" | "critical";
  weight: number;
  regex: RegExp;
  explanation: string;
  exploitationRisk: string;
}

const RULES: PatternRule[] = [
  {
    id: "digital_arrest",
    name: "Digital arrest / law enforcement coercion",
    tacticName: "Authority Impersonation & Fear Intimidation",
    protectiveAction:
      "Hang up immediately. Real police, CBI, and courts never conduct arrests or collect bail over video or phone calls.",
    category: "Digital arrest",
    severity: "critical",
    weight: 45,
    regex: /\b(digital arrest|non-bailable warrant|cbi|ncb|enforcement directorate|cyber crime branch|national security|money laundering|skype video|remain on video)\b/i,
    explanation:
      "Claims police, CBI, or court authority and uses arrest/warrant threats—Indian law enforcement never conducts 'digital arrests' or bail verification over phone/video calls.",
    exploitationRisk:
      "Victims are kept isolated on video calls under fear and pressured into transferring life savings to 'escrow' or 'verification' accounts.",
  },
  {
    id: "voice_clone_emergency",
    name: "Emergency relative / voice-clone transfer plea",
    tacticName: "Cloned-Voice / Family Emergency Impersonation",
    protectiveAction:
      "Hang up and call your family member directly on their real saved phone number before sending any money.",
    category: "Impersonation",
    severity: "high",
    weight: 34,
    regex: /\b(sounds like|bike accident|met with.*accident|hospital charges|upi is blocked|friend'?s upi|police station|battery is at \d+%)\b/i,
    explanation:
      "Simulates an urgent family crisis or cloned voice while directing funds to an unfamiliar third-party UPI ID.",
    exploitationRisk:
      "Emotional panic stops victims from calling their relative's real number to verify whether an emergency actually happened.",
  },
  {
    id: "secrecy_isolation",
    name: "Secrecy and isolation demand",
    tacticName: "Secrecy & Isolation",
    protectiveAction:
      "Break the isolation immediately—talk to a family member, friend, or your bank before taking any action.",
    category: "Social engineering",
    severity: "high",
    weight: 22,
    regex: /\b(do not tell|do not inform|don'?t inform|do not disconnect|don'?t hang up|don'?t call|keep.*secret|anyone else|family member|contact anyone)\b/i,
    explanation:
      "Demands that you stay on the line and avoid speaking to family or trusted advisors, which is a hallmark of high-pressure coercion.",
    exploitationRisk:
      "Prevents friends or relatives from spotting the scam and interrupting the transfer.",
  },
  {
    id: "credential_harvest",
    name: "Request to enter or share OTP, PIN, or CVV",
    tacticName: "Credential / OTP Harvesting",
    protectiveAction:
      "Never share or enter any OTP, PIN, CVV, or password—even if the caller claims it is needed to cancel or unblock a charge.",
    category: "OTP theft",
    severity: "critical",
    weight: 40,
    regex: /\b(enter|share|send|provide|submit|tell us|verify)\b[^.!?\n]{0,45}\b(otp|pin|cvv|password|passcode|mpin)\b/i,
    explanation:
      "Asks the recipient to enter, share, or submit an OTP, PIN, CVV, or password.",
    exploitationRisk:
      "Sharing an OTP or PIN allows attackers to authorize immediate bank transfers or take over your account.",
  },
  {
    id: "remote_screen_app",
    name: "Remote screen-sharing / app installation request",
    tacticName: "Remote Access & Device Takeover",
    protectiveAction:
      "Refuse to install AnyDesk, TeamViewer, RustDesk, or unknown APK files requested by any caller.",
    category: "Social engineering",
    severity: "critical",
    weight: 38,
    regex: /\b(anydesk|teamviewer|rustdesk|quicksupport|screen ?share|share your screen|install.*app|download.*apk)\b/i,
    explanation:
      "Asks you to install remote-control or screen-sharing software.",
    exploitationRisk:
      "Attackers can watch your screen to steal OTPs, banking passwords, or directly operate your banking apps.",
  },
  {
    id: "kyc_suspension",
    name: "Urgent KYC / account block threat",
    tacticName: "Artificial Urgency & Account Suspension Scare",
    protectiveAction:
      "Ignore the link and check your account status directly inside your bank's official app or branch.",
    category: "Impersonation",
    severity: "high",
    weight: 26,
    regex: /\b(kyc.*expired|update.*kyc|complete kyc|account will be blocked|account.*suspended|pan.*expired|sim.*blocked)\b/i,
    explanation:
      "Threatens imminent bank, SIM, or PAN suspension to trigger panic and rush you into clicking a link.",
    exploitationRisk:
      "Rushes victims into entering banking logins or OTPs on fake KYC portals.",
  },
  {
    id: "advance_payment_transfer",
    name: "Payment / deposit / UPI transfer demand",
    tacticName: "Financial Manipulation & Upfront Transfer Demand",
    protectiveAction:
      "Do not transfer money, pay verification bail, or approve any UPI request to prove innocence or unlock funds.",
    category: "Financial fraud",
    severity: "high",
    weight: 28,
    regex: /\b(transfer|pay|deposit|send)\b[^.!?\n]{0,50}(₹|rs\.?|inr|upi|escrow|bail|security deposit|registration fee|re-?dispatch charge|verification account)/i,
    explanation:
      "Requests an upfront transfer, bail/escrow payment, or fee via UPI or bank transfer.",
    exploitationRisk:
      "Once money is sent via UPI or instant transfer, recovery becomes very difficult.",
  },
  {
    id: "job_scam",
    name: "Unrealistic part-time / work-from-home offer",
    tacticName: "Advance-Fee Recruitment Lure",
    protectiveAction:
      "Never pay registration or prepaid-task deposits for a job. Verify openings on the company's official careers page.",
    category: "Job scam",
    severity: "high",
    weight: 25,
    regex: /\b(work from home|part[- ]time.*task|earn\s*(₹|rs\.?|inr)?\s*\d[\d,]*\s*(daily|per day)|telegram|prepaid task|liking videos)\b/i,
    explanation:
      "Promises unusually high daily earnings for simple online tasks or moves recruiting onto Telegram.",
    exploitationRisk:
      "Task scams pay small initial sums to build trust, then lock larger 'prepaid task' deposits.",
  },
  {
    id: "investment_guarantee",
    name: "Guaranteed high-return investment promise",
    tacticName: "Guaranteed-Return Financial Lure",
    protectiveAction:
      "Never invest through WhatsApp/Telegram 'VIP groups' promising guaranteed profits; verify SEBI registration first.",
    category: "Investment scam",
    severity: "high",
    weight: 28,
    regex: /\b(guarantee[sd]?\s+\d+%|300%\s*returns|zero risk|risk[- ]free|vip stock|institutional desk|double your money)\b/i,
    explanation:
      "Promises guaranteed or extraordinary returns with zero risk, which legitimate regulated investments cannot promise.",
    exploitationRisk:
      "Victims are shown fabricated profit dashboards until they try to withdraw funds.",
  },
  {
    id: "courier_lure",
    name: "Parcel / courier delivery issue lure",
    tacticName: "Courier & Customs Pretext",
    protectiveAction:
      "Track parcels only on the courier's official website typed manually—never via SMS payment links.",
    category: "Courier scam",
    severity: "moderate",
    weight: 20,
    regex: /\b(parcel|courier|package|customs|delivery)\b[^.!?\n]{0,60}\b(held|seized|incomplete address|re-?dispatch|confirm.*address)\b/i,
    explanation:
      "Claims a parcel is held or requires address confirmation/small fee.",
    exploitationRisk:
      "Used both to harvest card details via small 'redelivery fee' forms and to start fake customs/police extortion.",
  },
];

// Explicit protective disclaimer often found in legitimate bank alerts
const PROTECTIVE_BANK_LANGUAGE =
  /\b(never asks? for|never share|do not share)\b[^.!?\n]{0,40}\b(otp|pin|cvv|password)\b/i;

function computeRiskLevel(score: number): RiskLevel {
  if (score >= 75) return "CRITICAL";
  if (score >= 50) return "HIGH";
  if (score >= 25) return "MODERATE";
  return "LOW";
}

export function buildLocalFallbackAnalysis(params: {
  id: string;
  channel: InputChannel;
  content: string;
  urlInspections: UrlInspectionResult[];
  errorReason: string;
}): AnalysisApiResponse {
  const { id, channel, content, urlInspections, errorReason } = params;

  const indicators: DetectedIndicator[] = [];
  const tactics: ScamTactic[] = [];
  const quotes: string[] = [];
  const categories = new Set<ThreatCategory>();
  let score = 0;

  for (const rule of RULES) {
    const match = content.match(rule.regex);
    if (match && match[0]) {
      const exactQuote = match[0].trim();
      score += rule.weight;
      categories.add(rule.category);
      quotes.push(exactQuote);
      indicators.push({
        name: rule.name,
        evidence: exactQuote,
        explanation: rule.explanation,
        exploitation_risk: rule.exploitationRisk,
        severity: rule.severity,
        classification: "suspicious_indicator",
      });
      tactics.push({
        tactic_name: rule.tacticName,
        supporting_evidence: exactQuote,
        how_it_manipulates: `${rule.explanation} ${rule.exploitationRisk}`,
        protective_action: rule.protectiveAction,
      });
    }
  }

  // Factor in structural URL inspection findings
  for (const urlResult of urlInspections) {
    if (urlResult.heuristic_score_hint > 0) {
      score += Math.min(45, urlResult.heuristic_score_hint);
      categories.add("Phishing");
      quotes.push(urlResult.raw_input);
      indicators.push({
        name:
          urlResult.lookalike_targets.length > 0
            ? `Suspicious lookalike URL (${urlResult.lookalike_targets.join(", ")})`
            : "Suspicious URL structure",
        evidence: urlResult.raw_input,
        explanation:
          urlResult.suspicious_patterns.join("; ") ||
          "Structural URL warning signs were detected.",
        exploitation_risk:
          "Lookalike or obfuscated links can lead to credential-harvesting pages mimicking trusted services.",
        severity: urlResult.heuristic_score_hint >= 35 ? "high" : "moderate",
        classification: "suspicious_indicator",
      });
      tactics.push({
        tactic_name: "Suspicious Links & Impersonated Domains",
        supporting_evidence: urlResult.raw_input,
        how_it_manipulates:
          urlResult.suspicious_patterns.join("; ") ||
          "Lookalike URLs mimic trusted brands to steal logins or OTPs.",
        protective_action:
          "Do not open the link. Navigate to the organization only by typing its official domain or using its verified mobile app.",
      });
    }
  }

  // Context check: legitimate alert reminding user NOT to share OTP without suspicious link/ask
  if (
    PROTECTIVE_BANK_LANGUAGE.test(content) &&
    urlInspections.every((u) => u.heuristic_score_hint === 0) &&
    indicators.length === 0
  ) {
    score = Math.min(score, 10);
  }

  const finalScore = Math.max(0, Math.min(98, score));
  const riskLevel = computeRiskLevel(finalScore);
  const categoryList: ThreatCategory[] =
    categories.size > 0 ? Array.from(categories) : ["No significant threat detected"];

  const primaryThreat =
    indicators.length > 0 ? categoryList[0] : "No clear fraud pattern matched locally";

  const actions: RecommendedAction[] = [];
  let priority = 1;

  if (categories.has("Digital arrest")) {
    actions.push({
      priority: priority++,
      action: "Hang up or leave the video call immediately",
      reason:
        "Indian police, CBI, and courts never conduct 'digital arrests' or verify innocence through money transfers.",
    });
  }
  if (categories.has("OTP theft") || finalScore >= 50) {
    actions.push({
      priority: priority++,
      action: "Do not share any OTP, PIN, CVV, or password",
      reason:
        "Anyone asking you to type or read back an OTP/PIN to 'unblock' or 'verify' an account is attempting unauthorized access.",
    });
  }
  if (categories.has("Phishing") || urlInspections.some((u) => u.heuristic_score_hint > 0)) {
    actions.push({
      priority: priority++,
      action: "Do not click the link or enter personal details on it",
      reason:
        "The link shows structural signs commonly used in phishing or lookalike pages.",
    });
  }
  if (categories.has("Financial fraud") || categories.has("Job scam") || categories.has("Investment scam")) {
    actions.push({
      priority: priority++,
      action: "Do not transfer any money, deposit, or UPI payment",
      reason:
        "Legitimate employers, couriers, and government agencies do not require advance deposits to unlock wages or bail.",
    });
  }
  actions.push({
    priority: priority++,
    action: "Verify independently through official channels",
    reason:
      "Call the official customer care number on the back of your bank card or visit the official website by typing it yourself.",
  });
  actions.push({
    priority: priority++,
    action: "Keep screenshots and message logs if you suspect fraud",
    reason:
      "Preserved evidence helps cybercrime authorities (1930 / cybercrime.gov.in) trace scams.",
  });

  const immediatePlan = [
    {
      step_number: 1,
      title: finalScore >= 50 ? "Pause and stop all interaction now" : "Pause before acting",
      instruction:
        finalScore >= 50
          ? "Do not reply, click links, install any remote-access app, or send money—even if the sender claims urgency or authority."
          : "Take a moment to verify the sender independently before clicking links or replying.",
    },
    {
      step_number: 2,
      title: "Protect your codes and apps",
      instruction:
        "Never share OTPs, UPI PINs, banking passwords, or screen access with any caller or link.",
    },
    {
      step_number: 3,
      title: "Verify using a trusted source",
      instruction:
        "Check directly inside your official banking/courier app or talk with a trusted family member.",
    },
    {
      step_number: 4,
      title: "Report if money or credentials were shared",
      instruction:
        "If you already transferred funds or entered an OTP/PIN, call 1930 immediately and contact your bank via the official number on your card.",
    },
  ];

  const report: FraudAnalysisReport = {
    risk_score: finalScore,
    risk_level: riskLevel,
    primary_threat: primaryThreat,
    threat_categories: categoryList,
    summary:
      indicators.length > 0
        ? `Limited local pattern check flagged ${indicators.length} suspicious indicator(s) (${riskLevel} risk). Full AI contextual analysis was unavailable.`
        : "Limited local pattern check did not find common high-risk scam patterns in the submitted text, though full AI contextual analysis was unavailable.",
    detected_indicators: indicators,
    scam_tactics: tactics,
    evidence_quotes: Array.from(new Set(quotes)),
    explanation:
      indicators.length > 0
        ? `This result was generated by CyberProtect's limited local pattern scanner because the Gemini AI engine could not be reached. It detected patterns matching: ${indicators.map((i) => i.name).join(", ")}. Please review each quoted indicator carefully and verify independently.`
        : "This result was generated by CyberProtect's limited local pattern scanner because the Gemini AI engine could not be reached. No common keyword or URL-structure red flags were matched, but local pattern matching cannot understand subtle social engineering—stay cautious with unsolicited requests.",
    recommended_actions: actions,
    immediate_safety_plan: immediatePlan,
    confidence: "low",
    uncertainty_notes: [
      "Generated in Limited Local Heuristic Mode—NOT a full AI assessment.",
      "Local rules cannot evaluate nuanced context, unfamiliar phrasing, or newly invented scam scripts.",
    ],
    evidence_breakdown: {
      confirmed_evidence: indicators
        .filter((i) => i.severity === "critical" || i.severity === "high")
        .map((i) => `Matched text/URL artifact: "${i.evidence}"`),
      suspicious_indicators: indicators.map((i) => i.name),
      unverified_claims:
        indicators.length > 0
          ? ["Any authority, urgency, or reward claimed in the message is unverified."]
          : [],
      missing_information: [
        "Full contextual AI reasoning was unavailable for this request.",
        "Sender identity and header/phone registration could not be verified.",
      ],
    },
  };

  return {
    id,
    mode: "local_fallback",
    error_notice: errorReason,
    input_channel: channel,
    analyzed_at: new Date().toISOString(),
    content_preview: content.slice(0, 140),
    report,
    url_inspections: urlInspections.length > 0 ? urlInspections : undefined,
    disclaimer: ADVISORY_DISCLAIMER,
  };
}
