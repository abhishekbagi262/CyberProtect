import { UrlCheckItem, UrlInspectionResult } from "./schemas";

const SHORTENER_HOSTS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "rb.gy",
  "is.gd",
  "ow.ly",
  "cutt.ly",
  "shorturl.at",
  "tiny.cc",
  "rebrand.ly",
  "lnkd.in",
  "v.gd",
]);

const HIGH_RISK_TLDS = new Set([
  "xyz",
  "top",
  "click",
  "tk",
  "ml",
  "ga",
  "cf",
  "gq",
  "icu",
  "buzz",
  "zip",
  "mov",
  "work",
  "support",
  "cam",
  "rest",
  "loan",
  "fit",
  "quest",
]);

const KNOWN_BRANDS: Array<{ name: string; officialDomains: string[]; tokens: string[] }> = [
  { name: "State Bank of India (SBI)", officialDomains: ["sbi.co.in", "onlinesbi.sbi", "onlinesbi.com"], tokens: ["sbi", "onlinesbi", "yono"] },
  { name: "HDFC Bank", officialDomains: ["hdfcbank.com"], tokens: ["hdfc", "hdfcbank"] },
  { name: "ICICI Bank", officialDomains: ["icicibank.com"], tokens: ["icici", "icicibank"] },
  { name: "Axis Bank", officialDomains: ["axisbank.com"], tokens: ["axisbank"] },
  { name: "Kotak Mahindra Bank", officialDomains: ["kotak.com"], tokens: ["kotak"] },
  { name: "Paytm", officialDomains: ["paytm.com"], tokens: ["paytm"] },
  { name: "PhonePe", officialDomains: ["phonepe.com"], tokens: ["phonepe"] },
  { name: "Google Pay / Google", officialDomains: ["google.com", "pay.google.com"], tokens: ["google", "gpay"] },
  { name: "NPCI / UPI", officialDomains: ["npci.org.in"], tokens: ["npci", "bhim", "upi"] },
  { name: "UIDAI / Aadhaar", officialDomains: ["uidai.gov.in", "myaadhaar.uidai.gov.in"], tokens: ["uidai", "aadhaar", "aadhar"] },
  { name: "Income Tax India", officialDomains: ["incometax.gov.in", "incometaxindia.gov.in"], tokens: ["incometax", "efiling"] },
  { name: "India Post", officialDomains: ["indiapost.gov.in"], tokens: ["indiapost"] },
  { name: "Blue Dart", officialDomains: ["bluedart.com"], tokens: ["bluedart"] },
  { name: "Delhivery", officialDomains: ["delhivery.com"], tokens: ["delhivery"] },
  { name: "FedEx", officialDomains: ["fedex.com"], tokens: ["fedex"] },
  { name: "DHL", officialDomains: ["dhl.com"], tokens: ["dhl"] },
  { name: "Amazon", officialDomains: ["amazon.in", "amazon.com"], tokens: ["amazon"] },
  { name: "Flipkart", officialDomains: ["flipkart.com"], tokens: ["flipkart"] },
  { name: "WhatsApp", officialDomains: ["whatsapp.com", "wa.me"], tokens: ["whatsapp"] },
  { name: "Microsoft", officialDomains: ["microsoft.com", "live.com", "office.com"], tokens: ["microsoft", "office365"] },
];

const REDIRECT_PARAM_NAMES = new Set([
  "redirect",
  "redirect_uri",
  "redirect_url",
  "url",
  "next",
  "target",
  "continue",
  "return",
  "returnurl",
  "returnto",
  "dest",
  "destination",
  "goto",
  "out",
  "link",
  "u",
]);

