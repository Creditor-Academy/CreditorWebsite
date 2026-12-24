import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
  escapeHtml,
  sanitizeEmailHeader,
  buildContactInquiryEmails,
  getContactSmtpConfig,
  getRoutingRecipients,
  sendContactInquiryEmails,
} from "../src/lib/emailService";
import {
  FIELD_LIMITS,
  isHoneypotTriggered,
  isValidEmailAddress,
  isValidPhoneInput,
  validateAppsScriptUrl,
  validateContactInquiry,
} from "../src/lib/contactInquiryValidation";
import { checkRateLimit } from "../src/lib/rateLimit";
import {
  getHolidayCalendarData,
  isHolidayThemeEnabled,
} from "../src/lib/themeConfig";
import { POST } from "../src/app/api/contact-inquiry/route";
import { COUNSELOR_BOOKING_LINKS } from "../src/config/bookingLinks";

const REPO_PACKAGE_DIR = path.resolve(__dirname, "..");

test("1. escapeHtml escapes all dangerous HTML characters in customer & team emails", () => {
  const xss = `<script>alert("xss")</script>'&`;
  assert.equal(
    escapeHtml(xss),
    "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;&#39;&amp;"
  );

  const built = buildContactInquiryEmails({
    name: `<img src=x onerror=alert(1)>`,
    email: `user+test@example.com`,
    phone: `"+15551234567"`,
    purpose: `General Query`,
    preferredContact: `Email`,
    message: `<b>Hello</b> & "welcome"`,
    assignedTeam: `<Support & Team>`,
    bookingLinks: COUNSELOR_BOOKING_LINKS,
  });

  assert.ok(!built.customerHtml.includes("<img src=x"));
  assert.ok(!built.teamHtml.includes("<img src=x"));
  assert.ok(!built.teamHtml.includes("<b>Hello</b>"));
  assert.ok(!built.teamHtml.includes("<Support & Team>"));
  assert.ok(built.customerHtml.includes("&lt;img src=x onerror=alert(1)&gt;"));
  assert.ok(built.teamHtml.includes("&lt;b&gt;Hello&lt;/b&gt; &amp; &quot;welcome&quot;"));
});

test("2. sanitizeEmailHeader strips CR and LF to prevent email header injection", () => {
  const injected = "John\r\nBcc: attacker@evil.com\nSubject: Hacked";
  const cleaned = sanitizeEmailHeader(injected);
  assert.ok(!cleaned.includes("\r"));
  assert.ok(!cleaned.includes("\n"));

  const built = buildContactInquiryEmails({
    name: "Alice\r\nBcc: evil@example.com",
    email: "alice@example.com",
    phone: "+1 425 400 9246",
    purpose: "General Query\nX-Injected: true",
    assignedTeam: "Support",
    bookingLinks: COUNSELOR_BOOKING_LINKS,
  });

  assert.ok(!/[\r\n]/.test(built.customerSubject));
  assert.ok(!/[\r\n]/.test(built.teamSubject));
});

test("3. Duplicate email prevention: Apps Script doPost does not send duplicate customer/team emails", () => {
  const scriptPath = path.join(
    REPO_PACKAGE_DIR,
    "scripts",
    "google-apps-script-holiday-inquiry.js"
  );
  const content = fs.readFileSync(scriptPath, "utf8");
  const doPostStart = content.indexOf("function doPost(e)");
  const doPostEnd = content.indexOf("function escapeHtml_(", doPostStart);
  const doPostBody = content.slice(doPostStart, doPostEnd);

  assert.ok(!content.includes("notifyAssignedTeam_"));
  assert.ok(!content.includes("sendCustomerCopy_"));
  assert.ok(!doPostBody.includes("MailApp.sendEmail"));
});

