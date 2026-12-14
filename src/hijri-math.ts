import {
  HIJRI_MONTH_NAMES,
  type CalculatedReference,
  type CommitteeMetadata,
  type CurrentLunarResponse,
  type LunarMonthRecord,
  type PollingWindowStatus,
} from "./types";

const MONTH_ALIASES: Array<[RegExp, number]> = [
  [/muhar+[ae]m/i, 1],
  [/saf[ae]r/i, 2],
  [/(?:rabi[\s'\-`’]*(?:al|ul|u|i|el)?[\s'\-`’]*(?:awwal|awal|oula|ula|evvel|1|i\b)|^r\.?\s*evvel$)/i, 3],
  [/(?:rabi[\s'\-`’]*(?:al|ul|u|i|ath|at|as|el)?[\s'\-`’]*(?:thani|sani|akhir|aakhir|akhira|ukhra|ahir|2|ii\b)|^r\.?\s*ahir$)/i, 4],
  [/(?:j[au]m[a]+d[aiy]*[\s'\-`’]*(?:al|ul|u|i)?[\s'\-`’]*(?:awwal|awal|oula|ula|1|i\b)|cemaziyelevvel|^c\.?\s*evvel$)/i, 5],
  [/(?:j[au]m[a]+d[aiy]*[\s'\-`’]*(?:al|ul|u|i|ath|at|as|us)?[\s'\-`’]*(?:thani|sani|akhir|aakhir|akhirah|akhira|ukhra|2|ii\b)|cemaziyelahir|^c\.?\s*ahir$)/i, 6],
  [/rajab|rece[bp]/i, 7],
  [/sha'?b[a]n|saban/i, 8],
  [/rama[dz][a]n|ramadhan/i, 9],
  [/shaww?[a]l|sevval/i, 10],
  [/(?:dh?u|z[ui])[l'\-\s]*(?:al[\-\s]*)?(?:q[ai]'?dah?|qa'da|qada)|zilkade/i, 11],
  [/(?:dh?u|z[ui])[l'\-\s]*(?:al[\-\s]*)?hijj?ah?|zilhicce/i, 12],
];

const GREGORIAN_MONTHS: Record<string, number> = {
  jan: 1, january: 1,
  feb: 2, february: 2,
  mar: 3, march: 3,
  apr: 4, april: 4,
  may: 5,
  jun: 6, june: 6,
  jul: 7, july: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10,
  nov: 11, november: 11,
  dec: 12, december: 12,
};

export function parseHijriMonthNumber(raw: string): number | null {
  const cleaned = raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u02B0-\u02FF‘’'`]/g, "")
    .replace(/\u0131/g, "i")
    .trim();
  for (const [pattern, num] of MONTH_ALIASES) {
    if (pattern.test(cleaned)) return num;
  }
  return null;
}

export function getHijriMonthName(monthNum: number): string {
  return HIJRI_MONTH_NAMES[monthNum - 1] ?? `Month ${monthNum}`;
}

export function parseGregorianMonthNumber(name: string): number | null {
  return GREGORIAN_MONTHS[name.toLowerCase().trim()] ?? null;
}

export function formatIsoDate(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return formatIsoDate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

export function diffDaysIso(fromIso: string, toIso: string): number {
  const [y1, m1, d1] = fromIso.split("-").map(Number);
  const [y2, m2, d2] = toIso.split("-").map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t2 - t1) / 86_400_000);
}

export function getTodayInTimezone(timezone: string, now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

export function getUmmAlQuraDate(isoDate: string): {
  year: number;
  month: number;
  monthName: string;
  day: number;
  formatted: string;
} {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
    timeZone: "UTC",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(dt);

  const hYear = Number(parts.find((p) => p.type === "year")?.value ?? 1448);
  const hMonth = Number(parts.find((p) => p.type === "month")?.value ?? 1);
  const hDay = Number(parts.find((p) => p.type === "day")?.value ?? 1);
  const monthName = getHijriMonthName(hMonth);
  return {
    year: hYear,
    month: hMonth,
    monthName,
    day: hDay,
    formatted: `${hDay} ${monthName} ${hYear} AH`,
  };
}

/**
 * Generates deterministic Umm al-Qura lunar month start records for a range of Gregorian years.
 */
export function generateUmmAlQuraMonths(
  startIso: string,
  endIso: string,
): LunarMonthRecord[] {
  const records: LunarMonthRecord[] = [];
  let cursor = startIso;
  let prevKey = "";
  let prevIndex = -1;

  while (cursor <= endIso) {
    const uq = getUmmAlQuraDate(cursor);
    const key = `${uq.year}-${uq.month}`;
    if (uq.day === 1 && key !== prevKey) {
      if (prevIndex >= 0) {
        const len = diffDaysIso(records[prevIndex].gregorianStart, cursor);
        if (len === 29 || len === 30) {
          records[prevIndex].lengthDays = len;
        }
      }
      records.push({
        committeeSlug: "umm-al-qura",
        hijriYear: uq.year,
        hijriMonth: uq.month,
        monthName: uq.monthName,
        gregorianStart: cursor,
        lengthDays: null,
        sightingStatus: "calculated",
        sightingLocation: null,
        announcementUrl: "https://www.ummulqura.org.sa/en",
        rawExcerpt: `Umm al-Qura astronomical civil calendar: 1 ${uq.monthName} ${uq.year} AH begins ${cursor}.`,
        ingestedVia: "calculated",
        announcedAt: `${cursor}T00:00:00Z`,
      });
      prevIndex = records.length - 1;
      prevKey = key;
    }
    cursor = addDaysIso(cursor, 1);
  }
  return records;
}

/**
 * Derives previous month lengths (29 or 30) whenever consecutive Hijri months are present.
 */
export function fillConsecutiveMonthLengths(
  records: LunarMonthRecord[],
): LunarMonthRecord[] {
  const sorted = [...records].sort((a, b) =>
    a.gregorianStart.localeCompare(b.gregorianStart),
  );
  for (let i = 0; i < sorted.length - 1; i++) {
    const cur = sorted[i];
    const next = sorted[i + 1];
    const isConsecutive =
      (next.hijriYear === cur.hijriYear && next.hijriMonth === cur.hijriMonth + 1) ||
      (next.hijriYear === cur.hijriYear + 1 && cur.hijriMonth === 12 && next.hijriMonth === 1);
    if (isConsecutive) {
      const diff = diffDaysIso(cur.gregorianStart, next.gregorianStart);
      if (diff === 29 || diff === 30) {
        cur.lengthDays = diff;
      }
    }
  }
  return sorted;
}

/**
 * Resolves a Gregorian ISO date against a committee's confirmed lunar months.
 * Enforces the strict no-silent-fallback rule: if a physical sighting committee is past day 30
 * without a new month announcement, returns sightingStatus: 'pending_announcement' and fallbackUsed: false.
 */
export function resolveDateFromMonths(
  committee: CommitteeMetadata,
  months: LunarMonthRecord[],
  targetIsoDate: string,
  options: { afterMaghrib?: boolean; includeCalculatedReference?: boolean } = {},
): CurrentLunarResponse {
  const afterMaghrib = Boolean(options.afterMaghrib);
  const effectiveIso = afterMaghrib ? addDaysIso(targetIsoDate, 1) : targetIsoDate;
  const sorted = fillConsecutiveMonthLengths(months);

  // Find latest month whose gregorianStart <= effectiveIso
  let matchIdx = -1;
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (sorted[i].gregorianStart <= effectiveIso) {
      matchIdx = i;
      break;
    }
  }

  const uqRef = getUmmAlQuraDate(effectiveIso);

  const computeCrossMonthDayDiff = (
    cYear: number,
    cMonth: number,
    cDay: number,
  ): number => {
    if (cYear === uqRef.year && cMonth === uqRef.month) {
      return cDay - uqRef.day;
    }
    // Search nearby Umm al-Qura dates (+/- 5 days) to find exact calendar offset across month/year boundaries
    for (let offset = 1; offset <= 5; offset++) {
      const minus = getUmmAlQuraDate(addDaysIso(effectiveIso, -offset));
      if (minus.year === cYear && minus.month === cMonth && minus.day === cDay) {
        return -offset;
      }
      const plus = getUmmAlQuraDate(addDaysIso(effectiveIso, offset));
      if (plus.year === cYear && plus.month === cMonth && plus.day === cDay) {
        return offset;
      }
    }
    // Fallback for larger divergences: approximate by 29.53-day lunar months
    const cOrdinal = cYear * 12 + cMonth;
    const uqOrdinal = uqRef.year * 12 + uqRef.month;
    return Math.round((cOrdinal - uqOrdinal) * 29.53 + (cDay - uqRef.day));
  };

  const buildCalcRef = (
    committeeDate: { year: number; month: number; day: number } | null,
  ): CalculatedReference | undefined => {
    if (!options.includeCalculatedReference) return undefined;
    return {
      source: "umm-al-qura",
      hijriYear: uqRef.year,
      hijriMonth: uqRef.month,
      monthName: uqRef.monthName,
      day: uqRef.day,
      formatted: uqRef.formatted,
      dayDifference: committeeDate
        ? computeCrossMonthDayDiff(committeeDate.year, committeeDate.month, committeeDate.day)
        : 0,
    };
  };

  if (matchIdx === -1) {
    return {
      source: committee.slug,
      committeeName: committee.name,
      methodology: committee.methodology,
      sightingScope: committee.sightingScope,
      opticalAidPolicy: committee.opticalAidPolicy,
      criteriaSummary: committee.criteriaSummary,
      timezone: committee.timezone,
      gregorianDate: targetIsoDate,
      afterMaghrib,
      hijriDate: null,
      monthStatus: {
        gregorianStart: null,
        previousMonthDays: null,
        currentMonthLength: null,
        sightingStatus: "pending_announcement",
        next29thEvening: null,
        announcementUrl: committee.officialUrl,
        ingestedVia: null,
      },
      fallbackUsed: false,
      calculatedReference: buildCalcRef(null),
    };
  }

  const current = sorted[matchIdx];
  const prev = matchIdx > 0 ? sorted[matchIdx - 1] : null;
  const dayOfMonth = diffDaysIso(current.gregorianStart, effectiveIso) + 1;
  const next29thEvening = addDaysIso(current.gregorianStart, 28);

  // If beyond 30 days and no next month exists, do NOT silently fall back!
  if (dayOfMonth > 30) {
    return {
      source: committee.slug,
      committeeName: committee.name,
      methodology: committee.methodology,
      sightingScope: committee.sightingScope,
      opticalAidPolicy: committee.opticalAidPolicy,
      criteriaSummary: committee.criteriaSummary,
      timezone: committee.timezone,
      gregorianDate: targetIsoDate,
      afterMaghrib,
      hijriDate: null,
      monthStatus: {
        gregorianStart: current.gregorianStart,
        previousMonthDays: prev?.lengthDays ?? null,
        currentMonthLength: current.lengthDays,
        sightingStatus: "pending_announcement",
        next29thEvening,
        announcementUrl: current.announcementUrl ?? committee.officialUrl,
        ingestedVia: current.ingestedVia,
      },
      fallbackUsed: false,
      calculatedReference: buildCalcRef(null),
    };
  }

  // Day 30 on a non-calculated committee whose current month length is not yet confirmed
  // is provisional until the 29th-night sighting announcement is issued.
  const isProvisionalDay30 =
    committee.methodology !== "calculated" &&
    dayOfMonth === 30 &&
    current.lengthDays === null;

  const formatted = `${dayOfMonth} ${current.monthName} ${current.hijriYear} AH`;
  return {
    source: committee.slug,
    committeeName: committee.name,
    methodology: committee.methodology,
    sightingScope: committee.sightingScope,
    opticalAidPolicy: committee.opticalAidPolicy,
    criteriaSummary: committee.criteriaSummary,
    timezone: committee.timezone,
    gregorianDate: targetIsoDate,
    afterMaghrib,
    hijriDate: {
      year: current.hijriYear,
      month: current.hijriMonth,
      monthName: current.monthName,
      day: dayOfMonth,
      formatted,
    },
    monthStatus: {
      gregorianStart: current.gregorianStart,
      previousMonthDays: prev?.lengthDays ?? null,
      currentMonthLength: current.lengthDays,
      sightingStatus: isProvisionalDay30 ? "pending_announcement" : current.sightingStatus,
      next29thEvening,
      announcementUrl: current.announcementUrl ?? committee.officialUrl,
      ingestedVia: current.ingestedVia,
    },
    fallbackUsed: false,
    provisional: isProvisionalDay30,
    provisionalReason: isProvisionalDay30
      ? `Tentative Day 30 — pending 29th-night sighting on ${next29thEvening} (could become 1st of next month if crescent is sighted).`
      : null,
    calculatedReference: buildCalcRef({
      year: current.hijriYear,
      month: current.hijriMonth,
      day: dayOfMonth,
    }),
  };
}

/**
 * Computes the per-committee 29th-night polling scheduler window.
 */
export function computePollingWindow(
  committee: CommitteeMetadata,
  latestMonth: LunarMonthRecord | null,
  now = new Date(),
): PollingWindowStatus {
  const localToday = getTodayInTimezone(committee.timezone, now);

  if (!latestMonth) {
    return {
      committeeSlug: committee.slug,
      timezone: committee.timezone,
      currentLocalDate: localToday,
      currentHijriDay: null,
      next29thEvening: null,
      windowState: "overdue_alert",
      recommendedPollIntervalMinutes: 60,
      reason: "No confirmed lunar month start found; requires initial sync or admin verification.",
    };
  }

  const hijriDay = diffDaysIso(latestMonth.gregorianStart, localToday) + 1;
  const next29thEvening = addDaysIso(latestMonth.gregorianStart, 28);

  if (committee.methodology === "calculated") {
    return {
      committeeSlug: committee.slug,
      timezone: committee.timezone,
      currentLocalDate: localToday,
      currentHijriDay: hijriDay,
      next29thEvening,
      windowState: "dormant",
      recommendedPollIntervalMinutes: 1440,
      reason: "Deterministic calculated calendar; no external 29th-night polling required.",
    };
  }

  if (hijriDay <= 27) {
    return {
      committeeSlug: committee.slug,
      timezone: committee.timezone,
      currentLocalDate: localToday,
      currentHijriDay: hijriDay,
      next29thEvening,
      windowState: "dormant",
      recommendedPollIntervalMinutes: 1440,
      reason: `Currently day ${hijriDay} in ${committee.timezone}; waiting until 28th buffer window.`,
    };
  }

  if (hijriDay === 28) {
    return {
      committeeSlug: committee.slug,
      timezone: committee.timezone,
      currentLocalDate: localToday,
      currentHijriDay: hijriDay,
      next29thEvening,
      windowState: "pre_window",
      recommendedPollIntervalMinutes: 360,
      reason: "28th day pre-window buffer active; checking every 6 hours ahead of tomorrow's 29th evening.",
    };
  }

  if (hijriDay === 29) {
    const hourStr = new Intl.DateTimeFormat("en-US", {
      timeZone: committee.timezone,
      hour: "numeric",
      hour12: false,
    }).format(now);
    const localHour = Number.parseInt(hourStr, 10) % 24;
    const isMaghribWindow = Number.isFinite(localHour) && localHour >= 16;

    return {
      committeeSlug: committee.slug,
      timezone: committee.timezone,
      currentLocalDate: localToday,
      currentHijriDay: hijriDay,
      next29thEvening,
      windowState: "active_29th",
      recommendedPollIntervalMinutes: isMaghribWindow ? 15 : 60,
      reason: isMaghribWindow
        ? `Active 29th-night Maghrib sighting window (${localHour}:00 in ${committee.timezone}); polling every 15 minutes.`
        : `29th day daytime (${localHour}:00 in ${committee.timezone}); polling hourly until Maghrib evening window (16:00 local).`,
    };
  }

  if (hijriDay === 30) {
    return {
      committeeSlug: committee.slug,
      timezone: committee.timezone,
      currentLocalDate: localToday,
      currentHijriDay: hijriDay,
      next29thEvening,
      windowState: "grace_30th",
      recommendedPollIntervalMinutes: 30,
      reason: "30th day grace window; polling every 30 minutes for delayed announcement or admin verification.",
    };
  }

  return {
    committeeSlug: committee.slug,
    timezone: committee.timezone,
    currentLocalDate: localToday,
    currentHijriDay: hijriDay,
    next29thEvening,
    windowState: "overdue_alert",
    recommendedPollIntervalMinutes: 30,
    reason: `Day ${hijriDay} reached without confirmed next month; flagged for verified admin override.`,
  };
}
