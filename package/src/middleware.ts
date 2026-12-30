import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { resolveMiddlewareAction, shouldReadAuthToken } from "@/lib/middleware-gate";

export async function middleware(request: NextRequest) {
  const url = request.nextUrl;
  // Decode the JWT only for /signup and /forgot-password. Blog aliases and
  // every other matched path skip getToken.
  const hasToken = shouldReadAuthToken(url.pathname)
    ? Boolean(await getToken({ req: request }))
    : false;
  const action = resolveMiddlewareAction(url.pathname, url.search, hasToken);

  if (action.type === "blog") {
    return NextResponse.redirect(action.location, action.status);
  }

  if (action.type === "auth") {
    return NextResponse.redirect(new URL(action.pathname, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/signup",
    "/forgot-password",
    "/blog",
    "/blog/:path*",
    "/blogs",
    "/blogs/:path*",
  ],
};
