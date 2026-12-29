"use client";

import React, { useEffect, useState } from "react";
import HeroSection from "./sections/HeroSection";
import StatsBannerSection from "./sections/StatsBannerSection";
import GrokBotsBannerSection from "./sections/GrokBotsBannerSection";
import GrokBotCompanionsSection from "./sections/GrokBotCompanionsSection";
import ThreePillarsSection from "./sections/ThreePillarsSection";
import InstructorSection from "./sections/InstructorSection";
import FreeWebinarSection from "./sections/FreeWebinarSection";
import Offer from "./Offer";
import Hero from "./hero";
import FreedomFormulaSection from "./sections/FreedomFormulaSection";
import MasterclassSection from "./sections/MasterclassSection";
import CoursesSection from "./sections/CoursesSection";
import PricingSection from "./sections/PricingSection";
import TestimonialsSection from "./sections/TestimonialsSection";
import ContactSection from "./sections/ContactSection";
import {
  HomepageSnowOverlay,
  FestiveRibbonCorner,
  HangingOrnamentsCluster,
  ChristmasTreeWithGifts,
} from "@/app/components/theme/ChristmasDecor";
import { isHolidayThemeEnabled } from "@/lib/themeConfig";

interface CreditorHomepageViewProps {
  /** Decided on the server, so the first render in the browser matches its HTML. */
  initialHolidayActive: boolean;
}

export default function CreditorHomepageView({ initialHolidayActive }: CreditorHomepageViewProps) {
  const [holidayActive, setHolidayActive] = useState<boolean>(initialHolidayActive);

  // The served page can be up to an hour old, so check the date again in the browser.
  useEffect(() => {
    setHolidayActive(isHolidayThemeEnabled());
  }, []);

  return (
    <div className="relative w-full bg-white text-[#475569] font-sans antialiased overflow-x-clip">
      {/* Subtle full-homepage snowfall overlay */}
      {holidayActive && <HomepageSnowOverlay />}
      {/* Dark Navy wrapper bridging Hero, Floating Stats Strip, and Grok Bots */}
      <div className="relative w-full bg-[#020617]">
        {/* 1. Hero Section (Lifestyle Background + Free Webinar Class Card) */}
        {/* <HeroSection /> */}
        <Hero holidayActive={holidayActive} />

        {/* 2. Key Academy Stats Counter Banner (Floating bridge over Hero & Grok Bots) */}
        {/* <StatsBannerSection /> */}

        {/* 3. Official Grok Bots Banner Section (Dark Navy + 10 Bots + Track Badges) */}
        <GrokBotsBannerSection />
      </div>

      {/* 3. The 10 Grok Bot Companions Interactive Showcase */}
      {/* <GrokBotCompanionsSection /> */}

      {/* 4. Three Pillars of the Private Education Association (PEA, LMS, Bots) */}
      <ThreePillarsSection />

      {/* 5. Meet Your Instructor (PaulMichael Rowland) */}
      <InstructorSection />

      {/* 6. Masterclass Membership Section ($69/mo Full Membership Pass) */}
      <div className="relative">
        {holidayActive && (
          <>
            <HangingOrnamentsCluster className="hidden lg:block absolute top-0 left-6 w-36 h-32 opacity-95 z-10" />
            <HangingOrnamentsCluster className="hidden lg:block absolute top-0 right-6 w-36 h-32 opacity-95 z-10" flipX />
          </>
        )}
        <MasterclassSection />
      </div>

      {/*7. Offer Component */}
      <Offer />

      {/* 8. Explore Our Premium Courses (Become Private, Operate Private, Financial Freedom) */}
      <div className="relative">
        {holidayActive && (
          <HangingOrnamentsCluster className="hidden lg:block absolute top-0 right-8 w-32 h-28 opacity-95 z-10" />
        )}
        <CoursesSection />
      </div>

      {/* 9. Become and Operate Private Free Recorded Class & FAQ */}
      <FreeWebinarSection />

      {/* 7. The 4-Step Freedom Formula Sequence */}
      {/* <FreedomFormulaSection /> */}

      {/* 10. Simple Pricing & Good To Know Section */}
      <div className="relative">
        {holidayActive && (
          <>
            <FestiveRibbonCorner className="hidden lg:block absolute top-2 left-0 w-44 h-34 opacity-85 z-10" />
            <FestiveRibbonCorner className="hidden lg:block absolute top-2 right-0 w-44 h-34 opacity-85 z-10" flipX />
          </>
        )}
        <PricingSection />
      </div>

      {/* 11. Student Voices & Testimonials */}
      {/* <TestimonialsSection /> */}

      {/* 12. Contact & Let's Build Your Next Step */}
      <div className="relative">
        {holidayActive && (
          <ChristmasTreeWithGifts className="hidden lg:block absolute bottom-2 right-3 xl:bottom-3 xl:right-6 w-16 h-20 xl:w-24 xl:h-28 opacity-95 z-10 drop-shadow-md" />
        )}
        <ContactSection />
      </div>
    </div>
  );
}
