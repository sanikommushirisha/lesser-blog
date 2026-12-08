// What the Stock Tax Ticker covers besides listed US stocks (stocks.ts):
// private companies people sell in tender offers and secondary sales, and
// prediction markets. Each gets its own page at /tax-ticker/<slug>.
//
// Check before adding one: the company must still be private. A company that
// lists (Anthropic as ANT, SpaceX as SPCX) moves to stocks.ts.

export type PrivateCompany = { slug: string; name: string; guide?: { slug: string; title: string } };
export type PredictionMarket = { slug: string; name: string };

export const PRIVATE_COMPANIES: PrivateCompany[] = [
  { slug: "openai", name: "OpenAI" },
  {
    slug: "stripe",
    name: "Stripe",
    guide: { slug: "stripe-tender-offer-employee-taxes-2027", title: "Stripe tender offer taxes: what employees owe" },
  },
  { slug: "databricks", name: "Databricks" },
  { slug: "anduril", name: "Anduril" },
  { slug: "perplexity", name: "Perplexity" },
  { slug: "ramp", name: "Ramp" },
  { slug: "rippling", name: "Rippling" },
];

export const PREDICTION_MARKETS: PredictionMarket[] = [
  { slug: "kalshi", name: "Kalshi" },
  { slug: "polymarket", name: "Polymarket" },
];

/** Blog posts about one listed stock, shown first on that stock's page. */
export const STOCK_GUIDES: Record<string, { slug: string; title: string }> = {
  ANT: { slug: "anthropic-ipo-employee-taxes", title: "Anthropic IPO taxes: RSU withholding and selling" },
  SPCX: { slug: "spacex-lockup-ends-employee-taxes", title: "SpaceX lock-up ends: employee taxes on selling" },
};
