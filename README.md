# CyberProtect — Detect. Understand. Stop.

**AI-Powered Fraud Shield for the Approach Stage of Digital Scams**

Built for **PromptWars x Quad Bengaluru — Fraud Shield: Fighting AI-Powered Scams**.

---

## Product Overview

CyberProtect is an interactive fraud-prevention web application built to help everyday smartphone users—elderly parents, first-time smartphone users, students, job seekers, and general citizens—spot and stop scams **at the approach stage**, before money, OTPs, passwords, or remote screen access are lost.

Instead of acting as a generic chatbot or static blog, CyberProtect inspects user-submitted suspicious communications, explains the exact manipulation tactics in plain English, grounds every warning in verbatim evidence from the submission, and presents an immediate numbered safety plan.

## Core Features

1. **Multi-Channel Fraud Inspection**
   - **Message Checker:** Analyze SMS, WhatsApp, email, and social media messages.
   - **URL Checker:** Dedicated structural & lexical URL analysis (syntax, HTTPS encryption, raw IP hosts, embedded `@` credentials, lookalike/typosquatted domains, Punycode, high-risk TLDs, URL shorteners, and open-redirect parameters) without ever opening or fetching the submitted URL.
   - **Screenshot Scanner (OCR):** Browser-side OCR (`tesseract.js`) extracts text from PNG/JPG/WebP screenshots locally on the user's device, allows reviewing and editing extracted text, handles poor-quality or empty OCR gracefully, and does not upload or retain screenshot images on the server.
   - **Call Transcript Checker:** Analyzes transcripts of suspicious phone or video calls for digital arrest coercion, police/CBI/customs impersonation, secrecy demands, and UPI/screen-sharing pressure.

2. **Context-Aware Gemini AI Analysis (`gemini-3.5-flash-lite`)**
   - Uses the official `@google/genai` SDK on the server with structured JSON output (`responseSchema`) validated by **Zod**.
   - Evaluates context and intent rather than blindly flagging words like `"bank"`, `"OTP"`, or `"payment"`, allowing legitimate alerts to score low risk.
   - Defends against prompt injection by isolating untrusted user submissions inside explicit delimiters and verifying quoted evidence against the original input.
   - Handles API unavailability, timeouts, rate limits, and missing keys honestly—never fabricating AI output—and offers a clearly labelled **Limited Local Heuristic Mode**.

3. **Actionable Fraud Report & Safety Plan**
   - **0–100 Risk Score** (`LOW`, `MODERATE`, `HIGH`, `CRITICAL`) with confidence and uncertainty notes.
   - **Evidence Grounding:** Displays exact verbatim quotes, what was detected, why it is suspicious, how fraudsters exploit it, and distinguishes *confirmed evidence*, *suspicious indicators*, *unverified claims*, and *missing information*.
   - **"WHAT YOU SHOULD DO RIGHT NOW":** Prominent numbered action plan with verified Indian official resources (**1930** National Cyber Crime Helpline, **https://www.cybercrime.gov.in**, **112**, and independent bank verification).
   - **Session History & Export:** Local browser session history (toggleable and clearable), copyable safety recommendations, `.txt` report download, and print/PDF stylesheet.
   - **Try a Sample:** Realistic built-in scenarios including digital arrest, fake bank KYC OTP, courier scam, prepaid WFH job scam, guaranteed-return investment scam, suspicious URLs, and a legitimate bank alert control sample.

## Architecture

```text
Browser (Next.js App Router + React + Tailwind)
 ├── Local Screenshot OCR (tesseract.js) ──> Editable text review
 ├── Local Session History (localStorage, optional & clearable)
 └── POST /api/analyze  &  POST /api/analyze-url
        ├── Request-size check (24 KB / 8 KB) & Zod validation
        ├── Safe Structural URL Inspector (src/lib/url-analyzer.ts — zero network requests)
        ├── Server-side Gemini Analyzer (src/lib/gemini-analyzer.ts — @google/genai + Zod + evidence grounding)
        └── Explicit Limited Local Heuristic Fallback (src/lib/local-fallback.ts — only when requested/AI unavailable)
```

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript)
- **UI & Styling:** React 19, Tailwind CSS v4, Lucide Icons
- **AI Engine:** Google Gemini API via `@google/genai` (`gemini-3.5-flash-lite` structured JSON output, with fallback support)
- **Schema Validation:** Zod
- **Browser OCR:** Tesseract.js
- **Hosting:** Vercel (Node.js serverless functions)

## Local Setup

1. Navigate into the project directory:
   ```bash
   cd cyberprotect
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env.local` from `.env.example` and add your Gemini API key:
   ```bash
   cp .env.example .env.local
   ```
   Set `GEMINI_API_KEY` in `.env.local`.
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:3000`.

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | Yes (for live AI mode) | Server-side Google Gemini API key. Never prefixed with `NEXT_PUBLIC_`. |
| `GEMINI_MODEL` | No | Optional Gemini model override (defaults to `gemini-3.5-flash-lite`). |

## Deployment Instructions (Vercel)

1. Push the `cyberprotect` repository to GitHub (ensure `.env.local` is not committed).
2. Import the repository into Vercel (or deploy with `vercel --prod`).
3. Add `GEMINI_API_KEY` as a **Secret** environment variable in Vercel Project Settings (Production & Preview).
4. Deploy and verify `GET /api/health` reports `ai_configured: true` and test a live analysis on the deployed URL.

## Privacy, Security & Limitations

- **Advisory Only:** Risk scores indicate detected scam patterns in submitted content; they cannot guarantee a message or website is safe or serve as a legal determination of fraud.
- **No URL Execution:** CyberProtect inspects URL syntax and structure locally without opening, resolving, or fetching submitted links.
- **No Server Persistence:** Submissions and screenshots are not stored in a backend database; session history stays strictly in your own browser `localStorage` and can be disabled or cleared at any time.
- **Prompt Injection Defense:** User submissions are treated strictly as untrusted data inside delimited blocks, and evidence quotes are verified against the submitted text.
