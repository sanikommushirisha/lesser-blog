// Checks the Stock Tax Ticker price endpoint (server/ticker-quote.ts) against a
// fake vendor, with no network and no real key. Run: npx tsx script/check-ticker-quote.ts
import express from "express";
import type { AddressInfo } from "node:net";
import { clearPopularCache, getPopular, registerTickerPopularRoutes } from "../server/ticker-popular";
import { clearQuoteCache, lookupQuote, registerTickerQuoteRoutes, resetQuoteBudget } from "../server/ticker-quote";

let fails = 0;
function ok(name: string, cond: boolean, detail = "") {
  if (!cond) {
    fails++;
    console.log(`FAIL ${name} ${detail}`);
  }
}

let vendorCalls = 0;
let vendorMode: "ok" | "down" = "ok";
const vendor = express();
vendor.get("/finnhub/quote", (req, res) => {
  vendorCalls++;
  if (vendorMode === "down") return void res.status(500).end();
  const s = String(req.query.symbol);
  if (s === "TSLA") return void res.json({ c: 364.7, t: 1796800000 });
  res.json({ c: 0, d: null, t: 0 }); // what Finnhub sends for an unknown symbol
});
vendor.get("/twelve/quote", (req, res) => {
  vendorCalls++;
  if (vendorMode === "down") return void res.status(500).end();
  const nowSec = Math.floor(Date.now() / 1000);
  if (req.query.symbol === "TSLA") return void res.json({ symbol: "TSLA", close: "364.70000", timestamp: nowSec - 6 * 3600 /* the day's bar start, must be ignored */, last_quote_at: nowSec - 15 * 60, is_market_open: true });
  if (req.query.symbol === "AAPL") return void res.json({ symbol: "AAPL", close: "250.10", timestamp: nowSec - 26 * 3600, last_quote_at: nowSec - 20 * 3600 });
  if (req.query.symbol === "NOTS") return void res.json({ symbol: "NOTS", close: "10", timestamp: nowSec }); // no last_quote_at
  res.json({ code: 404, message: "symbol not found", status: "error" });
});

let phMode: "ok" | "down" = "ok";
let phCalls = 0;
vendor.use(express.json());
vendor.post("/api/projects/:id/query/", (req, res) => {
  phCalls++;
  if (phMode === "down") return void res.status(500).end();
  if (req.headers.authorization !== "Bearer phkey") return void res.status(401).end();
  res.json({
    results: [
      ["/tax-ticker", 50], // the hub itself: not a stock page
      ["/tax-ticker/tsla", 40],
      ["/tax-ticker/nvda", 25],
      ["/tax-ticker/stripe", 10],
      ["/tax-ticker/<script>", 9], // junk path: ignored
      ["/tax-ticker/aapl", 5],
    ],
  });
});

const app = express();
registerTickerQuoteRoutes(app);
registerTickerPopularRoutes(app);

const vs = vendor.listen(0);
const as = app.listen(0);
const vPort = (vs.address() as AddressInfo).port;
const aPort = (as.address() as AddressInfo).port;
const get = async (symbol: string) => {
  const r = await fetch(`http://127.0.0.1:${aPort}/api/ticker/quote?symbol=${symbol}`);
  return { status: r.status, body: (await r.json()) as any };
};

