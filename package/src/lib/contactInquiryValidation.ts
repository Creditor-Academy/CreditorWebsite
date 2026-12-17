import { isValidPhoneNumber } from "libphonenumber-js";
import { INQUIRY_PURPOSE_OPTIONS, InquiryPurpose } from "@/config/bookingLinks";

export const FIELD_LIMITS = {
  NAME_MAX: 120,
  EMAIL_MAX: 254,
  PHONE_MAX: 30,
  PURPOSE_MAX: 100,
  PREFERRED_CONTACT_MAX: 40,
  COUNSELOR_MAX: 60,
  MESSAGE_MAX: 2000,
} as const;

export const ALLOWED_PURPOSES = new Set<string>(
  INQUIRY_PURPOSE_OPTIONS.map((opt) => opt.value)
);

export const ALLOWED_PREFERRED_CONTACTS = new Set<string>([
  "Email",
  "Phone Call",
  "Text / SMS",
]);

export interface ContactInquiryInput {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  purpose?: unknown;
  preferredContact?: unknown;
  counselor?: unknown;
  message?: unknown;
  website?: unknown; // Honeypot field
  ca_hp_field?: unknown; // Autofill-safe DOM honeypot field
}

export interface ValidatedContactInquiry {
  name: string;
  email: string;
  phone: string;
  purpose: InquiryPurpose;
  preferredContact: string;
  counselor: string;
  message: string;
}

export function isValidEmailAddress(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > FIELD_LIMITS.EMAIL_MAX) return false;
  if (trimmed.includes("..") || trimmed.startsWith(".") || trimmed.endsWith(".")) {
    return false;
  }
  const emailRegex =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  if (!emailRegex.test(trimmed)) return false;

  const domainPart = trimmed.split("@")[1] || "";
  const tld = domainPart.split(".").pop() || "";
  return tld.length >= 2;
}

export function isValidPhoneInput(phone: string): boolean {
  const trimmed = phone.trim();
  if (!trimmed || trimmed.length > FIELD_LIMITS.PHONE_MAX) return false;

  // Reject unexpected characters (allow digits, +, spaces, dashes, dots, parentheses)
  if (!/^[+\d\s().-]+$/.test(trimmed)) return false;

  const digitsOnly = trimmed.replace(/\D/g, "");
  if (digitsOnly.length < 7 || digitsOnly.length > 15) return false;

  // Reject obviously fake all-same-digit numbers like 0000000 or 1111111111
  if (/^(\d)\1+$/.test(digitsOnly)) return false;

  if (trimmed.startsWith("+")) {
    try {
      return isValidPhoneNumber(trimmed);
    } catch {
      return false;
    }
  }

  return true;
}

export function validateAppsScriptUrl(rawUrl: string | undefined): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed || trimmed.includes("DEPLOYMENT_ID")) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isHoneypotTriggered(body: ContactInquiryInput): boolean {
  const legacyHp = typeof body.website === "string" && body.website.trim().length > 0;
  const formHp =
    typeof body.ca_hp_field === "string" && body.ca_hp_field.trim().length > 0;
  return legacyHp || formHp;
}

export function validateContactInquiry(
  body: ContactInquiryInput
): { ok: true; data: ValidatedContactInquiry } | { ok: false; error: string } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Invalid request payload." };
  }

  const rawName = typeof body.name === "string" ? body.name.trim() : "";
  const rawEmail = typeof body.email === "string" ? body.email.trim() : "";
  const rawPhone = typeof body.phone === "string" ? body.phone.trim() : "";
  const rawPurpose =
    typeof body.purpose === "string" && body.purpose.trim()
      ? body.purpose.trim()
      : "General Query";
  const rawPreferredContact =
    typeof body.preferredContact === "string" && body.preferredContact.trim()
      ? body.preferredContact.trim()
      : "Email";
  const rawCounselor = typeof body.counselor === "string" ? body.counselor.trim() : "";
  const rawMessage = typeof body.message === "string" ? body.message.trim() : "";

  if (!rawName) {
    return { ok: false, error: "Please enter your full name." };
  }
  if (rawName.length > FIELD_LIMITS.NAME_MAX) {
    return {
      ok: false,
      error: `Full name must be ${FIELD_LIMITS.NAME_MAX} characters or fewer.`,
    };
  }

  if (!rawEmail) {
    return { ok: false, error: "Please enter your email address." };
  }
  if (!isValidEmailAddress(rawEmail)) {
    return { ok: false, error: "Please enter a valid email address." };
  }

  if (!rawPhone) {
    return { ok: false, error: "Please enter your phone number." };
  }
  if (!isValidPhoneInput(rawPhone)) {
    return {
      ok: false,
      error: "Please enter a valid phone number (7-15 digits, with optional country code).",
    };
  }

  if (rawPurpose.length > FIELD_LIMITS.PURPOSE_MAX || !ALLOWED_PURPOSES.has(rawPurpose)) {
    return { ok: false, error: "Please select a valid inquiry topic." };
  }

  if (
    rawPreferredContact.length > FIELD_LIMITS.PREFERRED_CONTACT_MAX ||
    !ALLOWED_PREFERRED_CONTACTS.has(rawPreferredContact)
  ) {
    return { ok: false, error: "Please select a valid contact preference." };
  }

  if (rawCounselor.length > FIELD_LIMITS.COUNSELOR_MAX) {
    return {
      ok: false,
      error: `Counselor selection must be ${FIELD_LIMITS.COUNSELOR_MAX} characters or fewer.`,
    };
  }

  if (rawMessage.length > FIELD_LIMITS.MESSAGE_MAX) {
    return {
      ok: false,
      error: `Message must be ${FIELD_LIMITS.MESSAGE_MAX} characters or fewer.`,
    };
  }

  return {
    ok: true,
    data: {
      name: rawName,
      email: rawEmail,
      phone: rawPhone,
      purpose: rawPurpose as InquiryPurpose,
      preferredContact: rawPreferredContact,
      counselor: rawCounselor,
      message: rawMessage,
    },
  };
}
