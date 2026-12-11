"use client";

import React from "react";

const SNOWFLAKES = [
  { left: "6%", delay: "0s", duration: "11s", size: 4, opacity: 0.45 },
  { left: "14%", delay: "3s", duration: "14s", size: 3, opacity: 0.35 },
  { left: "24%", delay: "1.5s", duration: "12s", size: 5, opacity: 0.4 },
  { left: "36%", delay: "5s", duration: "15s", size: 3, opacity: 0.3 },
  { left: "48%", delay: "2s", duration: "13s", size: 4, opacity: 0.4 },
  { left: "58%", delay: "4s", duration: "11s", size: 3, opacity: 0.35 },
  { left: "68%", delay: "0.8s", duration: "14s", size: 5, opacity: 0.45 },
  { left: "78%", delay: "2.5s", duration: "12s", size: 3, opacity: 0.35 },
  { left: "88%", delay: "1s", duration: "13s", size: 4, opacity: 0.4 },
  { left: "94%", delay: "4.5s", duration: "15s", size: 3, opacity: 0.3 },
];

export function SubtleSnowfall() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-10"
    >
      <style>{`
        @keyframes ca-snow-fall {
          0% { transform: translateY(-10px) translateX(0px); opacity: 0; }
          15% { opacity: 1; }
          85% { opacity: 1; }
          100% { transform: translateY(680px) translateX(18px); opacity: 0; }
        }
      `}</style>
      {SNOWFLAKES.map((flake, i) => (
        <span
          key={i}
          className="absolute top-0 rounded-full bg-white"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            boxShadow: "0 0 6px rgba(255,255,255,0.65)",
            animation: `ca-snow-fall ${flake.duration} linear ${flake.delay} infinite`,
          }}
        />
      ))}
    </div>
  );
}

export function FestiveRibbonCorner({
  className = "",
  flipX = false,
}: {
  className?: string;
  flipX?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 140"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      style={flipX ? { transform: "scaleX(-1)" } : undefined}
    >
      {/* Pine Boughs */}
      <path
        d="M0 16 C40 24, 80 18, 128 4"
        stroke="#166534"
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M0 44 C36 40, 68 28, 102 10"
        stroke="#15803d"
        strokeWidth="4.5"
        strokeLinecap="round"
        opacity="0.6"
      />
      <path
        d="M12 70 C28 52, 48 36, 70 18"
        stroke="#22c55e"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.35"
      />
      {/* Red Satin Ribbon Bow */}
      <path
        d="M28 28 C12 16, 12 4, 28 14 C44 4, 44 16, 28 28 Z"
        fill="#dc2626"
        opacity="0.9"
      />
      <path
        d="M28 28 L16 54 M28 28 L42 50"
        stroke="#b91c1c"
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.85"
      />
      <circle cx="28" cy="24" r="4" fill="#fbbf24" />
      {/* Gold & Crimson Ornaments */}
      <line x1="78" y1="16" x2="78" y2="38" stroke="#fcd34d" strokeWidth="1" opacity="0.6" />
      <circle cx="78" cy="44" r="7" fill="#d97706" opacity="0.9" />
      <circle cx="76" cy="42" r="2" fill="#fef3c7" opacity="0.7" />
      <line x1="112" y1="8" x2="112" y2="26" stroke="#fcd34d" strokeWidth="1" opacity="0.6" />
      <circle cx="112" cy="31" r="5.5" fill="#dc2626" opacity="0.9" />
    </svg>
  );
}

