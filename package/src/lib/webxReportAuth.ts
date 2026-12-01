import { createHash, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";

const NO_STORE = { "Cache-Control": "no-store" } as const;

/**
 * Constant-time check of the staff report key.
 * Fail closed when WEBX_REPORT_KEY is unset or the header does not match.
 * Digests are fixed-length so the comparison does not leak the key length.
 */
function reportKeyIsValid(request: Request): boolean {
  const expected = process.env.WEBX_REPORT_KEY;
  if (!expected) return false;

  const provided = request.headers.get("x-report-key");
  if (!provided) return false;

  const expectedDigest = createHash("sha256").update(expected, "utf8").digest();
  const providedDigest = createHash("sha256").update(provided, "utf8").digest();
  return timingSafeEqual(expectedDigest, providedDigest);
}

export function noStoreJson(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

/** Returns a 401 response when the caller is not allowed to read registrant reports. */
export function requireWebxReportKey(request: Request): NextResponse | null {
  if (reportKeyIsValid(request)) return null;
  return noStoreJson({ success: false, error: "Unauthorized" }, 401);
}
