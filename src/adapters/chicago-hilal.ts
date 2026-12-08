import {
  fillConsecutiveMonthLengths,
  formatIsoDate,
  getHijriMonthName,
  parseGregorianMonthNumber,
  parseHijriMonthNumber,
} from "../hijri-math";
import type { CommitteeAdapter, LunarMonthRecord, SightingStatus } from "../types";
import { OSS_COMMITTEES } from "./registry";

export interface WpPostInput {
  date: string;
  link: string;
  title: { rendered: string };
  content: { rendered: string };
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&#8217;|&#8216;|&rsquo;|&lsquo;/g, "'")
    .replace(/&#8211;|&#8212;|&ndash;|&mdash;/g, "-")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Parses WordPress REST API posts from chicagohilal.org into verified LunarMonthRecords.
 */
export function parseChicagoHilalPosts(posts: WpPostInput[]): LunarMonthRecord[] {
  const map = new Map<string, LunarMonthRecord>();

  for (const post of posts) {
    const title = stripHtml(post.title?.rendered ?? "");
    const body = stripHtml(post.content?.rendered ?? "");
    const combined = `${title} ${body}`;

    // Skip non-declaration posts
    const yearMatch = title.match(/\b(14\d{2})\b/) ?? body.match(/\b(14\d{2})\b/);
    if (!yearMatch) continue;
    const hijriYear = Number(yearMatch[1]);

    const hijriMonth = parseHijriMonthNumber(title) ?? parseHijriMonthNumber(body.slice(0, 120));
    if (!hijriMonth) continue;

    // Match start date phrases like:
    // "Jumada al-Thani 1, 1448 will be Wednesday, November 11th"
    // "will be on Monday, October 12th, 2026"
    // "will begin on Friday, March 1st"
    const postYear = Number((post.date || "2026").slice(0, 4));
    const dateRegex =
      /(?:will be|begins?|starts?|commences?)\s+(?:on\s+)?(?:(?:Mon|Tues?|Wednes?|Thurs?|Fri|Satur|Sun)[a-z]*,?\s+)?(?:([A-Za-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s*(\d{4}))?|(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)(?:,?\s*(\d{4}))?)/i;

    const dm = body.match(dateRegex);
    if (!dm) continue;

    let gMonth: number | null = null;
    let gDay = 0;
    let gYear = postYear;

    if (dm[1] && dm[2]) {
      gMonth = parseGregorianMonthNumber(dm[1]);
      gDay = Number(dm[2]);
      if (dm[3]) gYear = Number(dm[3]);
    } else if (dm[4] && dm[5]) {
      gDay = Number(dm[4]);
      gMonth = parseGregorianMonthNumber(dm[5]);
      if (dm[6]) gYear = Number(dm[6]);
    }

    if (!gMonth || gDay < 1 || gDay > 31) continue;

    // Handle December announcement for January 1st of next Gregorian year
    const postMonth = Number((post.date || "2026-01").slice(5, 7));
    if (!dm[3] && !dm[6] && postMonth === 12 && gMonth === 1) {
      gYear = postYear + 1;
    }

    const gregorianStart = formatIsoDate(gYear, gMonth, gDay);

    const notSighted =
      /\bwas\s+not\s+sighted\b|\bnot\s+sighted\b|\bcomplete\s+(?:its\s+)?30\b/i.test(body);
    const sighted = !notSighted && /\bwas\s+sighted\b|\bmoon\s+sighted\b|\bsighting\s+confirmed\b/i.test(body);

    const sightingStatus: SightingStatus = notSighted
      ? "not_sighted_30_days"
      : sighted
        ? "sighted"
        : "sighted";

    const locMatch = body.match(/sighted\s+(?:by\s+[^.]*?\s+)?in\s+([A-Z][A-Za-z,\s]+?)(?:\.|,|\s+and\s+|$)/);
    const sightingLocation = locMatch ? locMatch[1].trim().slice(0, 80) : null;

    const key = `${hijriYear}-${hijriMonth}`;
    if (!map.has(key)) {
      map.set(key, {
        committeeSlug: "chicago-hilal",
        hijriYear,
        hijriMonth,
        monthName: getHijriMonthName(hijriMonth),
        gregorianStart,
        lengthDays: null,
        sightingStatus,
        sightingLocation,
        announcementUrl: post.link || "https://chicagohilal.org/",
        rawExcerpt: body.slice(0, 280),
        ingestedVia: "adapter",
        announcedAt: post.date ? new Date(post.date).toISOString() : null,
      });
    }
  }

  return fillConsecutiveMonthLengths([...map.values()]);
}

export const chicagoHilalAdapter: CommitteeAdapter = {
  metadata: OSS_COMMITTEES[0],
  async fetchRecentMonths(limit = 40): Promise<LunarMonthRecord[]> {
    const url = `https://chicagohilal.org/wp-json/wp/v2/posts?per_page=${Math.min(limit, 100)}&_fields=date,link,title,content`;
    const res = await fetch(url, {
      headers: { "User-Agent": "TrueHijriAPI/1.0 (+https://build.launchgood.com)" },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      throw new Error(`Chicago Hilal WP API returned HTTP ${res.status}`);
    }
    const posts = (await res.json()) as WpPostInput[];
    return parseChicagoHilalPosts(posts);
  },
};
