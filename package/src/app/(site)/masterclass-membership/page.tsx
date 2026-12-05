import { Suspense } from "react";
import dynamic from "next/dynamic";
import { Herobanner } from "@/app/components/shared/hero-banner";
import CTA from "@/app/components/shared/cta";
import { Metadata } from "next";
import { pageMetadata } from "@/lib/pageSeo";
import PageFaq from "@/app/components/shared/page-faq";
import RelatedLinks from "@/app/components/shared/related-links";
import { MEMBERSHIP_FAQ, MEMBERSHIP_RELATED_LINKS } from "@/lib/conversionContent";

// Eagerly load only the hero — everything else is below the fold
const Preview = dynamic(() => import("@/app/components/masterclass/preview"), {
  loading: () => <div className="min-h-[500px]" />,
});

const Get = dynamic(() => import("@/app/components/masterclass/getwithmaster"), {
  loading: () => <div className="min-h-[500px]" />,
});

const Works = dynamic(() => import("@/app/components/masterclass/works"), {
  loading: () => <div className="min-h-[400px]" />,
});



export const metadata: Metadata = pageMetadata("/masterclass-membership");

export default function Page() {
    return (
        <main>
            <Herobanner
                heading="Masterclass Membership"
                desc="Learn how to <span>set up your Trust</span>, your Private Identity, and Business Credit step-by-step."
                buttonPath="https://creditor-academy.lmsathena.com/signup"
            />
            <Suspense fallback={<div className="min-h-[500px]" />}>
                <Preview />
            </Suspense>
            <Suspense fallback={<div className="min-h-[500px]" />}>
                <Get />
            </Suspense>
            <Suspense fallback={<div className="min-h-[400px]" />}>
                <Works />
            </Suspense>
            <PageFaq id="membership-faq" heading="Membership Questions" items={MEMBERSHIP_FAQ} />
            <RelatedLinks heading="Explore Before You Join" links={MEMBERSHIP_RELATED_LINKS} />
            <CTA />
        </main>
    );
}