function normalizeHomoglyphs(input: string): string {
  return input
    .toLowerCase()
    .replace(/0/g, "o")
    .replace(/1/g, "i")
    .replace(/3/g, "e")
    .replace(/5/g, "s")
    .replace(/rn/g, "m")
    .replace(/vv/g, "w");
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

function isIpv4(host: string): boolean {
  const parts = host.split(".");
  if (parts.length !== 4) return false;
  return parts.every((p) => /^\d{1,3}$/.test(p) && Number(p) >= 0 && Number(p) <= 255);
}

function isNumericOrHexIp(host: string): boolean {
  return /^(0x[0-9a-f]+|\d{8,12})$/i.test(host) || (host.startsWith("[") && host.endsWith("]"));
}

function matchesOfficialDomain(hostname: string, officialDomains: string[]): boolean {
  const clean = hostname.toLowerCase();
  return officialDomains.some((dom) => clean === dom || clean.endsWith(`.${dom}`));
}

export function extractUrlsFromText(text: string): string[] {
  const matches = text.match(/(?:https?:\/\/|www\.)[^\s<>"')]+/gi) ?? [];
  const cleaned = matches
    .map((u) => u.replace(/[.,;!?]+$/, ""))
    .filter((u) => u.length >= 4);
  return Array.from(new Set(cleaned)).slice(0, 5);
}

/**
 * Performs safe, local lexical and structural inspection of a URL.
 * NEVER resolves DNS, opens connections, or fetches remote content.
 */
export function inspectUrlSafely(rawInput: string): UrlInspectionResult {
  const trimmed = rawInput.trim();
  const hasExplicitScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed);
  const candidate = hasExplicitScheme ? trimmed : `https://${trimmed}`;

  const checks: UrlCheckItem[] = [];
  const suspiciousPatterns: string[] = [];
  const lookalikeTargets: string[] = [];
  const redirectIndicators: string[] = [];
  let scoreHint = 0;

  let parsed: URL | null = null;
  try {
    parsed = new URL(candidate);
  } catch {
    parsed = null;
  }

  const invalidHost =
    !parsed ||
    !parsed.hostname ||
    (!parsed.hostname.includes(".") &&
      !isIpv4(parsed.hostname) &&
      !isNumericOrHexIp(parsed.hostname));

  if (!parsed || invalidHost) {
    checks.push({
      id: "syntax",
      label: "URL Syntax",
      status: "fail",
      detail: "This input does not parse as a valid standard web address.",
    });
    return {
      raw_input: rawInput,
      normalized_url: trimmed,
      valid_syntax: false,
      scheme: null,
      hostname: null,
      port: null,
      pathname: null,
      uses_https: false,
      is_ip_address: false,
      has_embedded_credentials: trimmed.includes("@"),
      lookalike_targets: [],
      suspicious_patterns: ["Malformed or non-standard URL syntax"],
      redirect_indicators: [],
      checks,
      heuristic_score_hint: 55,
      safety_note:
        "CyberProtect inspected this URL's structure locally without opening or visiting it. Malformed links are often used to confuse users or hide destinations.",
    };
  }

  const scheme = parsed.protocol.replace(":", "").toLowerCase();
  const hostname = parsed.hostname.toLowerCase();
  const usesHttps = hasExplicitScheme ? scheme === "https" : false;
  const isIp = isIpv4(hostname) || isNumericOrHexIp(hostname);
  const hasCredentials = Boolean(parsed.username || parsed.password || trimmed.includes("@"));

  // 1. Syntax check
  checks.push({
    id: "syntax",
    label: "URL Syntax",
    status: hasExplicitScheme ? "pass" : "info",
    detail: hasExplicitScheme
      ? `Valid URL structure targeting host "${hostname}".`
      : `No scheme (http/https) was included; inspected host "${hostname}" as entered.`,
  });

  // 2. HTTPS check (never equate HTTPS with safety)
  if (!hasExplicitScheme) {
    checks.push({
      id: "https",
      label: "HTTPS Encryption",
      status: "info",
      detail: "No protocol was supplied in the link. Even when HTTPS is present, scammers routinely use HTTPS on phishing domains.",
    });
  } else if (usesHttps) {
    checks.push({
      id: "https",
      label: "HTTPS Encryption",
      status: "info",
      detail: "Uses HTTPS encryption in transit. Important: HTTPS only encrypts the connection—it does NOT verify that a site is legitimate or safe.",
    });
  } else {
    scoreHint += 18;
    suspiciousPatterns.push(`Insecure "${scheme}://" scheme instead of HTTPS`);
    checks.push({
      id: "https",
      label: "HTTPS Encryption",
      status: "fail",
      detail: `Does not use HTTPS (uses "${scheme}://"). Legitimate banks, government portals, and payment pages require HTTPS.`,
    });
  }

  // 3. IP address check
  if (isIp) {
    scoreHint += 35;
    suspiciousPatterns.push(`Direct IP address used as host (${hostname})`);
    checks.push({
      id: "ip_host",
      label: "IP-Address Host",
      status: "fail",
      detail: `Uses a raw IP address (${hostname}) instead of a registered domain name—a strong indicator of unauthorized or temporary phishing infrastructure.`,
    });
  } else {
    checks.push({
      id: "ip_host",
      label: "IP-Address Host",
      status: "pass",
      detail: "Uses a domain name rather than a raw IP address.",
    });
  }

  // 4. Embedded credentials (@ trick)
  if (hasCredentials) {
    scoreHint += 35;
    suspiciousPatterns.push("Embedded username/@ symbol in URL authority");
    checks.push({
      id: "credentials",
      label: "Embedded Credentials",
      status: "fail",
      detail: "Contains an '@' credential segment before the true host. Attackers use 'https://trusted-bank.com@evil-site.xyz' to trick readers about the real destination.",
    });
  } else {
    checks.push({
      id: "credentials",
      label: "Embedded Credentials",
      status: "pass",
      detail: "No embedded username/password or '@' authority trick detected.",
    });
  }

  // 5. Subdomain & brand impersonation / lookalike check
  const labels = hostname.split(".").filter(Boolean);
  const TWO_LEVEL_PUBLIC_SUFFIXES = new Set([
    "co.in",
    "gov.in",
    "nic.in",
    "org.in",
    "ac.in",
    "net.in",
    "co.uk",
    "gov.uk",
    "com.au",
  ]);
  const lastTwo = labels.length >= 2 ? `${labels[labels.length - 2]}.${labels[labels.length - 1]}` : "";
  const suffixParts = TWO_LEVEL_PUBLIC_SUFFIXES.has(lastTwo) ? 2 : 1;
  const tld = labels.length > 0 ? labels[labels.length - 1] : "";
  const sldIndex = labels.length - 1 - suffixParts;
  const sld = sldIndex >= 0 ? labels[sldIndex] : hostname;
  const registrableDomain =
    sldIndex >= 0 ? labels.slice(sldIndex).join(".") : hostname;
  const subdomainLabels = sldIndex > 0 ? labels.slice(0, sldIndex) : [];
  const subdomainPart = subdomainLabels.join(".");

  if (subdomainLabels.length >= 2 && !isIp) {
    scoreHint += 15;
    suspiciousPatterns.push(`Deep subdomain nesting (${subdomainLabels.length} subdomain levels)`);
  }

  // Punycode / IDN homograph check
  if (hostname.includes("xn--")) {
    scoreHint += 28;
    suspiciousPatterns.push("Punycode (xn--) internationalized domain—possible homograph lookalike");
  }

  // Brand spoofing / typosquatting detection
  const normalizedHost = normalizeHomoglyphs(hostname);
  const normalizedSld = normalizeHomoglyphs(sld);

  for (const brand of KNOWN_BRANDS) {
    if (matchesOfficialDomain(hostname, brand.officialDomains)) {
      continue;
    }
    const tokenInSubdomain = brand.tokens.some(
      (t) => subdomainPart.includes(t) || normalizeHomoglyphs(subdomainPart).includes(t)
    );
    const tokenInSld = brand.tokens.some(
      (t) => sld.includes(t) || normalizedSld.includes(t)
    );
    const nearMatch = brand.tokens.some(
      (t) => t.length >= 4 && (levenshtein(sld, t) <= 1 || levenshtein(normalizedSld, t) <= 1)
    );

    if (tokenInSubdomain || tokenInSld || nearMatch || normalizedHost.includes(brand.tokens[0] + "-")) {
      lookalikeTargets.push(brand.name);
      scoreHint += 34;
      suspiciousPatterns.push(
        `Possible lookalike or brand impersonation targeting ${brand.name} on unofficial domain "${registrableDomain}"`
      );
    }
  }

  if (lookalikeTargets.length > 0) {
    checks.push({
      id: "lookalike",
      label: "Lookalike & Brand Spoofing",
      status: "fail",
      detail: `Domain "${hostname}" resembles or embeds brand terms for ${lookalikeTargets.join(", ")}, which does not match their official domains.`,
    });
  } else {
    checks.push({
      id: "lookalike",
      label: "Lookalike & Brand Spoofing",
      status: "pass",
      detail: "No obvious typosquatting or embedded brand-name spoofing detected against tracked banking/courier/government domains.",
    });
  }

  // 6. TLD, shortener, and suspicious lure words
  if (SHORTENER_HOSTS.has(hostname) || SHORTENER_HOSTS.has(registrableDomain)) {
    scoreHint += 20;
    suspiciousPatterns.push(`URL shortener (${registrableDomain}) conceals final destination`);
    checks.push({
      id: "shortener",
      label: "URL Shortener / Obfuscation",
      status: "warn",
      detail: `Uses link shortener "${registrableDomain}", which hides where the link actually goes.`,
    });
  }

  if (HIGH_RISK_TLDS.has(tld)) {
    scoreHint += 18;
    suspiciousPatterns.push(`High-abuse top-level domain (.${tld})`);
  }

  const hyphenCount = (sld.match(/-/g) ?? []).length;
  if (hyphenCount >= 2) {
    scoreHint += 12;
    suspiciousPatterns.push(`Multiple hyphens in main domain ("${sld}")`);
  }

  const lureKeywords = ["kyc", "verify", "update", "urgent", "parcel", "refund", "reward", "login", "secure", "account", "unlock", "pan", "aadhaar", "claim"];
  const matchedLureTokens = lureKeywords.filter((kw) => hostname.includes(kw));
  if (matchedLureTokens.length >= 2 || (matchedLureTokens.length >= 1 && (HIGH_RISK_TLDS.has(tld) || hyphenCount >= 1))) {
    scoreHint += 18;
    suspiciousPatterns.push(`Action-lure terms in domain name (${matchedLureTokens.join(", ")})`);
  }

  if (parsed.port && parsed.port !== "80" && parsed.port !== "443") {
    scoreHint += 15;
    suspiciousPatterns.push(`Unusual network port (:${parsed.port})`);
  }

  // 7. Redirect parameters
  parsed.searchParams.forEach((value, key) => {
    const lowerKey = key.toLowerCase();
    const lowerVal = value.toLowerCase();
    if (REDIRECT_PARAM_NAMES.has(lowerKey) || lowerVal.startsWith("http://") || lowerVal.startsWith("https://")) {
      redirectIndicators.push(`${key}=${value.slice(0, 60)}`);
    }
  });

  if (redirectIndicators.length > 0) {
    scoreHint += 18;
    suspiciousPatterns.push(`Redirect query parameter(s) detected: ${redirectIndicators.join(", ")}`);
    checks.push({
      id: "redirects",
      label: "Redirect Indicators",
      status: "warn",
      detail: `Contains query parameter(s) that may forward you to another site (${redirectIndicators[0]}).`,
    });
  } else {
    checks.push({
      id: "redirects",
      label: "Redirect Indicators",
      status: "pass",
      detail: "No open-redirect query parameters visible in the URL string.",
    });
  }

  // 8. Subdomains & unusual patterns summary check
  if (suspiciousPatterns.length > 0) {
    checks.push({
      id: "patterns",
      label: "Domain & Pattern Hygiene",
      status: scoreHint >= 35 ? "fail" : "warn",
      detail: suspiciousPatterns.join("; "),
    });
  } else {
    checks.push({
      id: "patterns",
      label: "Domain & Pattern Hygiene",
      status: "pass",
      detail: `Registrable domain "${registrableDomain}" has no obvious suspicious lexical patterns.`,
    });
  }

  const clampedScore = Math.min(95, scoreHint);

  return {
    raw_input: rawInput,
    normalized_url: parsed.toString(),
    valid_syntax: true,
    scheme,
    hostname,
    port: parsed.port || null,
    pathname: parsed.pathname || "/",
    uses_https: usesHttps,
    is_ip_address: isIp,
    has_embedded_credentials: hasCredentials,
    lookalike_targets: Array.from(new Set(lookalikeTargets)),
    suspicious_patterns: Array.from(new Set(suspiciousPatterns)),
    redirect_indicators: redirectIndicators,
    checks,
    heuristic_score_hint: clampedScore,
    safety_note:
      "Pattern inspection only: CyberProtect never opens or visits submitted URLs. A suspicious URL pattern indicates structural warning signs; conversely, a clean-looking URL is not proof that a destination is safe.",
  };
}
