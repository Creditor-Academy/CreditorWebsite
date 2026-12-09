"use client";

import { useState, useId } from "react";
import {
  User,
  Mail,
  Phone,
  MessageSquare,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Calendar,
  ExternalLink,
} from "lucide-react";
import {
  COUNSELOR_BOOKING_LINKS,
  INQUIRY_PURPOSE_OPTIONS,
  InquiryPurpose,
} from "@/config/bookingLinks";

interface GoogleSheetContactFormProps {
  theme?: "light" | "dark" | "auto";
  compact?: boolean;
  defaultPurpose?: InquiryPurpose;
  onSuccess?: () => void;
  className?: string;
}

const PREFERRED_CONTACT_OPTIONS = [
  { value: "Email", label: "Email" },
  { value: "Phone Call", label: "Phone Call" },
  { value: "Text / SMS", label: "Text / SMS" },
];

export default function GoogleSheetContactForm({
  theme = "auto",
  compact = false,
  defaultPurpose = "General Query",
  onSuccess,
  className = "",
}: GoogleSheetContactFormProps) {
  const formId = useId();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    purpose: defaultPurpose,
    preferredContact: "Email",
    counselorId: COUNSELOR_BOOKING_LINKS[0].id,
    message: "",
  });

  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [bookedCounselorUrl, setBookedCounselorUrl] = useState<string | null>(null);

  const selectedCounselor =
    COUNSELOR_BOOKING_LINKS.find((c) => c.id === formData.counselorId) ||
    COUNSELOR_BOOKING_LINKS[0];

  const isMeetingPurpose = formData.purpose === "Meeting Request (Book a Call)";

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (status === "error") {
      setStatus("idle");
      setErrorMessage("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedPhone = formData.phone.trim();
    const trimmedPurpose = formData.purpose.trim() || "General Query";
    const trimmedMessage = formData.message.trim();

    if (!trimmedName) {
      setStatus("error");
      setErrorMessage("Please enter your full name.");
      return;
    }
    if (!trimmedEmail) {
      setStatus("error");
      setErrorMessage("Please enter your email address.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setStatus("error");
      setErrorMessage("Please enter a valid email address.");
      return;
    }
    if (!trimmedPhone) {
      setStatus("error");
      setErrorMessage("Please enter your phone number.");
      return;
    }

    setStatus("submitting");
    setErrorMessage("");

    // Open the selected advisor's calendar synchronously inside the click handler
    // so Chrome's popup blocker never blocks it after the async fetch.
    const calendarUrlToOpen = isMeetingPurpose ? selectedCounselor?.url : null;
    if (calendarUrlToOpen) {
      setBookedCounselorUrl(calendarUrlToOpen);
      window.open(calendarUrlToOpen, "_blank", "noopener,noreferrer");
    } else {
      setBookedCounselorUrl(null);
    }

    try {
      const response = await fetch("/api/contact-inquiry", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          purpose: trimmedPurpose,
          preferredContact: formData.preferredContact,
          counselor: isMeetingPurpose ? selectedCounselor.name : "",
          message: trimmedMessage,
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to submit inquiry.");
      }

      setStatus("success");
      setFormData({
        name: "",
        email: "",
        phone: "",
        purpose: defaultPurpose,
        preferredContact: "Email",
        counselorId: COUNSELOR_BOOKING_LINKS[0].id,
        message: "",
      });
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      console.error("Form submission error:", err);
      setStatus("error");
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Failed to send message. Please check your connection and try again."
      );
    }
  };

  const isDark = theme === "dark";
  const isLight = theme === "light";

  const labelClass = isDark
    ? "text-slate-300 font-medium"
    : isLight
    ? "text-slate-700 font-semibold"
    : "text-slate-700 dark:text-slate-300 font-semibold";

  const inputClass = isDark
    ? "w-full bg-white/5 border border-white/15 text-white placeholder-slate-400 focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
    : isLight
    ? "w-full bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20"
    : "w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:bg-white dark:focus:bg-white/10 focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20";

  return (
    <div className={`w-full ${className}`}>
      {status === "success" ? (
        <div
          className={`p-6 rounded-2xl text-center flex flex-col items-center justify-center ${
            isDark
              ? "bg-white/5 border border-white/10 text-white"
              : "bg-emerald-50/70 border border-emerald-200 text-slate-900"
          }`}
        >
          <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mb-3">
            <CheckCircle2 size={28} />
          </div>
          <h3 className="text-lg font-bold mb-1.5">
            {bookedCounselorUrl ? "Saved & Calendar Opened!" : "Request Submitted!"}
          </h3>
          <p
            className={`text-xs max-w-xs mb-4 leading-relaxed ${
              isDark ? "text-slate-300" : "text-slate-600"
            }`}
          >
            {bookedCounselorUrl
              ? "Please pick your time slot in the calendar tab that just opened."
              : "We recorded your request and sent a copy to your email."}
          </p>

          {bookedCounselorUrl && (
            <a
              href={bookedCounselorUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mb-3 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors"
            >
              <Calendar size={14} />
              <span>Open Calendar Again</span>
              <ExternalLink size={12} />
            </a>
          )}

          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="text-xs font-medium text-slate-400 hover:text-white underline cursor-pointer"
          >
            Send another request
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className={`flex flex-col ${compact ? "gap-3.5" : "gap-4"}`}>
          {status === "error" && errorMessage && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Full Name */}
          <div>
            <label htmlFor={`${formId}-name`} className={`block text-xs mb-1 ${labelClass}`}>
              Full Name <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                id={`${formId}-name`}
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="Your full name"
                className={`pl-10 pr-3.5 py-2.5 rounded-xl text-sm transition-all ${inputClass}`}
              />
            </div>
          </div>

          {/* Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor={`${formId}-email`} className={`block text-xs mb-1 ${labelClass}`}>
                Email <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  id={`${formId}-email`}
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className={`pl-10 pr-3.5 py-2.5 rounded-xl text-sm transition-all ${inputClass}`}
                />
              </div>
            </div>

            <div>
              <label htmlFor={`${formId}-phone`} className={`block text-xs mb-1 ${labelClass}`}>
                Phone <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  id={`${formId}-phone`}
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+1 (555) 000-0000"
                  className={`pl-10 pr-3.5 py-2.5 rounded-xl text-sm transition-all ${inputClass}`}
                />
              </div>
            </div>
          </div>

          {/* Topic & Preferred Contact */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor={`${formId}-purpose`} className={`block text-xs mb-1 ${labelClass}`}>
                Topic
              </label>
              <select
                id={`${formId}-purpose`}
                name="purpose"
                value={formData.purpose}
                onChange={handleChange}
                className={`px-3.5 py-2.5 rounded-xl text-sm transition-all cursor-pointer ${inputClass}`}
              >
                {INQUIRY_PURPOSE_OPTIONS.map((opt) => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    className={isDark ? "bg-neutral-900 text-white" : "bg-white text-slate-900"}
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor={`${formId}-preferredContact`} className={`block text-xs mb-1 ${labelClass}`}>
                Reply Via
              </label>
              <select
                id={`${formId}-preferredContact`}
                name="preferredContact"
                value={formData.preferredContact}
                onChange={handleChange}
                className={`px-3.5 py-2.5 rounded-xl text-sm transition-all cursor-pointer ${inputClass}`}
              >
                {PREFERRED_CONTACT_OPTIONS.map((opt) => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    className={isDark ? "bg-neutral-900 text-white" : "bg-white text-slate-900"}
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Clean Counselor Pills (Only when Booking a Meeting) */}
          {isMeetingPurpose && (
            <div>
              <span className={`block text-xs mb-1.5 ${labelClass}`}>
                Choose Advisor
              </span>
              <div className="grid grid-cols-3 gap-2">
                {COUNSELOR_BOOKING_LINKS.map((counselor) => {
                  const isSelected = formData.counselorId === counselor.id;
                  return (
                    <button
                      key={counselor.id}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, counselorId: counselor.id }))
                      }
                      className={`py-2 px-3 rounded-xl border text-center text-xs font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? "bg-emerald-600 border-emerald-400 text-white shadow-sm"
                          : isDark
                          ? "bg-white/5 border-white/15 text-slate-200 hover:bg-white/10"
                          : "bg-white border-slate-200 text-slate-800 hover:border-blue-400"
                      }`}
                    >
                      {counselor.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Optional Message */}
          <div>
            <label htmlFor={`${formId}-message`} className={`block text-xs mb-1 ${labelClass}`}>
              Message <span className="opacity-50 font-normal">(optional)</span>
            </label>
            <div className="relative">
              <MessageSquare size={15} className="absolute left-3.5 top-3 text-slate-400 pointer-events-none" />
              <textarea
                id={`${formId}-message`}
                name="message"
                rows={2}
                value={formData.message}
                onChange={handleChange}
                placeholder="How can we help?"
                className={`pl-10 pr-3.5 py-2.5 rounded-xl text-sm resize-none transition-all ${inputClass}`}
              />
            </div>
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            disabled={status === "submitting"}
            className={`w-full flex items-center justify-center gap-2 py-3 px-5 rounded-xl font-bold text-sm text-white shadow-md active:scale-[0.99] transition-all disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer ${
              isMeetingPurpose
                ? "bg-gradient-to-r from-[#b91c1c] to-[#dc2626] hover:from-[#dc2626] hover:to-[#b91c1c] border border-amber-300/40"
                : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            }`}
          >
            {status === "submitting" ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>{isMeetingPurpose ? "Opening Calendar..." : "Submitting..."}</span>
              </>
            ) : isMeetingPurpose ? (
              <>
                <Calendar size={16} />
                <span>Book with {selectedCounselor.name} &rarr;</span>
              </>
            ) : (
              <>
                <Send size={16} />
                <span>Submit Request</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
