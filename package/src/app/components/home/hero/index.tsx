"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import HeroContactOverlay from "./ContactOverlay";
import {
  isThanksgivingThemeEnabled,
  isHolidayThemeEnabled,
  getHolidayCalendarData,
  HolidayCalendarData,
} from "@/lib/themeConfig";
import { AutumnFoliageCorner } from "@/app/components/theme/ThanksgivingDecor";
import {
  SubtleSnowfall,
  FestiveRibbonCorner,
  SantaPeekingAccent,
} from "@/app/components/theme/ChristmasDecor";

// --- Luxury Ambient Blue Particle Field ---
const LuxuryParticles = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const colors = [
      "rgba(56, 189, 248, ",
      "rgba(14, 165, 233, ",
      "rgba(255, 255, 255, ",
    ];
    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      opacity: number;
      color: string;
    }> = [];
    const particleCount = 45;

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.15,
        vy: -Math.random() * 0.25 - 0.05,
        radius: Math.random() * 1.5 + 0.3,
        opacity: Math.random() * 0.25 + 0.05,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.beginPath();
        ctx.fillStyle = `${p.color}${p.opacity})`;
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-10 opacity-70 mix-blend-screen"
    />
  );
};

// Same number of rows as December 2026 and January 2027. It is drawn invisibly
// until the visitor's own date is known, so the card doesn't grow after loading.
const CALENDAR_PLACEHOLDER = getHolidayCalendarData(new Date(2027, 0, 1));

