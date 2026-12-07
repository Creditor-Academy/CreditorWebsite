import { canonicalBlogPath } from "@/lib/canonical-blog-path";

const APEX_ORIGIN = "https://creditoracademy.com";

/** Auth pages are the only routes that need a decoded session token. */
export function shouldReadAuthToken(pathname: string): boolean {
  return pathname.startsWith("/signup") || pathname.startsWith("/forgot-password");
}

export type MiddlewareAction =
  | { type: "blog"; status: 301; location: string }
  | { type: "auth"; pathname: "/" }
  | { type: "next" };

/**
 * Decide the middleware result without touching the request.
 * Blog aliases stay a 301 to the apex /Blogs URL. A signed-in visitor on
 * /signup or /forgot-password is sent to /. Everything else continues.
 */
export function resolveMiddlewareAction(
  pathname: string,
  search: string,
  hasToken: boolean,
): MiddlewareAction {
  const canonical = canonicalBlogPath(pathname);
  if (canonical) {
    return {
      type: "blog",
      status: 301,
      location: new URL(canonical + search, APEX_ORIGIN).toString(),
    };
  }

  if (hasToken && shouldReadAuthToken(pathname)) {
    return { type: "auth", pathname: "/" };
  }

  return { type: "next" };
}
