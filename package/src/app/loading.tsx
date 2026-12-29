/**
 * Shown while a route's HTML is still arriving. It must stay at least one
 * screen tall: the footer comes straight after it in ClientLayoutShell, so an
 * empty fallback puts the footer in view and the page then pushes it down.
 */
export default function Loading() {
  return <div className="min-h-screen" aria-hidden="true" />;
}
