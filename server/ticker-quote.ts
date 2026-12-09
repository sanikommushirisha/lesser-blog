import type { Express, Request, Response } from "express";

/**
 * Share price for the Stock Tax Ticker ("Price per share today"), with its age.
 *
 *   GET /api/ticker/quote?symbol=TSLA
 *     200 { price: 364.7, asOf: "2026-12-09T15:30:00.000Z", ageMinutes: 15 }
 *     404 { error: "unknown_symbol" }      the vendor has no such stock
 *     429 { error: "rate_limited" }
 *     503 { error: "unavailable" }          no vendor key, daily budget used, or the vendor is down
 *
 * ageMinutes is how old the vendor's last-quote time is right now, so the page's
 * badge ("Delayed 15 min", or the last close when the market is shut) is true
 * for any plan, free or paid. The page treats anything but a 200 as "type the
 * price yourself", so a missing key or a used-up free limit never breaks it.
 *
 * Vendor (first one with a key wins), all server side so the key never reaches the browser:
 *   TWELVEDATA_API_KEY   https://twelvedata.com  /quote  (free Basic: 800 credits a day, resets 00:00 UTC; 8 a minute)
 *   FINNHUB_API_KEY      https://finnhub.io  /quote      (free: 60 a minute)
 * Check the vendor's terms allow showing its prices on a public page before relying on a free plan.
 * TICKER_QUOTE_BASE overrides the vendor URL, TICKER_QUOTE_PER_MIN and TICKER_QUOTE_PER_DAY the call budget (tests, paid plans).
 *
 * To stay inside a free plan: answers are cached 5 minutes per symbol; vendor
 * calls are capped per minute and per UTC day (a little under the plan's limit);
 * when the budget or the vendor fails, the last good price is served with its
 * true age (up to 24 hours) instead of nothing; and requests are limited per address.
 */

const SYMBOL = /^[A-Z]{1,5}(\.[A-Z])?$/;
const HIT_TTL_MS = 5 * 60_000;
const MISS_TTL_MS = 60 * 60_000; // an unknown symbol stays unknown
const FAIL_TTL_MS = 30_000; // vendor error: try again soon, but not on every request
const MAX_CACHE = 3000;
const UPSTREAM_TIMEOUT_MS = 4000;
const LIMIT_PER_MINUTE = 40;

type Quote = { price: number; asOfMs: number };
type Outcome = { quote: Quote } | { error: "unknown_symbol" | "unavailable" };

export function quoteConfigured(): boolean {
  return Boolean(process.env.FINNHUB_API_KEY || process.env.TWELVEDATA_API_KEY);
}

async function getJson(url: string): Promise<{ status: number; body: any }> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: ctl.signal, headers: { accept: "application/json" } });
    const body = await res.json().catch(() => null);
    return { status: res.status, body };
  } finally {
    clearTimeout(timer);
  }
}

async function fromFinnhub(symbol: string, key: string): Promise<Outcome> {
  const base = process.env.TICKER_QUOTE_BASE || "https://finnhub.io/api/v1";
  const { status, body } = await getJson(`${base}/quote?symbol=${encodeURIComponent(symbol)}&token=${encodeURIComponent(key)}`);
  if (status !== 200 || !body) return { error: "unavailable" };
  // Finnhub answers c: 0 (and no timestamp) for a symbol it does not know.
  if (typeof body.c !== "number" || body.c <= 0) return { error: "unknown_symbol" };
  const asOfMs = typeof body.t === "number" && body.t > 0 ? body.t * 1000 : Date.now();
  return { quote: { price: body.c, asOfMs } };
}

async function fromTwelveData(symbol: string, key: string): Promise<Outcome> {
  const base = process.env.TICKER_QUOTE_BASE || "https://api.twelvedata.com";
  const { status, body } = await getJson(`${base}/quote?symbol=${encodeURIComponent(symbol)}&apikey=${encodeURIComponent(key)}`);
  // Twelve Data reports errors in the body: code 400/404 for a bad symbol, 429 for the plan limit.
  if (body && (body.code === 400 || body.code === 404)) return { error: "unknown_symbol" };
  if (status !== 200 || !body || body.status === "error") return { error: "unavailable" };
  const price = Number(body.close);
  if (!Number.isFinite(price) || price <= 0) return { error: "unavailable" };
  // last_quote_at is when the price was last quoted. Not "timestamp": that is the start of the day's bar
  // (9:30 AM New York), which would make every price look hours old. Without it we cannot say how old
  // the price is, so show none rather than a price with a wrong badge.
  const ts = Number(body.last_quote_at);
  if (!Number.isFinite(ts) || ts <= 0) return { error: "unavailable" };
  return { quote: { price, asOfMs: ts * 1000 } };
}