test("4. Honeypot rejection: populated website field is discarded without calling Apps Script", async () => {
  const originalFetch = globalThis.fetch;
  let fetchCalled = false;
  globalThis.fetch = (async () => {
    fetchCalled = true;
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  }) as typeof fetch;

  try {
    const req = new Request("http://localhost:3000/api/contact-inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.1" },
      body: JSON.stringify({
        name: "Bot User",
        email: "bot@example.com",
        phone: "+1 425 400 9246",
        purpose: "General Query",
        website: "https://spam-link.example.com",
      }),
    });

    const res = await POST(req);
    assert.equal(res.status, 200);
    assert.equal(fetchCalled, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("5. Rate limiting blocks excessive requests per IP with 429 and Retry-After", async () => {
  const testIp = `ratelimit-test-${Date.now()}`;
  for (let i = 0; i < 5; i++) {
    const r = await checkRateLimit(testIp, { limit: 5, windowMs: 60_000, prefix: "test-rl" });
    assert.equal(r.allowed, true);
  }
  const blocked = await checkRateLimit(testIp, { limit: 5, windowMs: 60_000, prefix: "test-rl" });
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 1);
});

test("6. Field length validation rejects oversized inputs", () => {
  const longName = "A".repeat(FIELD_LIMITS.NAME_MAX + 1);
  const nameRes = validateContactInquiry({
    name: longName,
    email: "valid@example.com",
    phone: "+1 425 400 9246",
  });
  assert.equal(nameRes.ok, false);

  const longMessage = "M".repeat(FIELD_LIMITS.MESSAGE_MAX + 1);
  const msgRes = validateContactInquiry({
    name: "Valid Name",
    email: "valid@example.com",
    phone: "+1 425 400 9246",
    message: longMessage,
  });
  assert.equal(msgRes.ok, false);
});

test("7. Apps Script { ok: false } response returns API error 502 instead of success", async () => {
  const prevUrl = process.env.HOLIDAY_INQUIRY_SCRIPT_URL;
  process.env.HOLIDAY_INQUIRY_SCRIPT_URL = "https://script.google.com/macros/s/valid-test/exec";

  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () =>
    new Response(JSON.stringify({ ok: false, error: "Sheet missing" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    })) as typeof fetch;

  try {
    const req = new Request("http://localhost:3000/api/contact-inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": `192.0.2.${Math.floor(Math.random() * 200) + 1}` },
      body: JSON.stringify({
        name: "Jane Doe",
        email: "jane@example.com",
        phone: "+1 425 400 9246",
        purpose: "General Query",
      }),
    });

    const res = await POST(req);
    const json = await res.json();
    assert.equal(res.status, 502);
    assert.equal(json.success, false);
  } finally {
    globalThis.fetch = originalFetch;
    if (prevUrl === undefined) delete process.env.HOLIDAY_INQUIRY_SCRIPT_URL;
    else process.env.HOLIDAY_INQUIRY_SCRIPT_URL = prevUrl;
  }
});

test("8. Missing or invalid HOLIDAY_INQUIRY_SCRIPT_URL is rejected", async () => {
  assert.equal(validateAppsScriptUrl(undefined), null);
  assert.equal(validateAppsScriptUrl("https://script.google.com/macros/s/DEPLOYMENT_ID/exec"), null);
  assert.equal(validateAppsScriptUrl("http://insecure.example.com/exec"), null);
  assert.ok(validateAppsScriptUrl("https://script.google.com/macros/s/abc123/exec"));

  const prevUrl = process.env.HOLIDAY_INQUIRY_SCRIPT_URL;
  delete process.env.HOLIDAY_INQUIRY_SCRIPT_URL;

  try {
    const req = new Request("http://localhost:3000/api/contact-inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": `198.51.100.${Math.floor(Math.random() * 200) + 1}` },
      body: JSON.stringify({
        name: "Jane Doe",
        email: "jane@example.com",
        phone: "+1 425 400 9246",
        purpose: "General Query",
      }),
    });

    const res = await POST(req);
    const json = await res.json();
    assert.equal(res.status, 500);
    assert.equal(json.success, false);
  } finally {
    if (prevUrl !== undefined) process.env.HOLIDAY_INQUIRY_SCRIPT_URL = prevUrl;
  }
});

test("9. Phone and email validation supports international formats and rejects invalid input", () => {
  assert.equal(isValidEmailAddress("  user@example.com  "), true);
  assert.equal(isValidEmailAddress("bad..user@example.com"), false);
  assert.equal(isValidEmailAddress("user@domain.c"), false);

  assert.equal(isValidPhoneInput("+1 (425) 400-9246"), true);
  assert.equal(isValidPhoneInput("+44 20 7946 0958"), true);
  assert.equal(isValidPhoneInput("8299157846"), true);
  assert.equal(isValidPhoneInput("123"), false);
  assert.equal(isValidPhoneInput("0000000000"), false);
  assert.equal(isValidPhoneInput("not-a-phone"), false);
});

