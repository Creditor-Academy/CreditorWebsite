/**
 * Seasonal / Holiday Theme Configuration
 */

export function isThanksgivingThemeEnabled(): boolean {
  return false;
}

/** End of 31 December 2026 in Seattle, where the academy is based. */
export const DEFAULT_HOLIDAY_THEME_EXPIRES_AT = "2027-01-01T00:00:00-08:00";

export interface HolidayThemeConfig {
  enabled: boolean;
  expiresAt: string | null;
}

export function getHolidayThemeConfig(): HolidayThemeConfig {
  const rawEnabled = process.env.NEXT_PUBLIC_HOLIDAY_THEME_ENABLED;
  const enabled = rawEnabled === undefined ? true : rawEnabled.trim().toLowerCase() === "true";
  const expiresAt =
    process.env.NEXT_PUBLIC_HOLIDAY_THEME_EXPIRES_AT?.trim() || DEFAULT_HOLIDAY_THEME_EXPIRES_AT;
  return { enabled, expiresAt };
}

export function isHolidayThemeEnabled(
  now: Date = new Date(),
  config: HolidayThemeConfig = getHolidayThemeConfig()
): boolean {
  if (!config.enabled) return false;
  if (config.expiresAt) {
    const expiryMs = Date.parse(config.expiresAt);
    if (!Number.isNaN(expiryMs) && now.getTime() >= expiryMs) {
      return false;
    }
  }
  return true;
}

export interface HolidayCalendarData {
  monthLabel: string;
  daysInMonth: number;
  leadingPrevDays: number[];
  trailingNextDays: number[];
  highlightDay: number | null;
  specialDay: number | null;
}

/**
 * Computes the mini calendar grid dynamically for the current month/year,
 * without hard-coding 2026 or December 2026.
 */
export function getHolidayCalendarData(now: Date = new Date()): HolidayCalendarData {
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed

  const monthLabel = now.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayJs = new Date(year, month, 1).getDay(); // 0=Sun..6=Sat
  const mondayBasedStart = (firstDayJs + 6) % 7; // 0=Mon..6=Sun

  const prevMonthDays = new Date(year, month, 0).getDate();
  const leadingPrevDays: number[] = [];
  for (let i = mondayBasedStart - 1; i >= 0; i--) {
    leadingPrevDays.push(prevMonthDays - i);
  }

  const totalCells = leadingPrevDays.length + daysInMonth;
  const trailingCount = (7 - (totalCells % 7)) % 7;
  const trailingNextDays: number[] = [];
  for (let i = 1; i <= trailingCount; i++) {
    trailingNextDays.push(i);
  }

  const isDecember = month === 11;
  const specialDay = isDecember ? 25 : null;
  const todayDate = now.getDate();
  const highlightDay =
    isDecember && todayDate > 25 ? null : todayDate;

  return {
    monthLabel,
    daysInMonth,
    leadingPrevDays,
    trailingNextDays,
    highlightDay,
    specialDay,
  };
}
