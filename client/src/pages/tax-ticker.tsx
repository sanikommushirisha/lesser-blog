// /tax-ticker: the Stock Tax Ticker hub. Search any US stock, or pick a
// listed stock, a company before its IPO or a prediction market. Every page is
// a plain link so crawlers reach all of them from here.

import { useState, type FormEvent } from "react";
import { useLocation } from "wouter";
import { ArrowRight, ChevronDown, Search } from "lucide-react";
import SharedNavbar from "@/components/shared-navbar";
import PageBackdrop from "@/components/page-backdrop";
import { FaqSection } from "@/components/passport-forms-layout";
import RelatedGuides, { GUIDES } from "@/components/related-guides";
import { BookCallCta, ToolDisclaimer } from "@/components/tools/tool-frame";
import { TickerTape } from "@/components/tools/tradingview";
import { SiteFooter } from "@/components/site-footer";
import { trackTool } from "@/lib/tool-analytics";
import { ANY_SYMBOL_SLUG, LISTED_ASSETS, TICKER_HUB, TICKER_NAME, assetLabel, slugFor, type TickerAsset } from "@shared/tax-ticker/meta";

type Stock = Extract<TickerAsset, { kind: "stock" }>;

const POPULAR = ["NVDA", "TSLA", "ANT", "SPCX", "AAPL", "MSFT", "GOOGL", "AMZN", "META", "PLTR", "AMD", "COIN"];
// The best-known names, shown first in each closed sector's preview.
const FEATURED = [
  "NVDA", "AAPL", "MSFT", "GOOGL", "META", "NFLX", "AMZN", "TSLA", "HD", "WMT", "COST", "PG", "XOM", "CVX", "COP",
  "JPM", "V", "MA", "LLY", "UNH", "JNJ", "GE", "CAT", "BA", "LIN", "SHW", "NEM", "PLD", "AMT", "EQIX", "NEE", "SO", "DUK",
];
const TAPE = ["NASDAQ:NVDA", "NASDAQ:TSLA", "NASDAQ:ANT", "NASDAQ:SPCX", "NASDAQ:AAPL", "NASDAQ:MSFT", "NASDAQ:GOOGL", "NASDAQ:AMZN", "NASDAQ:META", "NASDAQ:PLTR"];

const stocks = LISTED_ASSETS.filter((a): a is Stock => a.kind === "stock");
const privates = LISTED_ASSETS.filter((a) => a.kind === "private");
const markets = LISTED_ASSETS.filter((a) => a.kind === "prediction");
const sectors = Array.from(new Set(stocks.map((s) => s.sector ?? "Other"))).sort();

const HUB_FAQ: [string, string][] = [
  [
    "How much tax do I pay when I sell a stock?",
    "Tax is on the gain, not the sale amount. Held one year or less, the gain is taxed like salary at 10% to 37% federal. Held more than a year, it is taxed at 0%, 15% or 20%. State tax and the 3.8% net investment income tax can apply on top.",
  ],
  [
    "Does the ticker work for every US stock?",
    "Yes. Type any US ticker in the search box and it opens a page with the live price and the tax range. The most searched stocks, companies before their IPO and prediction markets also have pages listed below.",
  ],
  [
    "Why does it show a range and not my exact tax?",
    "Your rate depends on your income, filing status and state. The free page shows the lowest and highest federal tax for your sale. A free Lesser Tax account turns that into one number and compares selling now with waiting.",
  ],
  [
    "Is this investment advice?",
    "No. It shows the tax on a sale you are thinking about. It never tells you to buy, sell or hold a stock.",
  ],
];

function Links({ items }: { items: TickerAsset[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((a) => (
        <li key={a.slug}>
          <a href={`${TICKER_HUB}/${a.slug}`} className="inline-block rounded-lg border border-[#d5e0dc] bg-white px-3 py-1.5 text-sm font-semibold text-foreground hover:border-primary/50">
            {assetLabel(a)}
          </a>
        </li>
      ))}
    </ul>
  );
}

