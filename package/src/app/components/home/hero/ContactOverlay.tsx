"use client";

import { motion } from "framer-motion";
import { X, Calendar } from "lucide-react";
import GoogleSheetContactForm from "@/app/components/shared/GoogleSheetContactForm";

interface HeroContactOverlayProps {
  onClose?: () => void;
}

export default function HeroContactOverlay({ onClose }: HeroContactOverlayProps) {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, y: -16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -16, scale: 0.96 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="pointer-events-auto w-full max-w-md bg-neutral-900/95 backdrop-blur-2xl border border-white/15 rounded-3xl shadow-[0_24px_60px_rgba(0,0,0,0.75)] relative z-[100]"
      >
        {/* Clean Header */}
        <div className="relative px-6 py-5 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-[#0b4628]/60 to-transparent rounded-t-3xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#b91c1c] to-[#991b1b] border border-amber-300/40 flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5 text-amber-200" />
            </div>
            <div>
              <h3 className="text-white font-serif font-bold text-lg leading-tight">
                Let&apos;s Connect
              </h3>
              <p className="text-xs text-slate-300">
                Book a call or send a quick request
              </p>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onClose?.();
            }}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 transition-colors cursor-pointer"
            aria-label="Close booking modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Clean Form Body */}
        <div className="p-5 sm:p-6 max-h-[75vh] overflow-y-auto custom-scrollbar">
          <GoogleSheetContactForm
            theme="dark"
            compact={true}
            defaultPurpose="Meeting Request (Book a Call)"
          />
        </div>
      </motion.div>
    </div>
  );
}