// --- Main Hero Component ---
const HeroSection = () => {
  const [showContactForm, setShowContactForm] = useState<boolean>(false);
  const [holidayActive, setHolidayActive] = useState<boolean>(() => isHolidayThemeEnabled());
  const [calendarData, setCalendarData] = useState<HolidayCalendarData | null>(null);
  const thanksgiving = isThanksgivingThemeEnabled();
  const calendar = calendarData ?? CALENDAR_PLACEHOLDER;

  useEffect(() => {
    const now = new Date();
    const active = isHolidayThemeEnabled(now);
    setHolidayActive(active);
    if (active) {
      setCalendarData(getHolidayCalendarData(now));
    } else {
      setCalendarData(null);
    }
  }, []);

  const heroContent = {
    eyebrow: "Creditor Academy Masterclass",
    title: "Become Private",
    titleAccent: "Operate Private",
    titleFreedom: "Achieve Financial Freedom",
    subTitle: "Build Generational Wealth",
    description:
      "Learn business trusts, asset protection, business credit, and financial sovereignty through the Creditor Academy Masterclass — the strategies the privileged use to build, protect, and pass on wealth.",
    bgImage: "https://res.cloudinary.com/jup2hjfk/image/upload/v1784883256/lifestylebg_l9rhch.png",
  };

  return (
    <div className="relative min-h-[70vh] lg:min-h-[660px] w-full flex items-center lg:items-end overflow-hidden bg-[#020617] text-white font-sans selection:bg-sky-500/30">
      {/* BACKGROUND GRAPHICS & TEXTURES */}
      <div className="absolute inset-0 z-0">
        {/* Main Hero Media Asset */}
        <div className="absolute inset-0 opacity-60 lg:w-full lg:opacity-100">
          <Image
            src={heroContent.bgImage}
            alt="City skyline used as the Creditor Academy course backdrop"
            fill
            priority
            quality={85}
            sizes="100vw"
            className="object-cover object-center transition-transform duration-4000 ease-out hover:scale-105"
          />

          {/* High-tech Grid Matrix Overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(56,189,248,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(56,189,248,0.02)_1px,transparent_1px)] bg-size-[5rem_5rem]" />
        </div>

        {/* Cinematic Vignettes & Dynamic Environmental Gradients */}
        <div className="absolute inset-0 bg-linear-to-r from-[#020617]/85 via-[#020617]/40 to-transparent hidden lg:block" />
        <div className="absolute inset-0 bg-linear-to-b from-[#020617]/90 via-transparent to-[#020617] lg:hidden block" />

        {/* Soft Organic Ambient Light Glares */}
        <div className={`absolute top-1/3 left-[-10%] w-[600px] h-[600px] ${thanksgiving ? "bg-[#D99438]/20" : "bg-sky-500/10"} blur-[180px] rounded-full pointer-events-none`} />
        <div className={`absolute bottom-10 right-1/4 w-[400px] h-[400px] ${thanksgiving ? "bg-[#B85C32]/20" : "bg-indigo-500/5"} blur-[150px] rounded-full pointer-events-none`} />

        {/* Homepage-only subtle Christmas snowfall & corner ribbon accents */}
        {holidayActive && (
          <>
            <SubtleSnowfall />
            <FestiveRibbonCorner className="hidden lg:block absolute top-24 left-0 w-24 h-20 xl:top-20 xl:w-36 xl:h-28 2xl:w-52 2xl:h-40 opacity-90 z-10" />
            <FestiveRibbonCorner className="hidden lg:block absolute top-24 right-0 w-24 h-20 xl:top-20 xl:w-36 xl:h-28 2xl:w-52 2xl:h-40 opacity-90 z-10" flipX />
          </>
        )}

        {/* Thanksgiving Golden Sunset & Foliage Edge Framing commented out
        {thanksgiving && (
          <>
            <div className="absolute inset-0 bg-gradient-to-tr from-[#69452F]/45 via-[#B85C32]/15 to-[#E8B85C]/22 pointer-events-none" />
            <div className="absolute top-1/4 right-[-5%] w-[520px] h-[520px] bg-[#E8B85C]/18 blur-[160px] rounded-full pointer-events-none" />
            <AutumnFoliageCorner className="hidden lg:block absolute bottom-0 right-0 w-64 h-48 opacity-65 z-10" flipX flipY />
          </>
        )} */}
      </div>

      {/* TYPOGRAPHY & CTA LAYOUT CONTAINER */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-5 sm:px-10 lg:px-12 xl:px-16 pt-24 pb-12 sm:pt-28 sm:pb-16 lg:pt-32 lg:pb-18 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 lg:gap-8 xl:gap-12">
        <div className="max-w-2xl text-left flex flex-col items-start backdrop-blur-[2px] lg:backdrop-blur-none p-4 lg:p-0 rounded-2xl">
          {/* Premium Eyebrow Flag */}
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className={`inline-flex items-center gap-3 text-[8px] sm:text-[10px] uppercase tracking-[0.4em] ${thanksgiving ? "text-[#E8B85C]" : "text-sky-400"} font-bold mb-4`}
          >
            <span className={`w-6 h-px bg-linear-to-r ${thanksgiving ? "from-[#E8B85C]" : "from-sky-400"} to-transparent`} />
            <span className={`bg-linear-to-r ${thanksgiving ? "from-[#E8B85C] via-[#FFF7E9] to-white" : "from-sky-400 via-sky-200 to-white"} bg-clip-text text-transparent`}>
              {heroContent.eyebrow}
            </span>
          </motion.div>

          {/* Heading Architectural Complex */}
          <h1 className="font-serif tracking-tight leading-[1.08] text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white w-full">
            {/* Heading 1: Become Private */}
            <motion.span
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.8,
                delay: 0.1,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="block tracking-tight drop-shadow-md text-slate-50"
            >
              {heroContent.title}
            </motion.span>

            {/* Heading 2: Operate Private */}
            <motion.span
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.8,
                delay: 0.22,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`block text-transparent bg-clip-text bg-linear-to-r ${thanksgiving ? "from-[#E8B85C] via-[#FFF7E9] to-[#D99438]" : "from-sky-400 via-sky-100 to-slate-200"} font-light italic mt-1`}
            >
              {heroContent.titleAccent}
            </motion.span>

            {/* Heading 3: Financial Freedom */}
            <motion.span
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.8,
                delay: 0.34,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`block text-transparent bg-clip-text bg-linear-to-r ${thanksgiving ? "from-[#FFF7E9] via-[#F0E5D5] to-[#E8B85C]" : "from-white via-slate-200 to-sky-300"} font-light pb-2 mt-1 tracking-tight text-xl sm:text-2xl lg:text-5xl italic`}
            >
              {heroContent.titleFreedom}
            </motion.span>

            {/* Micro Separation Rule */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className={`h-px w-1/3 bg-linear-to-r ${thanksgiving ? "from-[#E8B85C]/70" : "from-sky-500/50"} to-transparent my-4 origin-left`}
            />

            {/* Sub-Headline Label */}
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.8,
                delay: 0.55,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`block text-sm sm:text-lg lg:text-xl font-sans font-medium tracking-[0.12em] ${thanksgiving ? "text-[#E8B85C]/95" : "text-sky-300/90"} uppercase`}
            >
              {heroContent.subTitle}
            </motion.span>
          </h1>

          {/* Context Body Copy */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.7 }}
            className="mt-6 mb-9 text-xs sm:text-sm text-slate-300 leading-relaxed tracking-wide font-light max-w-lg"
          >
            {heroContent.description}
          </motion.p>

          {/* High-Fidelity Call To Action Interfaces */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center justify-start gap-4 w-full sm:w-auto"
          >
            {/* Primary Action Button */}
            <Link
              href="#masterclass-plan"
              className={`group relative inline-flex items-center justify-between gap-4 sm:gap-6 whitespace-nowrap ${thanksgiving ? "bg-[#FFF7E9] text-[#69452F] hover:shadow-[0_0_35px_rgba(232,184,92,0.45)]" : "bg-white text-[#020617] hover:shadow-[0_0_35px_rgba(56,189,248,0.4)]"} font-bold text-[11px] uppercase tracking-[0.2em] rounded-full pl-6 sm:pl-7 pr-2.5 py-2.5 shadow-[0_10px_30px_rgba(2,6,23,0.3)] transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0`}
            >
              <span>Join Membership</span>
              <span className={`w-9 h-9 rounded-full shrink-0 ${thanksgiving ? "bg-[#B85C32] group-hover:bg-[#D99438]" : "bg-[#020617] group-hover:bg-sky-500"} text-white flex items-center justify-center transition-all duration-300 group-hover:rotate-45`}>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <line x1="7" y1="17" x2="17" y2="7" />
                  <polyline points="7 7 17 7 17 17" />
                </svg>
              </span>
            </Link>

            {/* Secondary Action Button - Highlighted */}
            <Link
              href="/webinar"
              className={`inline-flex items-center justify-center gap-3 whitespace-nowrap px-6 sm:px-7 py-3.5 rounded-full ${
                thanksgiving
                  ? "bg-[#B85C32] hover:bg-[#a04e28] text-white border border-[#E8B85C]/50 shadow-[0_8px_25px_rgba(184,92,50,0.4)]"
                  : "bg-gradient-to-r from-[#026fe2] to-[#0090ff] hover:from-[#025ec0] hover:to-[#007cdb] text-white border border-sky-300/40 shadow-[0_8px_25px_rgba(2,111,226,0.45)] hover:shadow-[0_12px_30px_rgba(2,111,226,0.6)]"
              } font-bold text-[11px] uppercase tracking-[0.2em] transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 group`}
            >
              <span>Watch Free Webinar</span>
              <span className="relative flex h-2 w-2 items-center justify-center">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-80" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
              </span>
            </Link>
          </motion.div>
        </div>

        {/* RIGHT SIDE: Christmas / Holiday Season "Let's Connect" Card (when holiday theme active) */}
        {holidayActive && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-[440px] lg:w-[395px] xl:w-[435px] shrink-0 self-center lg:self-end mt-4 sm:mt-0"
          >
            {/* Peeking Santa on top-right of the Holiday Card */}
            <SantaPeekingAccent className="absolute -top-9 sm:-top-12 right-4 sm:right-5 w-14 h-12 sm:w-20 sm:h-18 z-20 drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]" />
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b4729] via-[#0d5431] to-[#062917] border border-amber-300/45 ring-1 ring-amber-200/20 shadow-[0_28px_70px_rgba(0,0,0,0.6)] p-6 sm:p-7">
              {/* Curved Fairy Lights Wire + Warm Glowing Bulbs */}
              <svg className="pointer-events-none absolute top-0 inset-x-0 w-full h-8 opacity-80" viewBox="0 0 440 32" fill="none" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 4 Q110 22 220 6 Q330 22 440 4" stroke="#f59e0b" strokeOpacity="0.45" strokeWidth="1.2" />
              </svg>
              <div className="pointer-events-none absolute top-0 inset-x-0 flex justify-around px-8 opacity-95" aria-hidden="true">
                <span className="w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_12px_#fcd34d] translate-y-2.5" />
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 shadow-[0_0_12px_#f87171] translate-y-3.5" />
                <span className="w-2 h-2 rounded-full bg-amber-200 shadow-[0_0_14px_#fde68a] translate-y-2" />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 shadow-[0_0_12px_#6ee7b7] translate-y-3" />
                <span className="w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_12px_#fcd34d] translate-y-2" />
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 shadow-[0_0_12px_#f87171] translate-y-3" />
              </div>

              {/* Subtle Snowflakes & Festive Glow */}
              <div className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-amber-300/15 blur-2xl" aria-hidden="true" />
              <div className="pointer-events-none absolute -bottom-12 -left-12 w-40 h-40 rounded-full bg-red-500/15 blur-2xl" aria-hidden="true" />

              {/* Decorative Corner Ornaments (SVG) */}
              <svg className="pointer-events-none absolute top-2 left-2 w-14 h-14 opacity-85" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                <path d="M4 18C14 14 22 10 30 4M8 28C16 22 24 16 28 8" stroke="#34d399" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="16" cy="24" r="6" fill="#d4af37" />
                <circle cx="14" cy="22" r="2" fill="#fef3c7" opacity="0.75" />
                <circle cx="24" cy="12" r="2.5" fill="#dc2626" />
                <circle cx="28" cy="15" r="2" fill="#ef4444" />
              </svg>
              <svg className="pointer-events-none absolute top-2 right-2 w-14 h-14 opacity-85" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                <path d="M60 18C50 14 42 10 34 4M56 28C48 22 40 16 36 8" stroke="#34d399" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="48" cy="24" r="6" fill="#dc2626" />
                <circle cx="46" cy="22" r="2" fill="#fca5a5" opacity="0.75" />
                <circle cx="38" cy="13" r="3" fill="#d4af37" />
              </svg>

              {/* Card Content Row: Heading + Dynamic Calendar */}
              <div className="relative z-10 flex flex-col min-[430px]:flex-row min-[430px]:items-center min-[430px]:justify-between gap-4 pt-3 sm:pt-4">
                <div className="flex-1 min-w-0">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-200/95 mb-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse" />
                    Holiday Advisory
                  </span>
                  <h2 className="font-serif font-bold text-2xl sm:text-[26px] leading-tight text-transparent bg-clip-text bg-gradient-to-r from-[#fef3c7] via-[#fde68a] to-[#f5d061] drop-shadow-sm">
                    Let&apos;s Connect This Holiday Season
                  </h2>
                  <p className="mt-2 text-xs text-emerald-100/85 leading-relaxed font-normal">
                    Schedule a 1-on-1 call with our advisors or send your inquiry in seconds.
                  </p>
                </div>

                {/* Mini Dynamic Calendar Visual */}
                <div
                  aria-hidden={!calendarData}
                  className={`shrink-0 w-44 min-[430px]:w-36 sm:w-40 self-center min-[430px]:self-auto rounded-xl overflow-hidden bg-[#fdf8ec] text-slate-800 shadow-xl border border-amber-200/90 rotate-2 ${
                    calendarData ? "" : "invisible"
                  }`}
                >
                  <div className="bg-gradient-to-r from-[#b91c1c] to-[#991b1b] text-white text-[9px] font-bold tracking-widest uppercase text-center py-1.5">
                    {calendar.monthLabel}
                  </div>
                  <div className="px-1.5 pt-1.5 pb-0.5 grid grid-cols-7 gap-0.5 text-[7px] font-bold text-center text-red-700/80 uppercase">
                    <span>Mo</span>
                    <span>Tu</span>
                    <span>We</span>
                    <span>Th</span>
                    <span>Fr</span>
                    <span>Sa</span>
                    <span>Su</span>
                  </div>
                  <div className="px-1.5 pb-2 grid grid-cols-7 gap-0.5 text-[8px] font-semibold text-center text-slate-700">
                    {calendar.leadingPrevDays.map((d, idx) => (
                      <span key={`prev-${idx}`} className="text-slate-400">
                        {d}
                      </span>
                    ))}
                    {Array.from({ length: calendar.daysInMonth }, (_, i) => i + 1).map((day) => (
                      <span
                        key={day}
                        className={
                          day === calendar.specialDay
                            ? `inline-flex items-center justify-center rounded-full bg-emerald-700 text-white font-bold shadow-xs ${
                                calendar.highlightDay === calendar.specialDay
                                  ? "ring-2 ring-amber-300"
                                  : ""
                              }`
                            : day === calendar.highlightDay
                            ? "inline-flex items-center justify-center rounded-sm bg-amber-300 text-slate-900 font-bold shadow-xs"
                            : ""
                        }
                      >
                        {day}
                      </span>
                    ))}
                    {calendar.trailingNextDays.map((d, idx) => (
                      <span key={`next-${idx}`} className="text-slate-400">
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Glossy Red & Gold "BOOK A MEETING ->" CTA Button */}
              <div className="relative z-10 mt-6">
                <button
                  type="button"
                  onClick={() => setShowContactForm(true)}
                  className="group relative overflow-hidden w-full flex items-center justify-center gap-3 py-3.5 px-6 rounded-full bg-gradient-to-r from-[#b91c1c] via-[#dc2626] to-[#991b1b] hover:from-[#dc2626] hover:to-[#b91c1c] text-white font-bold text-xs sm:text-sm uppercase tracking-wider border border-amber-300/70 shadow-[0_10px_28px_rgba(185,28,28,0.55)] hover:shadow-[0_14px_34px_rgba(245,158,11,0.38)] transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                >
                  <span className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-amber-200/70 to-transparent" />
                  <svg className="w-4 h-4 text-amber-200 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  <span>Book A Meeting</span>
                  <span className="text-amber-200 transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
                </button>
                <p className="mt-3 text-center text-[11px] text-amber-100/85 font-medium tracking-wide">
                  Reserve your holiday slot in seconds &bull; Instant confirmation
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Overlay Modal Portal */}
      <AnimatePresence>
        {showContactForm && (
          <HeroContactOverlay onClose={() => setShowContactForm(false)} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default HeroSection;