import { NextResponse } from "next/server";
import {
  COUNSELOR_BOOKING_LINKS,
  INQUIRY_PURPOSE_OPTIONS,
} from "@/config/bookingLinks";
import { sendContactInquiryEmails } from "@/lib/emailService";

const DEFAULT_HOLIDAY_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbxfP1930cwaw0YwiF5vh5TTb2OgWIggObKDso2DZfhclqg24qUxHAmvWtOYyYwZzgLY/exec";

const DEFAULT_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbxO1I4ogNMh65vannxkrA3e1YzxAU4L7ivLzdgjgZ7XB3J9qHH5G4Vhl_ycBoXA36vVaw/exec";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const purpose = String(body.purpose || "General Query").trim();
    const preferredContact = String(body.preferredContact || "Email").trim();
    const counselor = String(body.counselor || "").trim();
    const message = String(body.message || "").trim();

    if (!name || !email || !phone) {
      return NextResponse.json(
        { success: false, error: "Full name, email, and phone number are required." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const matchedOption = INQUIRY_PURPOSE_OPTIONS.find((opt) => opt.value === purpose);
    const assignedTeam = matchedOption?.assignedTeam || "Athena / Paul's Team";

    const rawScriptUrl =
      process.env.NEXT_PUBLIC_HOLIDAY_INQUIRY_SCRIPT_URL ||
      DEFAULT_HOLIDAY_SCRIPT_URL;
    const scriptUrl =
      !rawScriptUrl || rawScriptUrl.includes("DEPLOYMENT_ID")
        ? DEFAULT_SCRIPT_URL
        : rawScriptUrl;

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

    const sheetResponse = await fetch(scriptUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const sheetText = await sheetResponse.text().catch(() => "");
    console.log("[CONTACT-INQUIRY] Apps Script response:", sheetResponse.status, sheetText);

    if (!sheetResponse.ok) {
      console.warn("[CONTACT-INQUIRY] Google Apps Script returned status:", sheetResponse.status);
    }

    // Send customer copy + Rupali/team routing notification (non-blocking if SMTP isn't set)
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
      console.warn("[CONTACT-INQUIRY] Email sending failed (non-blocking):", emailErr);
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
    console.error("[CONTACT-INQUIRY] Error processing inquiry:", error);
    return NextResponse.json(
      { success: false, error: "Failed to submit inquiry. Please try again." },
      { status: 500 }
    );
  }
}
