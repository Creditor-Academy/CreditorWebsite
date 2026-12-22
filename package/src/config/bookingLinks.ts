export interface CounselorBookingLink {
  id: string;
  name: string;
  role: string;
  url: string;
}

export const COUNSELOR_BOOKING_LINKS: CounselorBookingLink[] = [
  {
    id: "brittney",
    name: "Brittney",
    role: "Senior Advisor",
    url: "https://calendar.app.google/7nkMp75xqrSQDTHh6",
  },
  {
    id: "angiza",
    name: "Angiza",
    role: "Client Advisor",
    url: "https://calendar.app.google/GLeoPnEo4HTN7fcX6",
  },
  {
    id: "rupali",
    name: "Rupali",
    role: "Lead Counselor",
    url: "https://calendar.app.google/5e8799ndTgtYtTKcA",
  },
];

export type InquiryPurpose =
  | "Meeting Request (Book a Call)"
  | "Login / Password Issue"
  | "eBook / Free Trial Request"
  | "Payment / Billing / Receipt"
  | "Call Me Back"
  | "General Query";

export const INQUIRY_PURPOSE_OPTIONS: Array<{
  value: InquiryPurpose;
  label: string;
  assignedTeam: string;
}> = [
  {
    value: "Meeting Request (Book a Call)",
    label: "Book a Meeting / Counselor Call",
    assignedTeam: "Sales Counselors (Brittney / Angiza / Rupali)",
  },
  {
    value: "Login / Password Issue",
    label: "Login / Password Issue",
    assignedTeam: "Support / Athena",
  },
  {
    value: "eBook / Free Trial Request",
    label: "eBook / Free Trial Request",
    assignedTeam: "Farah",
  },
  {
    value: "Payment / Billing / Receipt",
    label: "Payment / Billing / Receipt",
    assignedTeam: "Billing Team",
  },
  {
    value: "Call Me Back",
    label: "Call Me Back (Ext. 107)",
    assignedTeam: "Paul's Team / Ext. 107",
  },
  {
    value: "General Query",
    label: "General Query / Other",
    assignedTeam: "Athena / Paul's Team",
  },
];
