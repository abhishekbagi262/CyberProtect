import { z } from "zod";

export const InputChannelSchema = z.enum([
  "message",
  "url",
  "screenshot",
  "transcript",
]);

export type InputChannel = z.infer<typeof InputChannelSchema>;

export const RiskLevelSchema = z.enum(["LOW", "MODERATE", "HIGH", "CRITICAL"]);
export type RiskLevel = z.infer<typeof RiskLevelSchema>;

export const ThreatCategorySchema = z.enum([
  "Phishing",
  "Impersonation",
  "Digital arrest",
  "Financial fraud",
  "OTP theft",
  "Job scam",
  "Investment scam",
  "Courier scam",
  "Social engineering",
  "Other suspicious activity",
  "No significant threat detected",
]);
export type ThreatCategory = z.infer<typeof ThreatCategorySchema>;

export const IndicatorSeveritySchema = z.enum([
  "low",
  "moderate",
  "high",
  "critical",
]);

export const EvidenceClassificationSchema = z.enum([
  "confirmed_evidence",
  "suspicious_indicator",
  "unverified_claim",
  "missing_information",
]);

export const DetectedIndicatorSchema = z.object({
  name: z.string().min(1).max(160),
  evidence: z.string().min(1).max(600),
  explanation: z.string().min(1).max(1200),
  exploitation_risk: z.string().min(1).max(800),
  severity: IndicatorSeveritySchema,
  classification: EvidenceClassificationSchema,
});

export type DetectedIndicator = z.infer<typeof DetectedIndicatorSchema>;

export const RecommendedActionSchema = z.object({
  priority: z.number().int().min(1).max(20),
  action: z.string().min(1).max(300),
  reason: z.string().min(1).max(600),
});

export type RecommendedAction = z.infer<typeof RecommendedActionSchema>;

export const ImmediateSafetyStepSchema = z.object({
  step_number: z.number().int().min(1).max(15),
  title: z.string().min(1).max(180),
  instruction: z.string().min(1).max(800),
});

export type ImmediateSafetyStep = z.infer<typeof ImmediateSafetyStepSchema>;

export const ScamTacticSchema = z.object({
  tactic_name: z.string().min(1).max(160),
  supporting_evidence: z.string().min(1).max(600),
  how_it_manipulates: z.string().min(1).max(1000),
  protective_action: z.string().min(1).max(600),
});

export type ScamTactic = z.infer<typeof ScamTacticSchema>;

export const EvidenceBreakdownSchema = z.object({
  confirmed_evidence: z.array(z.string().max(500)).max(20),
  suspicious_indicators: z.array(z.string().max(500)).max(20),
  unverified_claims: z.array(z.string().max(500)).max(20),
  missing_information: z.array(z.string().max(500)).max(20),
});

export const FraudAnalysisReportSchema = z.object({
  risk_score: z.number().int().min(0).max(100),
  risk_level: RiskLevelSchema,
  primary_threat: z.string().min(1).max(160),
  threat_categories: z.array(ThreatCategorySchema).min(1).max(10),
  summary: z.string().min(1).max(1000),
  detected_indicators: z.array(DetectedIndicatorSchema).max(25),
  scam_tactics: z.array(ScamTacticSchema).max(12),
  evidence_quotes: z.array(z.string().max(600)).max(25),
  explanation: z.string().min(1).max(3000),
  recommended_actions: z.array(RecommendedActionSchema).min(1).max(15),
  immediate_safety_plan: z.array(ImmediateSafetyStepSchema).min(1).max(10),
  confidence: z.enum(["low", "moderate", "high"]),
  uncertainty_notes: z.array(z.string().max(600)).max(15),
  evidence_breakdown: EvidenceBreakdownSchema,
});

export type FraudAnalysisReport = z.infer<typeof FraudAnalysisReportSchema>;

export interface UrlCheckItem {
  id: string;
  label: string;
  status: "pass" | "warn" | "fail" | "info";
  detail: string;
}

export interface UrlInspectionResult {
  raw_input: string;
  normalized_url: string;
  valid_syntax: boolean;
  scheme: string | null;
  hostname: string | null;
  port: string | null;
  pathname: string | null;
  uses_https: boolean;
  is_ip_address: boolean;
  has_embedded_credentials: boolean;
  lookalike_targets: string[];
  suspicious_patterns: string[];
  redirect_indicators: string[];
  checks: UrlCheckItem[];
  heuristic_score_hint: number;
  safety_note: string;
}

export const AnalyzeRequestSchema = z.object({
  channel: InputChannelSchema,
  content: z
    .string()
    .trim()
    .min(3, "Please provide at least 3 characters to analyze.")
    .max(12000, "Submitted content exceeds the 12,000-character safety limit."),
  contextNote: z
    .string()
    .trim()
    .max(500, "Context note must be 500 characters or fewer.")
    .optional(),
});

export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;

export interface AnalysisApiResponse {
  id: string;
  mode: "ai" | "local_fallback";
  model_used?: string;
  error_notice?: string;
  input_channel: InputChannel;
  analyzed_at: string;
  content_preview: string;
  report: FraudAnalysisReport;
  url_inspections?: UrlInspectionResult[];
  disclaimer: string;
}

export const ADVISORY_DISCLAIMER =
  "Advisory Notice: CyberProtect is an independent fraud-assistance tool—not a government agency, bank, or law-enforcement authority. Risk scores estimate detected patterns in your submission and do not guarantee safety or constitute legal proof of fraud. Never share OTPs, PINs, passwords, or remote screen access based on unsolicited contact.";