async function fetchFromVendor(symbol: string): Promise<Outcome> {
  try {
    if (process.env.TWELVEDATA_API_KEY) return await fromTwelveData(symbol, process.env.TWELVEDATA_API_KEY);
    if (process.env.FINNHUB_API_KEY) return await fromFinnhub(symbol, process.env.FINNHUB_API_KEY);
  } catch {
    // Timeout or network error.
  }
  return { error: "unavailable" };
}

/* ---- call budget: stay inside the vendor's free plan ---- */

function budget() {
  const twelve = Boolean(process.env.TWELVEDATA_API_KEY);
  const num = (v: string | undefined, d: number) => (v && Number(v) > 0 ? Number(v) : d);
  return {
    // Twelve Data Basic: 8 a minute, 800 a day. Finnhub: 60 a minute, no daily cap.
    perMinute: num(process.env.TICKER_QUOTE_PER_MIN, twelve ? 7 : 50),
    perDay: num(process.env.TICKER_QUOTE_PER_DAY, twelve ? 750 : Infinity),
  };
}

let minuteStart = 0;
let minuteCount = 0;
let dayKey = "";
let dayCount = 0;

/** True if a vendor call is within budget (and counts it). The day resets at 00:00 UTC, like the vendor's. */
function takeBudget(now: number): boolean {
  const b = budget();
  const day = new Date(now).toISOString().slice(0, 10);
  if (day !== dayKey) {
    dayKey = day;
    dayCount = 0;
  }
  if (now - minuteStart >= 60_000) {
    minuteStart = now;
    minuteCount = 0;
  }
  if (dayCount >= b.perDay || minuteCount >= b.perMinute) return false;
  dayCount++;
  minuteCount++;
  return true;
}

export function resetQuoteBudget() {
  minuteStart = 0;
  minuteCount = 0;
  dayKey = "";
  dayCount = 0;
}

const cache = new Map<string, { outcome: Outcome; until: number }>();
/** The last good price per symbol, served (with its true age) when the vendor cannot answer. */
const lastGood = new Map<string, Quote>();
const STALE_MAX_MS = 24 * 3600_000;
const inFlight = new Map<string, Promise<Outcome>>();

/** Cached vendor lookup; one vendor call per symbol at a time. Exported for tests. */
export async function lookupQuote(symbol: string, now = Date.now()): Promise<Outcome> {
  const hit = cache.get(symbol);
  if (hit && hit.until > now) return hit.outcome;

  let pending = inFlight.get(symbol);
  if (!pending) {
    const fresh = takeBudget(now) ? fetchFromVendor(symbol) : Promise.resolve<Outcome>({ error: "unavailable" });
    pending = fresh
      .then((outcome) => {
        if ("quote" in outcome) lastGood.set(symbol, outcome.quote);
        else if (outcome.error === "unavailable") {
          // Budget used or vendor down: an older real price, with its real age, beats nothing.
          const old = lastGood.get(symbol);
          if (old && now - old.asOfMs < STALE_MAX_MS) outcome = { quote: old };
        }
        const ttl = "quote" in outcome ? HIT_TTL_MS : outcome.error === "unknown_symbol" ? MISS_TTL_MS : FAIL_TTL_MS;
        if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value as string);
        cache.set(symbol, { outcome, until: Date.now() + ttl });
        return outcome;
      })
      .finally(() => inFlight.delete(symbol));
    inFlight.set(symbol, pending);
  }
  return pending;
}

export function clearQuoteCache() {
  cache.clear();
  lastGood.clear();
}

/* ---- per-address limit ---- */

const hits = new Map<string, { count: number; resetAt: number }>();
function limited(ip: string, now = Date.now()): boolean {
  const h = hits.get(ip);
  if (!h || h.resetAt <= now) {
    if (hits.size > 10_000) hits.clear();
    hits.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  h.count += 1;
  return h.count > LIMIT_PER_MINUTE;
}

export function registerTickerQuoteRoutes(app: Express) {
  app.get("/api/ticker/quote", async (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    if (limited(req.ip ?? "unknown")) {
      res.status(429).json({ error: "rate_limited" });
      return;
    }
    // BRK-B and brk.b both mean BRK.B.
    const symbol = String(req.query.symbol ?? "").trim().toUpperCase().replace(/-/g, ".");
    if (!SYMBOL.test(symbol)) {
      res.status(404).json({ error: "unknown_symbol" });
      return;
    }
    if (!quoteConfigured()) {
      res.status(503).json({ error: "unavailable" });
      return;
    }
    const outcome = await lookupQuote(symbol);
    if ("quote" in outcome) {
      // Browsers and the CDN may reuse an answer for a minute.
      res.setHeader("Cache-Control", "public, max-age=60");
      const now = Date.now();
      res.json({
        price: outcome.quote.price,
        asOf: new Date(outcome.quote.asOfMs).toISOString(),
        ageMinutes: Math.max(0, Math.round((now - outcome.quote.asOfMs) / 60_000)),
      });
      return;
    }
    res.status(outcome.error === "unknown_symbol" ? 404 : 503).json({ error: outcome.error });
  });
}
