import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageSeo";
import { Herobanner } from "@/app/components/shared/hero-banner";
import EbooksPage from "@/app/components/ebooks";
import PageFaq from "@/app/components/shared/page-faq";
import RelatedLinks from "@/app/components/shared/related-links";
import { EBOOKS_FAQ, EBOOKS_RELATED_LINKS } from "@/lib/conversionContent";

export const metadata: Metadata = pageMetadata("/ebooks");

export default function Page() {
  return (
    <main>
      <Herobanner
        heading="eBook Library"
        desc="Expert financial guides by <span>Paulmichael Rowland</span> — click any book to view and purchase."
        buttonPath="https://ebook.lmsathena.com/"
        buttonText="Browse All Books"
      />
      <EbooksPage />
      <PageFaq id="ebooks-faq" heading="eBook Questions" items={EBOOKS_FAQ} />
      <RelatedLinks heading="Keep Learning" links={EBOOKS_RELATED_LINKS} showDisclaimer={false} />
    </main>
  );
}
