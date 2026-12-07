import { Router, type Request, type Response } from "express";
import { chicagoHilalAdapter } from "./adapters/chicago-hilal";
import { ummAlQuraAdapter } from "./adapters/umm-al-qura";
import { OSS_COMMITTEES } from "./adapters/registry";
import { getTodayInTimezone, resolveDateFromMonths } from "./hijri-math";
import type { CommitteeAdapter, CurrentLunarResponse, LunarMonthRecord } from "./types";

interface CacheEntry {
  fetchedAt: number;
  months: LunarMonthRecord[];
}

const OSS_ADAPTERS: Record<string, CommitteeAdapter> = {
  "chicago-hilal": chicagoHilalAdapter,
  "umm-al-qura": ummAlQuraAdapter,
};

/**
 * Self-contained, zero-database Open-Source Core Engine.
 * Supports the 2 flagship OSS sources (chicago-hilal + umm-al-qura) with in-memory TTL caching.
 */
export class OssHilalEngine {
  private cache = new Map<string, CacheEntry>();
  private ttlMs: number;
  private overrides = new Map<string, LunarMonthRecord[]>();

  constructor(options: { ttlMs?: number; preloadMonths?: Record<string, LunarMonthRecord[]> } = {}) {
    this.ttlMs = options.ttlMs ?? 15 * 60 * 1000;
    if (options.preloadMonths) {
      for (const [slug, months] of Object.entries(options.preloadMonths)) {
        this.overrides.set(slug, months);
      }
    }
  }

  listSources() {
    return OSS_COMMITTEES;
  }

  async getMonths(slug: string): Promise<LunarMonthRecord[]> {
    const adapter = OSS_ADAPTERS[slug];
    if (!adapter) {
      throw new Error(
        `Source "${slug}" is not available in the open-source core. Supported OSS sources: ${Object.keys(OSS_ADAPTERS).join(", ")}.`,
      );
    }

    const preloaded = this.overrides.get(slug);
    if (preloaded) return preloaded;

    const cached = this.cache.get(slug);
    if (cached && Date.now() - cached.fetchedAt < this.ttlMs) {
      return cached.months;
    }

    const months = await adapter.fetchRecentMonths(12);
    this.cache.set(slug, { fetchedAt: Date.now(), months });
    return months;
  }

  async getCurrentLunarMonth(
    slug: string,
    options: {
      date?: string;
      afterMaghrib?: boolean;
      includeCalculatedReference?: boolean;
    } = {},
  ): Promise<CurrentLunarResponse> {
    const adapter = OSS_ADAPTERS[slug];
    if (!adapter) {
      throw new Error(
        `Source "${slug}" is not available in the open-source core. Supported OSS sources: ${Object.keys(OSS_ADAPTERS).join(", ")}.`,
      );
    }

    const months = await this.getMonths(slug);
    const targetIso = options.date ?? getTodayInTimezone(adapter.metadata.timezone);
    return resolveDateFromMonths(adapter.metadata, months, targetIso, {
      afterMaghrib: options.afterMaghrib,
      includeCalculatedReference: options.includeCalculatedReference,
    });
  }
}

/**
 * Creates a self-hostable Express 5 router for the Open-Source Core API (/oss/v1).
 */
export function createOssRouter(engine = new OssHilalEngine()): Router {
  const router = Router();

  router.get("/health", (_req: Request, res: Response) => {
    res.json({
      status: "ok",
      tier: "oss",
      license: "MIT",
      sourcesCount: engine.listSources().length,
    });
  });

  router.get("/sources", (_req: Request, res: Response) => {
    res.json({
      tier: "oss",
      sources: engine.listSources(),
    });
  });

  router.get("/current", async (req: Request, res: Response) => {
    const source = String(req.query.source ?? "").trim();
    if (!source) {
      res.status(400).json({
        error: "Missing required query parameter: source",
        supportedSources: engine.listSources().map((s) => s.slug),
      });
      return;
    }

    const date = req.query.date ? String(req.query.date).trim() : undefined;
    if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ error: "Invalid date format; expected YYYY-MM-DD" });
      return;
    }

    const afterMaghrib = String(req.query.afterMaghrib ?? "false") === "true";
    const includeCalculatedReference =
      String(req.query.includeCalculatedReference ?? "false") === "true";

    try {
      const result = await engine.getCurrentLunarMonth(source, {
        date,
        afterMaghrib,
        includeCalculatedReference,
      });
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to resolve lunar month";
      res.status(400).json({
        error: message,
        supportedSources: engine.listSources().map((s) => s.slug),
      });
    }
  });

  return router;
}