async function main() {
  // No key: unavailable, and the vendor is never called.
  delete process.env.FINNHUB_API_KEY;
  delete process.env.TWELVEDATA_API_KEY;
  let r = await get("TSLA");
  ok("no key -> 503", r.status === 503 && r.body.error === "unavailable", JSON.stringify(r));
  ok("no key -> no vendor call", vendorCalls === 0);

  // Finnhub.
  process.env.FINNHUB_API_KEY = "test";
  process.env.TICKER_QUOTE_BASE = `http://127.0.0.1:${vPort}/finnhub`;
  r = await get("tsla");
  ok("finnhub price", r.status === 200 && r.body.price === 364.7 && typeof r.body.ageMinutes === "number", JSON.stringify(r));
  ok("finnhub asOf from vendor timestamp", r.body.asOf === new Date(1796800000 * 1000).toISOString());
  await get("TSLA");
  ok("second request is cached", vendorCalls === 1, `calls ${vendorCalls}`);
  r = await get("ZZZZ");
  ok("unknown symbol -> 404 unknown_symbol", r.status === 404 && r.body.error === "unknown_symbol", JSON.stringify(r));
  r = await get("not-a-symbol!!");
  ok("bad symbol -> 404 without a vendor call", r.status === 404 && vendorCalls === 2, `calls ${vendorCalls}`);
  r = await get("");
  ok("empty symbol -> 404", r.status === 404);

  // Vendor outage -> 503, then back.
  clearQuoteCache();
  vendorMode = "down";
  r = await get("TSLA");
  ok("vendor down -> 503", r.status === 503 && r.body.error === "unavailable", JSON.stringify(r));

  // Twelve Data: the age comes from the vendor's own timestamp.
  clearQuoteCache();
  resetQuoteBudget();
  vendorMode = "ok";
  delete process.env.FINNHUB_API_KEY;
  process.env.TWELVEDATA_API_KEY = "test";
  process.env.TICKER_QUOTE_BASE = `http://127.0.0.1:${vPort}/twelve`;
  r = await get("TSLA");
  ok("twelvedata price", r.status === 200 && r.body.price === 364.7, JSON.stringify(r));
  ok("twelvedata age is 15 min (from last_quote_at, not the bar start)", r.body.ageMinutes === 15, JSON.stringify(r.body));
  r = await get("AAPL");
  ok("old price keeps its true age (20 h)", r.status === 200 && r.body.ageMinutes === 1200, JSON.stringify(r.body));
  r = await get("NOTS");
  ok("no timestamp -> unavailable, not a price with a made-up age", r.status === 503, JSON.stringify(r));
  r = await get("ZZZZ");
  ok("twelvedata unknown -> 404", r.status === 404 && r.body.error === "unknown_symbol", JSON.stringify(r));

  // Per-minute budget: stay under the free plan (7 a minute here, set to 3).
  clearQuoteCache();
  resetQuoteBudget();
  process.env.TICKER_QUOTE_PER_MIN = "3";
  const before = vendorCalls;
  const seen: number[] = [];
  for (const sym of ["TSLA", "AAPL", "MSFT", "AMZN", "META"]) seen.push((await get(sym)).status);
  ok("minute budget stops vendor calls at 3", vendorCalls - before === 3, `calls ${vendorCalls - before}`);
  ok("over budget -> 503", seen.slice(3).every((c) => c === 503), JSON.stringify(seen));
  delete process.env.TICKER_QUOTE_PER_MIN;

  // Daily budget, and an old real price served when the budget is used up.
  clearQuoteCache();
  resetQuoteBudget();
  process.env.TICKER_QUOTE_PER_DAY = "1";
  const t0 = Date.now();
  let o = await lookupQuote("TSLA", t0);
  ok("first call within the daily budget", "quote" in o);
  o = await lookupQuote("TSLA", t0 + 6 * 60_000); // cache expired, budget used
  ok("budget used: last real price served with its old timestamp", "quote" in o && Math.abs(o.quote.asOfMs - (t0 - 15 * 60_000)) < 5000, JSON.stringify(o));
  o = await lookupQuote("MSFT", t0 + 6 * 60_000);
  ok("budget used and no earlier price: unavailable", "error" in o && o.error === "unavailable", JSON.stringify(o));
  delete process.env.TICKER_QUOTE_PER_DAY;
  resetQuoteBudget();

  // Class shares: BRK-B and BRK.B are the same.
  r = await get("BRK-B");
  ok("class share symbol accepted", r.status === 404 /* fake vendor does not know it */ && r.body.error === "unknown_symbol");

  // Limit per address: 40 a minute.
  let limited = 0;
  for (let i = 0; i < 45; i++) if ((await get("TSLA")).status === 429) limited++;
  ok("rate limit kicks in", limited > 0, `limited ${limited}`);

  // Most viewed pages.
  const getPop = async () => {
    const r = await fetch(`http://127.0.0.1:${aPort}/api/ticker/popular`);
    return { status: r.status, body: (await r.json()) as any };
  };
  delete process.env.POSTHOG_PERSONAL_API_KEY;
  clearPopularCache();
  let pr = await getPop();
  ok("popular: no key -> 503", pr.status === 503, JSON.stringify(pr));
  process.env.POSTHOG_PERSONAL_API_KEY = "phkey";
  process.env.POSTHOG_QUERY_HOST = `http://127.0.0.1:${vPort}`;
  process.env.TICKER_POPULAR_MIN_VIEWS = "30";
  clearPopularCache();
  pr = await getPop();
  ok("popular: ranked stock pages, hub and junk left out", pr.status === 200 && JSON.stringify(pr.body.slugs) === '["tsla","nvda","stripe","aapl"]', JSON.stringify(pr));
  ok("popular: views counted for stock pages only", pr.body.views === 80, JSON.stringify(pr.body));
  const callsBefore = phCalls;
  await getPop();
  ok("popular: cached for an hour", phCalls === callsBefore);
  process.env.TICKER_POPULAR_MIN_VIEWS = "500";
  pr = await getPop();
  ok("popular: too little traffic -> 503 (hub keeps its own list)", pr.status === 503, JSON.stringify(pr));
  process.env.TICKER_POPULAR_MIN_VIEWS = "30";
  clearPopularCache();
  await getPop();
  phMode = "down";
  const later = Date.now() + 2 * 3600_000;
  const stale = await getPopular(later);
  ok("popular: PostHog down -> last good ranking", !!stale && stale.slugs[0] === "tsla");
  clearPopularCache();
  pr = await getPop();
  ok("popular: PostHog down and nothing cached -> 503", pr.status === 503, JSON.stringify(pr));

  vs.close();
  as.close();
  console.log(fails ? `${fails} FAILED` : "all ticker quote checks passed");
  process.exit(fails ? 1 : 0);
}
main();
