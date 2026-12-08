import type { CommitteeMetadata } from "../types";

export const OSS_COMMITTEES: CommitteeMetadata[] = [
  {
    slug: "chicago-hilal",
    name: "Chicago Hilal Committee",
    region: "north_america",
    countryCode: "US",
    timezone: "America/Chicago",
    methodology: "physical_sighting",
    sightingScope: "continental",
    opticalAidPolicy: "naked_eye_only",
    criteriaSummary:
      "Continental Americas matla (US, Canada, Mexico, Caribbean & Chile); naked-eye physical sighting cross-checked with astronomical visibility data.",
    tier: "oss",
    adapterType: "wp_json",
    officialUrl: "https://chicagohilal.org/",
    description:
      "North American Sunnah moon sighting committee convening on the 29th evening with verified continental testimonies and 10+ years of JSON-accessible declarations.",
  },
  {
    slug: "umm-al-qura",
    name: "Umm al-Qura Calendar (Calculated)",
    region: "middle_east",
    countryCode: "SA",
    timezone: "Asia/Riyadh",
    methodology: "calculated",
    sightingScope: "calculated_local",
    opticalAidPolicy: "calculated",
    criteriaSummary:
      "Makkah meridian astronomical calculation (conjunction before sunset + moonset after sunset in Makkah); labeled reference baseline, never a silent fallback.",
    tier: "oss",
    adapterType: "calculated",
    officialUrl: "https://www.ummulqura.org.sa/en",
    description:
      "Official astronomical civil calendar of Saudi Arabia (used by iOS and macOS). Included explicitly as a labeled calculated baseline for comparison, never as a silent fallback.",
  },
];

export const ALL_COMMITTEES: CommitteeMetadata[] = [...OSS_COMMITTEES];

export function getCommitteeBySlug(slug: string): CommitteeMetadata | undefined {
  return ALL_COMMITTEES.find((c) => c.slug === slug);
}