// One sector, closed by default: a row with the count and a few tickers. Open,
// it lists every stock in the sector with a box to find one. The links are in
// the HTML even when closed, so crawlers still reach every stock page.
function SectorPicker({ sector, items }: { sector: string; items: Stock[] }) {
  const [q, setQ] = useState("");
  const id = `sector-${slugFor(sector.replace(/\s+/g, "-"))}`;
  const v = q.trim().toLowerCase();
  const shown = v ? items.filter((s) => s.symbol.toLowerCase().startsWith(v) || (s.name ?? "").toLowerCase().includes(v)) : items;
  const rank = (s: Stock) => (FEATURED.includes(s.symbol) ? FEATURED.indexOf(s.symbol) : FEATURED.length);
  const preview = [...items].sort((a, b) => rank(a) - rank(b)).slice(0, 3);
  return (
    <details className="group rounded-2xl border border-[#e0e8e5] bg-white shadow-[0_1px_3px_0_rgb(2_6_23/0.04),0_1px_2px_-1px_rgb(2_6_23/0.06)] transition-colors hover:border-primary/40 open:border-primary/40">
      <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-3.5 [&::-webkit-details-marker]:hidden">
        <h3 id={id} className="m-0 text-base font-bold text-foreground">
          {sector}
        </h3>
        <ChevronDown className="col-start-2 row-span-2 row-start-1 h-4 w-4 text-muted-foreground transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
        <span className="truncate text-sm text-muted-foreground">
          {items.length} stocks: {preview.map((s) => s.symbol).join(", ")} and more
        </span>
      </summary>
      <div className="border-t border-[#eef3f1] px-4 pb-4 pt-3">
        <div className="relative mb-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`Find a stock in ${sector}`}
            aria-label={`Find a stock in ${sector}`}
            autoComplete="off"
            data-sector-filter=""
            className="h-10 w-full rounded-xl border border-[#d5e0dc] bg-white pl-9 pr-3 text-base text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 md:text-sm"
          />
        </div>
        <ul className="flex max-h-64 flex-wrap content-start gap-2 overflow-y-auto" aria-labelledby={id}>
          {items.map((a) => (
            <li key={a.slug} hidden={!shown.includes(a)} data-filter={`${a.symbol} ${a.name ?? ""}`.toLowerCase()}>
              <a href={`${TICKER_HUB}/${a.slug}`} className="inline-block rounded-lg border border-[#d5e0dc] bg-white px-3 py-1.5 text-sm font-semibold text-foreground hover:border-primary/50">
                {assetLabel(a)}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-muted-foreground" hidden={shown.length > 0} data-filter-empty="">
          Not in {sector}. Search any US stock in the box at the top.
        </p>
      </div>
    </details>
  );
}

function TickerSearch() {
  const [, navigate] = useLocation();
  const [q, setQ] = useState("");
  const [error, setError] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const v = q.trim().toLowerCase();
    if (!v) return;
    const match =
      LISTED_ASSETS.find((a) => a.slug === slugFor(v) || assetLabel(a).toLowerCase() === v) ??
      LISTED_ASSETS.find((a) => (a.kind === "stock" ? a.name ?? "" : a.name).toLowerCase().startsWith(v));
    const slug = match?.slug ?? (ANY_SYMBOL_SLUG.test(slugFor(v)) ? slugFor(v) : null);
    if (!slug) return setError(true);
    trackTool("tool_started", { tool: "tax-ticker", search: slug });
    navigate(`${TICKER_HUB}/${slug}`);
  };
  return (
    <form onSubmit={submit} role="search" className="max-w-xl">
      <label htmlFor="ticker-search" className="mb-1.5 block text-sm font-semibold text-foreground">
        Any US stock, company or market
      </label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            id="ticker-search"
            list="ticker-options"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setError(false);
            }}
            placeholder="TSLA, Nvidia, Stripe, Kalshi"
            autoComplete="off"
            data-testid="input-ticker-search"
            className="h-12 w-full rounded-xl border border-[#d5e0dc] bg-white pl-9 pr-3 text-base text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <datalist id="ticker-options">
            {LISTED_ASSETS.map((a) => (
              <option key={a.slug} value={a.kind === "stock" ? a.symbol : a.name}>
                {a.kind === "stock" ? a.name ?? "" : a.kind === "private" ? "Before IPO" : "Prediction market"}
              </option>
            ))}
          </datalist>
        </div>
        <button type="submit" className="inline-flex h-12 items-center gap-1.5 rounded-xl bg-primary px-5 text-sm font-bold text-white">
          See tax <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-700">Type a US ticker, like TSLA, or a company name.</p>}
    </form>
  );
}

