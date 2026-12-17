import { NextResponse } from "next/server";
import {
  COUNSELOR_BOOKING_LINKS,
  INQUIRY_PURPOSE_OPTIONS,
} from "@/config/bookingLinks";
import { sendContactInquiryEmails } from "@/lib/emailService";
import {
  ContactInquiryInput,
  isHoneypotTriggered,
  validateAppsScriptUrl,
  validateContactInquiry,
} from "@/lib/contactInquiryValidation";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export async function POST(request: Request) {
  try {
    let body: ContactInquiryInput;
    try {
      body = (await request.json()) as ContactInquiryInput;
    } catch {
      return NextResponse.json(
        { success: false, error: "Malformed JSON request body." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, error: "Invalid request payload." },
        { status: 400 }
      );
    }

    // Honeypot check: silently discard bot submissions without storing or emailing
    if (isHoneypotTriggered(body)) {
      console.warn("[CONTACT-INQUIRY] Honeypot triggered; discarding submission.");
      return NextResponse.json({
        success: true,
        data: {
          status: "New",
          assignedTeam: "Support",
          bookingLinks: COUNSELOR_BOOKING_LINKS,
        },
      });
    }

    // Per-IP rate limit check
    const clientIp = getClientIp(request);
    const rateLimit = await checkRateLimit(clientIp);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many requests. Please wait a few minutes before trying again.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateLimit.retryAfterSeconds),
          },
        }
      );
    }

    // Strict server-side validation
    const validation = validateContactInquiry(body);
    if (!validation.ok) {
      return NextResponse.json(
        { success: false, error: validation.error },
        { status: 400 }
      );
    }

    const { name, email, phone, purpose, preferredContact, counselor, message } =
      validation.data;

    // Validate server-only HOLIDAY_INQUIRY_SCRIPT_URL (no hard-coded fallback)
    const scriptUrl = validateAppsScriptUrl(process.env.HOLIDAY_INQUIRY_SCRIPT_URL);
    if (!scriptUrl) {
      console.error(
        "[CONTACT-INQUIRY] HOLIDAY_INQUIRY_SCRIPT_URL is missing or invalid."
      );
      return NextResponse.json(
        {
          success: false,
          error: "Inquiry service is currently unavailable. Please contact support.",
        },
        { status: 500 }
      );
    }

    const matchedOption = INQUIRY_PURPOSE_OPTIONS.find((opt) => opt.value === purpose);
    const assignedTeam = matchedOption?.assignedTeam || "Athena / Paul's Team";

    const params = new URLSearchParams();
    params.append("name", name);
    params.append("email", email);
    params.append("phone", phone);
    params.append("purpose", purpose);
    params.append("message", message);
    params.append("preferredContact", preferredContact);
    params.append("counselor", counselor);
    params.append("assignedTeam", assignedTeam);
    params.append("status", "New");

    let sheetResponse: Response;
    try {
      sheetResponse = await fetch(scriptUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
        signal: AbortSignal.timeout(20000),
      });
    } catch (fetchErr) {
      const isTimeout =
        fetchErr instanceof Error &&
        (fetchErr.name === "TimeoutError" || fetchErr.name === "AbortError");
      console.error("[CONTACT-INQUIRY] Apps Script network/timeout error:", fetchErr);
      return NextResponse.json(
        {
          success: false,
          error: "Unable to reach inquiry storage service. Please try again.",
        },
        { status: isTimeout ? 504 : 502 }
      );
    }

    const sheetText = await sheetResponse.text().catch(() => "");
    let sheetJson: { ok?: boolean; error?: string } | null = null;
    try {
      sheetJson = sheetText ? JSON.parse(sheetText) : null;
    } catch {
      sheetJson = null;
    }

    if (!sheetResponse.ok || !sheetJson || sheetJson.ok !== true) {
      console.error("[CONTACT-INQUIRY] Apps Script storage failed:", {
        status: sheetResponse.status,
        body: sheetText.slice(0, 300),
      });
      return NextResponse.json(
        {
          success: false,
          error: "Unable to save your request right now. Please try again.",
        },
        { status: 502 }
      );
    }

    // Single source of truth for emails: Nodemailer sends customer copy + department alert
    try {
      await sendContactInquiryEmails({
        name,
        email,
        phone,
        purpose,
        preferredContact,
        counselor,
        message,
        assignedTeam,
        bookingLinks: COUNSELOR_BOOKING_LINKS,
      });
    } catch (emailErr) {
      console.error("[CONTACT-INQUIRY] Email sending failed (non-blocking):", emailErr);
    }

    return NextResponse.json({
      success: true,
      data: {
        status: "New",
        assignedTeam,
        bookingLinks: COUNSELOR_BOOKING_LINKS,
      },
    });
  } catch (error) {
    console.error("[CONTACT-INQUIRY] Unexpected error processing inquiry:", error);
    return NextResponse.json(
      { success: false, error: "Failed to submit inquiry. Please try again." },
      { status: 500 }
    );
  }
}