test("10. Calendar does not open on failed submission in GoogleSheetContactForm", () => {
  const formPath = path.join(
    REPO_PACKAGE_DIR,
    "src",
    "app",
    "components",
    "shared",
    "GoogleSheetContactForm.tsx"
  );
  const content = fs.readFileSync(formPath, "utf8");

  assert.ok(content.includes('window.open("", "_blank")'));
  assert.ok(content.includes("reservedTab.close()"));
  assert.ok(content.includes("reservedTab.location.href = calendarUrlToOpen"));
  const fetchIdx = content.indexOf('fetch("/api/contact-inquiry"');
  const assignIdx = content.indexOf("reservedTab.location.href = calendarUrlToOpen");
  assert.ok(fetchIdx !== -1 && assignIdx > fetchIdx);
});

test("11. Holiday theme feature flag, expiry, and dynamic calendar logic", () => {
  assert.equal(
    isHolidayThemeEnabled(new Date("2026-12-15T12:00:00Z"), { enabled: false, expiresAt: null }),
    false
  );
  assert.equal(
    isHolidayThemeEnabled(new Date("2027-01-02T00:00:00Z"), {
      enabled: true,
      expiresAt: "2026-12-26T00:00:00Z",
    }),
    false
  );
  assert.equal(
    isHolidayThemeEnabled(new Date("2026-12-15T12:00:00Z"), {
      enabled: true,
      expiresAt: "2026-12-26T00:00:00Z",
    }),
    true
  );

  const jan2027 = getHolidayCalendarData(new Date(2027, 0, 15));
  assert.equal(jan2027.monthLabel, "January 2027");
  assert.equal(jan2027.daysInMonth, 31);
  assert.equal(jan2027.specialDay, null);
});

test("12. Gmail payment lookup removed and sensitive payment replies never auto-send", () => {
  const scriptPath = path.join(
    REPO_PACKAGE_DIR,
    "scripts",
    "google-apps-script-holiday-inquiry.js"
  );
  const content = fs.readFileSync(scriptPath, "utf8");

  assert.ok(!content.includes("GmailApp.search"));
  assert.ok(content.includes("const AUTO_SEND_CUSTOMER_REPLIES = false;"));
  assert.ok(content.includes("AUTO_SEND_CUSTOMER_REPLIES && !isSensitivePayment"));
  assert.ok(!content.includes("rupali@creditoracademy.com"));
  assert.ok(!content.includes("farah@lmsathena.com"));

  assert.deepEqual(getRoutingRecipients("eBook / Free Trial Request"), []);
});