export default function TaxTickerPage() {
  const popular = POPULAR.map((s) => stocks.find((x) => x.symbol === s)).filter((x): x is Stock => !!x);
  return (
    <div className="min-h-screen bg-white">
      <SharedNavbar variant="individual" sourcePage={TICKER_HUB} />
      <div className="relative">
        <PageBackdrop />
        <main className="relative pt-28 pb-16">
          <section className="mx-auto max-w-6xl px-6">
            <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
              <a href="/tools" className="hover:text-primary">
                Free tax tools
              </a>
              <span className="mx-2" aria-hidden="true">
                /
              </span>
              <span aria-current="page">{TICKER_NAME}</span>
            </nav>
            <h1 className="hero-fade-up mb-4 max-w-4xl text-4xl font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground md:text-5xl">
              Stock Tax Ticker: The Tax If You Sell Today
            </h1>
            <p className="mb-8 max-w-3xl text-lg leading-relaxed text-muted-foreground">
              Pick any US stock, a company before its IPO or a prediction market. See the live price and the federal tax if you
              sell today, compared with waiting until your shares count as long-term. Free, from Lesser Tax.
            </p>
            <TickerSearch />
            <div className="mt-8">
              <TickerTape symbols={TAPE} />
            </div>

            <h2 className="mb-3 mt-10 text-2xl font-extrabold tracking-[-0.03em] text-foreground">Most searched stocks</h2>
            <Links items={popular} />

            <h2 className="mb-1 mt-10 text-2xl font-extrabold tracking-[-0.03em] text-foreground">Before the IPO: tender offers</h2>
            <p className="mb-3 text-sm text-muted-foreground">Selling private company shares in a tender offer or secondary sale.</p>
            <Links items={privates} />

            <h2 className="mb-1 mt-10 text-2xl font-extrabold tracking-[-0.03em] text-foreground">Prediction markets</h2>
            <p className="mb-3 text-sm text-muted-foreground">Tax on your winnings from event contracts.</p>
            <Links items={markets} />

            <h2 className="mb-1 mt-10 text-2xl font-extrabold tracking-[-0.03em] text-foreground">US stocks by sector</h2>
            <p className="mb-4 text-sm text-muted-foreground">
              The S&amp;P 500 and other popular US-listed stocks. Open a sector to see its stocks. Not here? Search it above. Have RSUs? Use the{" "}
              <a href="/tools/rsu-calculator" className="font-semibold text-primary hover:underline">
                RSU tax calculator
              </a>
              .
            </p>
            <div className="grid items-start gap-3 md:grid-cols-2">
              {sectors.map((sector) => (
                <SectorPicker key={sector} sector={sector} items={stocks.filter((s) => (s.sector ?? "Other") === sector)} />
              ))}
            </div>

            <div className="mt-8">
              <ToolDisclaimer />
            </div>
          </section>

          <FaqSection items={HUB_FAQ} />

          <section className="mx-auto max-w-6xl px-6 pb-6">
            <BookCallCta
              toolId="tax-ticker"
              heading="Selling a big position?"
              body="A Big Four-trained CPA at Lesser Tax can plan the sale with you: which lots to sell, when, and how to cover the tax, for a flat fee."
            />
          </section>
        </main>
      </div>
      <RelatedGuides heading="Guides to read before you sell" guides={GUIDES.tech} />
      <SiteFooter />
    </div>
  );
}
