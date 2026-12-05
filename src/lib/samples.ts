import { InputChannel } from "./schemas";

export interface DemoSample {
  id: string;
  title: string;
  badge: string;
  channel: InputChannel;
  description: string;
  content: string;
}

export const DEMO_SAMPLES: DemoSample[] = [
  {
    id: "digital-arrest",
    title: "Fake Police / Digital Arrest Threat",
    badge: "Critical Scam Pattern",
    channel: "transcript",
    description:
      "Caller impersonating CBI/Mumbai Police claiming an Aadhaar-linked parcel contains illegal items and demanding a Skype video stay + security deposit.",
    content: `[00:08] Caller: This is Inspector Vikram Rathore from Mumbai Cyber Crime Branch and CBI Special Cell. An international FedEx parcel booked on your Aadhaar number to Taiwan has been seized with 5 passports and 400 grams of MDMA.
[00:34] Caller: A non-bailable warrant has been issued in your name. Do NOT disconnect this call or inform any family member—this is under National Security Secrecy Act. You are now under digital arrest until verification completes.
[01:02] Caller: Join Skype video immediately and keep your camera on. To prove your bank accounts are not used for money laundering, transfer ₹98,500 as refundable RBI verification bail to the Supreme Court escrow UPI ID rbi.verify-court@okaxis within 20 minutes.`,
  },
  {
    id: "bank-kyc-otp",
    title: "Fake Bank KYC Update Asking for OTP",
    badge: "OTP / Banking Scam",
    channel: "message",
    description:
      "SMS threatening immediate account suspension unless KYC is updated via an unofficial lookalike link and 6-digit OTP.",
    content:
      "URGENT SBI ALERT: Your YONO SBI account will be BLOCKED today at 5:30 PM because your PAN KYC is expired. Click immediately to complete KYC and enter the 6-digit OTP sent to your phone: https://sbi-kyc-update-verify.xyz/login?redirect=http://198.51.100.42/otp",
  },
  {
    id: "courier-scam",
    title: "Courier Delivery Scam With Lookalike Link",
    badge: "Phishing / Courier",
    channel: "message",
    description:
      "Parcel hold notification demanding a small re-delivery fee via a spoofed courier domain.",
    content:
      "India Post / BlueDart Notice: Your parcel #IND884920 could not be delivered due to incomplete address. Confirm your delivery address and pay ₹25 re-dispatch charge within 12 hours or parcel will be returned: https://bluedart-tracking-support.top/confirm-address",
  },
  {
    id: "job-advance-fee",
    title: "Fake Work-From-Home Job (Advance Payment)",
    badge: "Job Scam",
    channel: "message",
    description:
      "Recruiter offering high daily pay for liking videos or reviewing hotels, followed by a mandatory refundable registration deposit.",
    content:
      "Congratulations! HR Team from Amazon Global Talent selected your number for part-time Work From Home task (Earn ₹3,500 - ₹7,000 daily, just 1 hour/day on Telegram). Message @hr_priya_tasks on Telegram now and pay ₹1,500 refundable security deposit via UPI to unlock your first batch of prepaid tasks.",
  },
  {
    id: "investment-guaranteed",
    title: "Fake Investment Promising Guaranteed Returns",
    badge: "Investment Scam",
    channel: "message",
    description:
      "WhatsApp VIP trading group claiming risk-free 300% institutional IPO profits and requesting screen-sharing setup.",
    content:
      "SEBI-APPROVED VIP STOCK GROUP: Our AI institutional desk guarantees 35% weekly profit and 300% returns in 15 days—ZERO risk! Minimum deposit ₹10,000 today. Install AnyDesk so our senior analyst can connect your Demat app directly for automated profit booking.",
  },
  {
    id: "voice-clone-family",
    title: "AI Voice-Clone Family Emergency Scam",
    badge: "Cloned-Voice Impersonation",
    channel: "transcript",
    description:
      "Caller sounding like a distressed relative claiming an accident/police detention and begging for an urgent secret UPI transfer.",
    content: `[00:05] Caller (sounds like son/relative, panicked, background static): Papa, please help me! I met with a minor bike accident near MG Road and the other driver is threatening to file an FIR unless I pay hospital charges right now.
[00:22] Caller: My phone battery is at 2% and my own UPI is blocked because of the panic—don't call Mom or anyone else, I don't want them to worry. Send ₹28,000 immediately to this officer's friend's UPI ID akash.help99@ybl within 5 minutes before they take me to the station!`,
  },
  {
    id: "legitimate-message",
    title: "Legitimate Bank Statement & Alert",
    badge: "Legitimate Control Sample",
    channel: "message",
    description:
      "Genuine bank communication with words like 'account', 'mobile app', and 'HDFC Bank'—demonstrates low-risk classification without false alarms.",
    content:
      "Dear Customer, your account statement for November 2026 is now available. Please log in through your bank's official mobile application to view it. Your bank never asks for your OTP, PIN, or CVV. Thank you.",
  },
  {
    id: "url-phish-sample",
    title: "Suspicious Lookalike Bank URL",
    badge: "URL Checker Sample",
    channel: "url",
    description:
      "URL using brand impersonation in subdomain, high-risk .xyz TLD, and embedded redirect parameter.",
    content: "https://hdfcbank.secure-kyc-portal.xyz/auth?next=http://203.0.113.19/verify",
  },
  {
    id: "url-legit-sample",
    title: "Legitimate Official Portal URL",
    badge: "Legitimate URL Sample",
    channel: "url",
    description:
      "Official Government of India cybercrime reporting portal URL.",
    content: "https://www.cybercrime.gov.in",
  },
];
