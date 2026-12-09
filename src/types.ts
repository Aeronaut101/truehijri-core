export type CommitteeMethodology =
  | "physical_sighting"
  | "rukyat_criteria"
  | "calculated";

export type SightingScope =
  | "local"
  | "national"
  | "continental"
  | "regional_mou"
  | "regional_shared"
  | "regional_criteria"
  | "global"
  | "calculated_local"
  | "calculated_global";

export type OpticalAidPolicy =
  | "naked_eye_only"
  | "optical_aid_allowed"
  | "astronomical_threshold"
  | "calculated";

export type CommitteeTier = "oss" | "paid";

export type SightingStatus =
  | "sighted"
  | "not_sighted_30_days"
  | "pending_announcement"
  | "calculated";

export type IngestionSource =
  | "adapter"
  | "admin_override"
  | "historical_backfill"
  | "calculated";

export type AdapterType =
  | "wp_json"
  | "html_archive"
  | "calendar_page"
  | "pdf_index"
  | "calculated";

export interface CommitteeMetadata {
  slug: string;
  name: string;
  region:
    | "north_america"
    | "uk_europe"
    | "africa"
    | "middle_east"
    | "south_southeast_asia"
    | "asia_pacific";
  countryCode: string;
  timezone: string;
  methodology: CommitteeMethodology;
  sightingScope: SightingScope;
  opticalAidPolicy: OpticalAidPolicy;
  criteriaSummary: string;
  tier: CommitteeTier;
  adapterType: AdapterType;
  officialUrl: string;
  description: string;
}

export interface LunarMonthRecord {
  committeeSlug: string;
  hijriYear: number;
  hijriMonth: number; // 1..12
  monthName: string;
  gregorianStart: string; // YYYY-MM-DD
  lengthDays: 29 | 30 | null; // null if current month has not yet ended
  sightingStatus: SightingStatus;
  sightingLocation?: string | null;
  announcementUrl?: string | null;
  rawExcerpt?: string | null;
  ingestedVia: IngestionSource;
  announcedAt?: string | null;
}

export interface CalculatedReference {
  source: "umm-al-qura";
  hijriYear: number;
  hijriMonth: number;
  monthName: string;
  day: number;
  formatted: string;
  dayDifference: number; // committee day minus calculated day
}

export interface CurrentLunarResponse {
  source: string;
  committeeName: string;
  methodology: CommitteeMethodology;
  sightingScope: SightingScope;
  opticalAidPolicy: OpticalAidPolicy;
  criteriaSummary: string;
  timezone: string;
  gregorianDate: string;
  afterMaghrib: boolean;
  hijriDate: {
    year: number;
    month: number;
    monthName: string;
    day: number;
    formatted: string;
  } | null;
  monthStatus: {
    gregorianStart: string | null;
    previousMonthDays: 29 | 30 | null;
    currentMonthLength: 29 | 30 | null;
    sightingStatus: SightingStatus;
    next29thEvening: string | null;
    announcementUrl: string | null;
    ingestedVia: IngestionSource | null;
  };
  fallbackUsed: false;
  provisional?: boolean;
  provisionalReason?: string | null;
  calculatedReference?: CalculatedReference;
}

export interface PollingWindowStatus {
  committeeSlug: string;
  timezone: string;
  currentLocalDate: string;
  currentHijriDay: number | null;
  next29thEvening: string | null;
  windowState:
    | "dormant"
    | "pre_window"
    | "active_29th"
    | "grace_30th"
    | "overdue_alert";
  recommendedPollIntervalMinutes: number;
  reason: string;
}

export interface CommitteeAdapter {
  metadata: CommitteeMetadata;
  fetchRecentMonths(limit?: number): Promise<LunarMonthRecord[]>;
}

export const HIJRI_MONTH_NAMES: readonly string[] = [
  "Muharram",
  "Safar",
  "Rabi al-Awwal",
  "Rabi al-Thani",
  "Jumada al-Awwal",
  "Jumada al-Thani",
  "Rajab",
  "Shaban",
  "Ramadan",
  "Shawwal",
  "Dhul Qadah",
  "Dhul Hijjah",
] as const;
