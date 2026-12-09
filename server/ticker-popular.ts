import type { Express, Request, Response } from "express";

/**
 * "Most viewed" Stock Tax Ticker pages, from real traffic.
 *
 *   GET /api/ticker/popular
 *     200 { slugs: ["nvda", "tsla", ...], views: 412, days: 30, updatedAt: "..." }   most viewed first
 *     503 { error: "unavailable" }     no PostHog key, too little traffic, or PostHog is down
 *
 * The hub (/tax-ticker) puts these first in "Most searched stocks" and keeps
 * its hand-picked list for the rest, so the section is never shorter and the
 * server HTML never changes. Only page paths and counts leave PostHog: no
 * person, no event detail.
 *
 * Env (server only): POSTHOG_PERSONAL_API_KEY (read-only), POSTHOG_PROJECT_ID
 * (default 342396), TICKER_POPULAR_MIN_VIEWS (default 30: below it the ranking
 * is noise and the hub keeps its own list), POSTHOG_QUERY_HOST (tests only).
 * Cached for an hour; when PostHog fails the last good ranking is served.
 */

const DAYS = 30;
const TTL_MS = 60 * 60_000;
const FAIL_TTL_MS = 5 * 60_000;
const SLUG = /^\/tax-ticker\/([a-z0-9-]{1,12})$/;

type Ranking = { slugs: string[]; views: number; updatedAt: string };

export function popularConfigured(): boolean {
  return Boolean(process.env.POSTHOG_PERSONAL_API_KEY);
}

async function queryPostHog(): Promise<Ranking | null> {
  const host = process.env.POSTHOG_QUERY_HOST || "https://us.posthog.com";
  const project = process.env.POSTHOG_PROJECT_ID || "342396";
  const hogql =
    "SELECT properties.$pathname AS path, count() AS views FROM events " +
    `WHERE event = '$pageview' AND timestamp > now() - INTERVAL ${DAYS} DAY AND properties.$pathname LIKE '/tax-ticker/%' ` +
    "GROUP BY path ORDER BY views DESC LIMIT 60";
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 8000);
  try {
    const res = await fetch(`${host}/api/projects/${encodeURIComponent(project)}/query/`, {
      method: "POST",
      signal: ctl.signal,
      headers: { Authorization: `Bearer ${process.env.POSTHOG_PERSONAL_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query: { kind: "HogQLQuery", query: hogql } }),
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { results?: unknown };
    if (!Array.isArray(body.results)) return null;
    const slugs: string[] = [];
    let views = 0;
    for (const row of body.results) {
      if (!Array.isArray(row)) continue;
      const m = typeof row[0] === "string" ? SLUG.exec(row[0]) : null;
      const n = Number(row[1]);
      if (!m || !Number.isFinite(n) || n <= 0) continue;
      slugs.push(m[1]);
      views += n;
    }
    return { slugs, views, updatedAt: new Date().toISOString() };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

let cached: { ranking: Ranking | null; until: number } | null = null;
let lastGood: Ranking | null = null;
let pending: Promise<Ranking | null> | null = null;

/** Exported for tests. */
export async function getPopular(now = Date.now()): Promise<Ranking | null> {
  if (cached && cached.until > now) return cached.ranking;
  pending ??= queryPostHog()
    .then((r) => {
      if (r) lastGood = r;
      const ranking = r ?? lastGood;
      cached = { ranking, until: Date.now() + (r ? TTL_MS : FAIL_TTL_MS) };
      return ranking;
    })
    .finally(() => {
      pending = null;
    });
  return pending;
}

export function clearPopularCache() {
  cached = null;
  lastGood = null;
}

export function registerTickerPopularRoutes(app: Express) {
  app.get("/api/ticker/popular", async (_req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    if (!popularConfigured()) {
      res.status(503).json({ error: "unavailable" });
      return;
    }
    const ranking = await getPopular();
    const min = Number(process.env.TICKER_POPULAR_MIN_VIEWS) > 0 ? Number(process.env.TICKER_POPULAR_MIN_VIEWS) : 30;
    if (!ranking || ranking.views < min || ranking.slugs.length === 0) {
      res.status(503).json({ error: "unavailable" });
      return;
    }
    res.setHeader("Cache-Control", "public, max-age=300");
    res.json({ slugs: ranking.slugs, views: ranking.views, days: DAYS, updatedAt: ranking.updatedAt });
  });
}