export function SubtleChristmasTreeAccent({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 80 100"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
    >
      {/* Star */}
      <path
        d="M40 4 L42.5 11 L50 11 L44 15.5 L46.5 22.5 L40 18 L33.5 22.5 L36 15.5 L30 11 L37.5 11 Z"
        fill="#fbbf24"
        opacity="0.9"
      />
      {/* Tree Tiers */}
      <path d="M40 18 L58 44 H22 Z" fill="#15803d" opacity="0.85" />
      <path d="M40 34 L64 64 H16 Z" fill="#166534" opacity="0.88" />
      <path d="M40 52 L70 84 H10 Z" fill="#14532d" opacity="0.92" />
      {/* Trunk */}
      <rect x="35" y="84" width="10" height="12" rx="2" fill="#78350f" opacity="0.9" />
      {/* Tiny Ornament Lights */}
      <circle cx="36" cy="36" r="2" fill="#f87171" />
      <circle cx="46" cy="40" r="2" fill="#fde047" />
      <circle cx="32" cy="56" r="2.2" fill="#fde047" />
      <circle cx="48" cy="58" r="2.2" fill="#f87171" />
      <circle cx="26" cy="76" r="2.3" fill="#38bdf8" />
      <circle cx="42" cy="74" r="2.3" fill="#fde047" />
      <circle cx="55" cy="78" r="2.3" fill="#f87171" />
    </svg>
  );
}

export function SantaPeekingAccent({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 96 84"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
    >
      {/* Santa Hat */}
      <path d="M22 42 C24 18, 48 6, 72 18 L64 38 Z" fill="#dc2626" />
      <path d="M68 16 C76 18, 82 24, 80 30" stroke="#dc2626" strokeWidth="8" strokeLinecap="round" />
      <circle cx="82" cy="31" r="6" fill="#ffffff" />
      {/* Hat Trim */}
      <rect x="18" y="36" width="52" height="11" rx="5.5" fill="#ffffff" />
      {/* Face */}
      <circle cx="44" cy="54" r="16" fill="#fde68a" />
      {/* Rosy Cheeks & Eyes */}
      <circle cx="38" cy="52" r="2" fill="#0f172a" />
      <circle cx="50" cy="52" r="2" fill="#0f172a" />
      <circle cx="34" cy="57" r="3" fill="#fca5a5" opacity="0.7" />
      <circle cx="54" cy="57" r="3" fill="#fca5a5" opacity="0.7" />
      <circle cx="44" cy="56" r="2.8" fill="#ef4444" />
      {/* Beard */}
      <path
        d="M27 56 C27 72, 36 80, 44 80 C52 80, 61 72, 61 56 C55 61, 33 61, 27 56 Z"
        fill="#ffffff"
      />
      {/* Mustache */}
      <path d="M35 60 Q44 56 53 60 Q44 65 35 60 Z" fill="#f8fafc" />
      {/* Little Gloves Holding Card Edge */}
      <circle cx="22" cy="74" r="6.5" fill="#b91c1c" />
      <circle cx="66" cy="74" r="6.5" fill="#b91c1c" />
    </svg>
  );
}

export function HangingOrnamentsCluster({
  className = "",
  flipX = false,
}: {
  className?: string;
  flipX?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 110"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      style={flipX ? { transform: "scaleX(-1)" } : undefined}
    >
      {/* Strings */}
      <line x1="26" y1="0" x2="26" y2="52" stroke="#d97706" strokeWidth="1.4" opacity="0.7" />
      <line x1="58" y1="0" x2="58" y2="34" stroke="#d97706" strokeWidth="1.4" opacity="0.7" />
      <line x1="88" y1="0" x2="88" y2="66" stroke="#d97706" strokeWidth="1.4" opacity="0.7" />
      {/* Caps */}
      <rect x="22" y="49" width="8" height="4" rx="1" fill="#fbbf24" />
      <rect x="54" y="31" width="8" height="4" rx="1" fill="#fbbf24" />
      <rect x="84" y="63" width="8" height="4" rx="1" fill="#fbbf24" />
      {/* Baubles */}
      <circle cx="26" cy="66" r="13" fill="#dc2626" />
      <circle cx="22" cy="61" r="3.5" fill="#fca5a5" opacity="0.55" />
      <circle cx="58" cy="45" r="10" fill="#15803d" />
      <circle cx="55" cy="42" r="2.5" fill="#86efac" opacity="0.55" />
      <circle cx="88" cy="81" r="14" fill="#d97706" />
      <circle cx="84" cy="76" r="3.5" fill="#fef3c7" opacity="0.65" />
    </svg>
  );
}

