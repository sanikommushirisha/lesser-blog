// Stock Tax Ticker pages: one per listed stock (stocks.ts), private company and
// prediction market (assets.ts), with titles and descriptions fitted to the
// site's SEO rules (titles 50-60 characters ending "| Lesser Tax",
// descriptions 140-160). shared/page-meta.ts turns them into PAGE_META entries,
// so they are prerendered and listed in the sitemap.
//
// Any other US ticker (/tax-ticker/<symbol>) still opens, rendered in the
// browser and kept out of search (noindex), so every US stock has a page.
// Plain data only: bundled into the client.

import { STOCKS } from "./stocks";
import { PREDICTION_MARKETS, PRIVATE_COMPANIES } from "./assets";

export const TICKER_HUB = "/tax-ticker";
export const TICKER_NAME = "Stock Tax Ticker";

/** BRK.B -> brk-b (a "." would make the URL look like a file and 404). */
export const slugFor = (symbol: string) => symbol.toLowerCase().replace(/\./g, "-");
export const symbolFor = (slug: string) => slug.toUpperCase().replace(/-/g, ".");

/** A ticker not in the list: 1-5 letters, optional class letter (brk-b). */
export const ANY_SYMBOL_SLUG = /^[a-z]{1,5}(-[a-z])?$/;

export type TickerAsset =
  | { kind: "stock"; slug: string; symbol: string; name: string | null; sector: string | null }
  | { kind: "private"; slug: string; name: string }
  | { kind: "prediction"; slug: string; name: string };

const BY_SLUG = new Map<string, TickerAsset>();
for (const [symbol, name, sector] of STOCKS) BY_SLUG.set(slugFor(symbol), { kind: "stock", slug: slugFor(symbol), symbol, name, sector });
for (const c of PRIVATE_COMPANIES) BY_SLUG.set(c.slug, { kind: "private", slug: c.slug, name: c.name });
for (const m of PREDICTION_MARKETS) BY_SLUG.set(m.slug, { kind: "prediction", slug: m.slug, name: m.name });

/** The asset for a URL slug: a listed one, any other ticker, or null. */
export function findAsset(slug: string): TickerAsset | null {
  const s = slug.toLowerCase();
  const known = BY_SLUG.get(s);
  if (known) return known;
  if (ANY_SYMBOL_SLUG.test(s)) return { kind: "stock", slug: s, symbol: symbolFor(s), name: null, sector: null };
  return null;
}

export const LISTED_ASSETS = Array.from(BY_SLUG.values());

const BRAND_END = " | Lesser Tax";

/** The first candidate whose length is within [min, max]. */
function fit(candidates: string[], min: number, max: number): string {
  return candidates.find((c) => c.length >= min && c.length <= max) ?? candidates[candidates.length - 1];
}

/** "Apple (AAPL)" or "AAPL" when the name is unknown. */
export function assetLabel(a: TickerAsset): string {
  if (a.kind !== "stock") return a.name;
  return a.name ? `${a.name} (${a.symbol})` : a.symbol;
}

export function tickerH1(a: TickerAsset): string {
  if (a.kind === "private") return `${a.name} Shares Before the IPO: Tax If You Sell in a Tender Offer`;
  if (a.kind === "prediction") return `${a.name} Taxes: How Prediction Market Winnings Are Taxed`;
  return `${assetLabel(a)} Stock Tax: What You Owe If You Sell Today`;
}

export function tickerTitle(a: TickerAsset): string {
  if (a.kind === "private") {
    return fit(
      [
        `${a.name} Tender Offer Tax: What You Owe on a Sale${BRAND_END}`,
        `${a.name} Tender Offer Tax If You Sell Shares${BRAND_END}`,
        `${a.name} Tender Offer Tax Calculator${BRAND_END}`,
      ],
      50,
      60,
    );
  }
  if (a.kind === "prediction") {
    return fit(
      [
        `${a.name} Taxes: What You Owe on Prediction Winnings${BRAND_END}`,
        `${a.name} Taxes on Prediction Market Winnings${BRAND_END}`,
        `${a.name} Taxes on Winnings: Free Calculator${BRAND_END}`,
      ],
      50,
      60,
    );
  }
  const label = assetLabel(a);
  return fit(
    [
      `${label} Stock Tax: What You Owe If You Sell Today${BRAND_END}`,
      `${label} Stock Tax: What You Owe If You Sell${BRAND_END}`,
      `${label} Stock Tax If You Sell Today${BRAND_END}`,
      `${label} Stock Tax Calculator${BRAND_END}`,
      `${label} Tax If You Sell${BRAND_END}`,
      `${a.symbol} Stock Tax: What You Owe If You Sell Today${BRAND_END}`,
    ],
    50,
    60,
  );
}

export function tickerDescription(a: TickerAsset): string {
  if (a.kind === "private") {
    return fit(
      [
        `Selling ${a.name} shares in a tender offer or secondary sale? See the federal tax today vs after one year, plus how RSUs and options change it. Free tool.`,
        `Selling ${a.name} shares in a tender offer or secondary sale? See the federal tax today vs after one year, and what changes for RSUs and options.`,
      ],
      140,
      160,
    );
  }
  if (a.kind === "prediction") {
    return fit(
      [
        `How ${a.name} prediction market profits are taxed in the US, why the IRS rules are not settled yet, and a free calculator for the federal tax on your winnings.`,
        `How ${a.name} profits are taxed in the US, why the IRS rules are not settled yet, and a free calculator for the federal tax range on your winnings.`,
      ],
      140,
      160,
    );
  }
  const label = assetLabel(a);
  return fit(
    [
      `Selling ${label} stock? See the federal tax if you sell today vs after holding one year, with the live ${a.symbol} price. Free tax calculator from Lesser Tax.`,
      `Selling ${label} stock? See the federal tax if you sell today vs after one year, with the live ${a.symbol} price. Free calculator from Lesser Tax.`,
      `Selling ${label} stock? See the tax if you sell today vs after one year, with the live price. Free calculator from Lesser Tax CPAs.`,
      `Selling ${label} stock? See the tax today vs after one year, with the live price. Free calculator from Lesser Tax.`,
      `Selling ${a.symbol} stock? See the federal tax if you sell today vs after one year, with the live ${a.symbol} price. Free calculator from Lesser Tax.`,
    ],
    140,
    160,
  );
}

/** Breadcrumb name of an asset page. */
export function tickerCrumb(a: TickerAsset): string {
  return a.kind === "stock" ? a.symbol : a.name;
}
