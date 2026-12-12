import type { FaqItem } from "@/lib/conversionContent";

/**
 * Server-rendered FAQ: visible <details> list plus matching FAQPage JSON-LD.
 * The schema is built from the same array as the visible text, so they always match.
 */
export default function PageFaq({
  id,
  heading,
  intro,
  items,
}: {
  id: string;
  heading: string;
  intro?: string;
  items: FaqItem[];
}) {
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <section id={id} className="py-14 bg-white text-slate-900" aria-labelledby={`${id}-heading`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }}
      />
      <div className="max-w-3xl mx-auto px-6">
        <h2 id={`${id}-heading`} className="text-3xl md:text-4xl font-bold tracking-tight text-center">
          {heading}
        </h2>
        {intro && <p className="mt-3 text-center text-slate-600">{intro}</p>}
        <div className="mt-8 space-y-3">
          {items.map((item) => (
            <details key={item.question} className="group rounded-xl border border-slate-200 bg-slate-50 px-5 py-4">
              <summary className="cursor-pointer list-none font-semibold text-slate-900 flex items-center justify-between gap-4">
                <h3 className="text-base md:text-lg font-semibold">{item.question}</h3>
                <span aria-hidden="true" className="text-blue-600 transition-transform group-open:rotate-45 text-xl leading-none">+</span>
              </summary>
              <p className="mt-3 text-slate-700 leading-relaxed">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
