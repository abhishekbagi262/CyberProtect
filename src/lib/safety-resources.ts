export interface OfficialResource {
  name: string;
  contact: string;
  url?: string;
  description: string;
  when_to_use: string;
}

export const VERIFIED_SAFETY_RESOURCES: OfficialResource[] = [
  {
    name: "National Cyber Crime Helpline (India)",
    contact: "Call 1930",
    url: "https://www.cybercrime.gov.in",
    description:
      "24x7 national helpline operated by the Indian Cyber Crime Coordination Centre (I4C), Ministry of Home Affairs, to report online financial fraud.",
    when_to_use:
      "Call immediately if you have already shared money, UPI PIN, OTP, or banking details—rapid reporting helps freeze fraudulent fund transfers.",
  },
  {
    name: "National Cyber Crime Reporting Portal",
    contact: "https://www.cybercrime.gov.in",
    url: "https://www.cybercrime.gov.in",
    description:
      "Official Government of India portal to file formal complaints for financial cyber fraud, impersonation, blackmail, and digital scams.",
    when_to_use:
      "Use to lodge a written complaint with screenshots, call logs, transaction IDs, and suspicious URLs.",
  },
  {
    name: "Your Bank's Official Helpline",
    contact: "Number printed on the back of your debit/credit card or bank passbook",
    description:
      "Always look up your bank's support number independently from your physical card, bank passbook, or official mobile app—never from an SMS or caller.",
    when_to_use:
      "Contact immediately to block your card, freeze UPI/netbanking, or verify whether an alert is real.",
  },
  {
    name: "Emergency Services (India)",
    contact: "Call 112",
    description:
      "National emergency response number for immediate physical danger, active coercion, or severe intimidation.",
    when_to_use:
      "Call if a caller threatens your physical safety or claims officers are outside your home.",
  },
];
