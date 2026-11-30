import Link from "next/link";
import type { RelatedLink } from "@/lib/conversionContent";
import { EDUCATIONAL_DISCLAIMER } from "@/lib/conversionContent";

/** Internal-link block: every card is a real link (no clickable-looking dead areas). */
export default function RelatedLinks({
  heading,
  links,
  showDisclaimer = true,
}: {
  heading: string;
  links: RelatedLink[];
  showDisclaimer?: boolean;
}) {
  return (
    <section className="py-12 bg-slate-50 text-slate-900">
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-center">{heading}</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="block h-full rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <span className="block font-semibold text-blue-700">{link.title} →</span>
                <span className="mt-1 block text-sm text-slate-600">{link.text}</span>
              </Link>
            </li>
          ))}
        </ul>
        {showDisclaimer && <p className="mt-8 text-center text-xs text-slate-500">{EDUCATIONAL_DISCLAIMER}</p>}
      </div>
    </section>
  );
}