test("13. Contact booking SMTP config is all-or-nothing and falls back only when unset", async () => {
  const prev = {
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_PORT: process.env.SMTP_PORT,
    SMTP_SECURE: process.env.SMTP_SECURE,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASS: process.env.SMTP_PASS,
    EMAIL_FROM: process.env.EMAIL_FROM,
    CONTACT_SMTP_HOST: process.env.CONTACT_SMTP_HOST,
    CONTACT_SMTP_PORT: process.env.CONTACT_SMTP_PORT,
    CONTACT_SMTP_SECURE: process.env.CONTACT_SMTP_SECURE,
    CONTACT_SMTP_USER: process.env.CONTACT_SMTP_USER,
    CONTACT_SMTP_PASS: process.env.CONTACT_SMTP_PASS,
    CONTACT_EMAIL_FROM: process.env.CONTACT_EMAIL_FROM,
  };

  const clearContactSmtpEnv = () => {
    delete process.env.CONTACT_SMTP_HOST;
    delete process.env.CONTACT_SMTP_PORT;
    delete process.env.CONTACT_SMTP_SECURE;
    delete process.env.CONTACT_SMTP_USER;
    delete process.env.CONTACT_SMTP_PASS;
    delete process.env.CONTACT_EMAIL_FROM;
  };

  try {
    process.env.SMTP_HOST = "smtp.webinar.example.com";
    process.env.SMTP_PORT = "465";
    process.env.SMTP_SECURE = "true";
    process.env.SMTP_USER = "webinar-sender@example.com";
    process.env.SMTP_PASS = "webinar-pass";
    process.env.EMAIL_FROM = "noreply@example.com";
    clearContactSmtpEnv();

    // 1) Webinar-only: none of CONTACT_SMTP_* set -> falls back to shared SMTP_*
    const fallback = getContactSmtpConfig();
    assert.equal(fallback.isDedicated, false);
    assert.equal(fallback.host, "smtp.webinar.example.com");
    assert.equal(fallback.port, 465);
    assert.equal(fallback.secure, true);
    assert.equal(fallback.user, "webinar-sender@example.com");
    assert.equal(fallback.pass, "webinar-pass");
    assert.equal(fallback.fromEmail, "noreply@example.com");

    // 2) Full CONTACT_SMTP_* set -> strictly uses only CONTACT_SMTP_*
    process.env.CONTACT_SMTP_HOST = "smtp.booking.example.com";
    process.env.CONTACT_SMTP_PORT = "587";
    process.env.CONTACT_SMTP_SECURE = "false";
    process.env.CONTACT_SMTP_USER = "booking-sender@example.com";
    process.env.CONTACT_SMTP_PASS = "booking-pass";
    process.env.CONTACT_EMAIL_FROM = "booking-sender@example.com";

    const isolated = getContactSmtpConfig();
    assert.equal(isolated.isDedicated, true);
    assert.equal(isolated.host, "smtp.booking.example.com");
    assert.equal(isolated.port, 587);
    assert.equal(isolated.secure, false);
    assert.equal(isolated.user, "booking-sender@example.com");
    assert.equal(isolated.pass, "booking-pass");
    assert.equal(isolated.fromEmail, "booking-sender@example.com");

    // 3) Partial case A: CONTACT_SMTP_HOST set without user/pass/port -> never inherits webinar SMTP_*
    clearContactSmtpEnv();
    process.env.CONTACT_SMTP_HOST = "smtp.booking.example.com";

    const partialHostOnly = getContactSmtpConfig();
    assert.equal(partialHostOnly.isDedicated, true);
    assert.equal(partialHostOnly.host, "smtp.booking.example.com");
    assert.equal(partialHostOnly.port, undefined);
    assert.equal(partialHostOnly.secure, false);
    assert.equal(partialHostOnly.user, undefined);
    assert.equal(partialHostOnly.pass, undefined);
    assert.equal(partialHostOnly.fromEmail, undefined);

    // 4) Partial case B: CONTACT_SMTP_HOST + USER set without PASS -> never pairs with webinar SMTP_PASS
    clearContactSmtpEnv();
    process.env.CONTACT_SMTP_HOST = "smtp.booking.example.com";
    process.env.CONTACT_SMTP_PORT = "587";
    process.env.CONTACT_SMTP_USER = "booking-sender@example.com";

    const partialMissingPass = getContactSmtpConfig();
    assert.equal(partialMissingPass.isDedicated, true);
    assert.equal(partialMissingPass.user, "booking-sender@example.com");
    assert.equal(partialMissingPass.pass, undefined);

    // Verify sendContactInquiryEmails warns and skips sending on partial CONTACT_SMTP_*
    const originalWarn = console.warn;
    const warnings: string[] = [];
    console.warn = (...args: unknown[]) => {
      warnings.push(args.map(String).join(" "));
    };
    try {
      await sendContactInquiryEmails({
        name: "Test User",
        email: "user@example.com",
        phone: "+1 425 400 9246",
        purpose: "General Query",
        assignedTeam: "Support",
        bookingLinks: COUNSELOR_BOOKING_LINKS,
      });
    } finally {
      console.warn = originalWarn;
    }

    assert.equal(warnings.length, 1);
    assert.ok(warnings[0].includes("Partial CONTACT_SMTP_*"));
    assert.ok(warnings[0].includes("CONTACT_SMTP_PASS"));
  } finally {
    for (const [k, v] of Object.entries(prev)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
});
