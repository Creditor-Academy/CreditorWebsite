//import Herobanner from "@/app/components/shared/hero-banner";
import Webclass from "@/app/components/webclass/hero";
import LearningSection from "@/app/components/webclass/secret";
import PresentationSection from "@/app/components/webclass/presentation";
import CTASection from "@/app/components/webclass/cta";
import InstructorSection from "@/app/components/webclass/intro";
import WhyAttendSection from "@/app/components/webclass/whyattend";
import FAQSection from "@/app/components/webclass/faq";
import Header from "@/app/components/layout/header";
import Footer from "@/app/components/layout/footer";

import { Metadata } from "next";
import { pageMetadata } from "@/lib/pageSeo";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://creditoracademy.com";
const webinarUrl = `${siteUrl}/webinar`;
const ogImageUrl =
  "https://res.cloudinary.com/dlndnmuq1/image/upload/v1768883571/creditor-website-assets/images/hero/Banner.png";
const webinarTitle = "Free Creditor Academy Webinar | Become & Operate Private";
const webinarDescription =
  "Join PaulMichael Rowland in Creditor Academy's free 45-minute webinar covering Become Private, Operate Private, asset protection, and financial freedom.";

export const metadata: Metadata = pageMetadata("/webinar", {
  openGraph: {
    title: webinarTitle,
    description: webinarDescription,
    url: webinarUrl,
    siteName: "Creditor Academy",
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: "Creditor Academy Free Webinar — Become Private, Operate Private, and Financial Freedom",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: webinarTitle,
    description: webinarDescription,
    images: [ogImageUrl],
  },
});

function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

const webPageLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${webinarUrl}#webpage`,
  url: webinarUrl,
  name: webinarTitle,
  description: webinarDescription,
  isPartOf: {
    "@type": "WebSite",
    name: "Creditor Academy",
    url: siteUrl,
  },
  primaryImageOfPage: {
    "@type": "ImageObject",
    url: ogImageUrl,
  },
};

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: siteUrl,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Free Webinar",
      item: webinarUrl,
    },
  ],
};

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Is this really free?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes.",
      },
    },
    {
      "@type": "Question",
      name: "How long is the webinar?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "45 minutes.",
      },
    },
    {
      "@type": "Question",
      name: "Will there be a replay?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Limited replay availability.",
      },
    },
    {
      "@type": "Question",
      name: "Who is this for?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Business owners, entrepreneurs, families, and individuals interested in private operation.",
      },
    },
  ],
};

export default function Page() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(webPageLd) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbLd) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqLd) }} />
            <Header />
            <main>
                <Webclass />
                <InstructorSection />
                <PresentationSection />
                <FAQSection />
                <CTASection />

                <LearningSection />
                {/* <WhyAttendSection /> */}
            </main>
            <Footer />
        </>
    );
};