export function ChristmasTreeWithGifts({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 110 120"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
    >
      {/* Star */}
      <path
        d="M52 4 L55 13 L64 13 L57 18.5 L59.5 27 L52 22 L44.5 27 L47 18.5 L40 13 L49 13 Z"
        fill="#f59e0b"
      />
      {/* Tree Tiers */}
      <path d="M52 22 L73 50 H31 Z" fill="#15803d" />
      <path d="M52 38 L80 72 H24 Z" fill="#166534" />
      <path d="M52 58 L88 96 H16 Z" fill="#14532d" />
      {/* Trunk */}
      <rect x="46" y="96" width="12" height="16" rx="2" fill="#78350f" />
      {/* Ornaments */}
      <circle cx="46" cy="42" r="2.8" fill="#ef4444" />
      <circle cx="59" cy="44" r="2.8" fill="#fbbf24" />
      <circle cx="40" cy="63" r="3" fill="#fbbf24" />
      <circle cx="62" cy="65" r="3" fill="#ef4444" />
      <circle cx="34" cy="86" r="3.2" fill="#38bdf8" />
      <circle cx="52" cy="83" r="3.2" fill="#fbbf24" />
      <circle cx="68" cy="88" r="3.2" fill="#ef4444" />
      {/* Gift Box Left */}
      <rect x="14" y="94" width="22" height="18" rx="2.5" fill="#dc2626" />
      <rect x="23" y="94" width="4" height="18" fill="#fbbf24" />
      <rect x="14" y="101" width="22" height="3.5" fill="#fbbf24" />
      {/* Gift Box Right */}
      <rect x="72" y="98" width="20" height="14" rx="2.5" fill="#d97706" />
      <rect x="80" y="98" width="4" height="14" fill="#dc2626" />
      <rect x="72" y="103" width="20" height="3" fill="#dc2626" />
    </svg>
  );
}

export function HomepageSnowOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-30"
    >
      <style>{`
        @keyframes ca-page-snow {
          0% { transform: translateY(-12px) translateX(0px); opacity: 0; }
          10% { opacity: 0.45; }
          90% { opacity: 0.45; }
          100% { transform: translateY(105vh) translateX(22px); opacity: 0; }
        }
      `}</style>
      {SNOWFLAKES.map((flake, i) => (
        <span
          key={i}
          className="absolute top-0 rounded-full bg-sky-200/80"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            boxShadow: "0 0 6px rgba(255,255,255,0.7)",
            animation: `ca-page-snow ${flake.duration} linear ${flake.delay} infinite`,
          }}
        />
      ))}
    </div>
  );
}

export function HolidayGarlandDivider({ dark = false }: { dark?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative w-full py-2 flex items-center justify-center overflow-hidden ${
        dark ? "bg-[#020617]" : "bg-transparent"
      }`}
    >
      <div className="w-full max-w-5xl mx-auto px-6 flex items-center gap-3">
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-emerald-600/30 to-amber-400/40" />
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-red-500/80 shadow-[0_0_8px_rgba(239,68,68,0.6)]" />
          <span className="w-2 h-2 rounded-full bg-amber-400/90 shadow-[0_0_8px_rgba(251,191,36,0.7)]" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600/85 shadow-[0_0_8px_rgba(22,163,74,0.5)]" />
          <span className="w-2 h-2 rounded-full bg-amber-400/90 shadow-[0_0_8px_rgba(251,191,36,0.7)]" />
          <span className="w-2 h-2 rounded-full bg-red-500/80 shadow-[0_0_8px_rgba(239,68,68,0.6)]" />
        </div>
        <div className="flex-1 h-px bg-gradient-to-l from-transparent via-emerald-600/30 to-amber-400/40" />
      </div>
    </div>
  );
}
