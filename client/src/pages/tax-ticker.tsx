// /tax-ticker: the Stock Tax Ticker hub. Search any US stock, or pick a
// listed stock, a company before its IPO or a prediction market. Every page is
// a plain link so crawlers reach all of them from here.

import { useEffect, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { GUIDES } from "@/components/related-guides";
import { FaqSection } from "@/components/home/faq-section";
import { COLUMN, GUTTER } from "@/components/home/home-ui";
import {
  BookCallCta, Crumbs, TK_CHIP, TK_FIELD, TK_H2, TK_LEAD, TK_LINK, TK_MUTED, TickerGuides, TickerShell, TickerTitle, ToolDisclaimer,
} from "@/components/tax-ticker/ticker-ui";
import TickerSearch from "@/components/tax-ticker/ticker-search";
import { TickerTape } from "@/components/tools/tradingview";
import { fetchPopularSlugs } from "@/lib/popular";
import { LISTED_ASSETS, TICKER_HUB, TICKER_NAME, assetLabel, slugFor, type TickerAsset } from "@shared/tax-ticker/meta";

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
          <a href={`${TICKER_HUB}/${a.slug}`} className={TK_CHIP}>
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
    <details className="group rounded-[calc(20*var(--fx))] border border-[#eee] bg-white shadow-[4px_4px_30px_rgba(0,0,0,0.04)] transition-colors hover:border-[#07695c]/45 open:border-[#07695c]/45">
      <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 rounded-[calc(20*var(--fx))] px-[calc(20*var(--fx))] py-4 [&::-webkit-details-marker]:hidden">
        <h3 id={id} className="m-0 font-display text-[length:max(16px,calc(22*var(--fx)))] font-bold leading-[1.3] text-[#1d2826]">
          {sector}
        </h3>
        <ChevronDown className="col-start-2 row-span-2 row-start-1 h-4 w-4 text-[#6b7280] transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
        <span className="truncate text-[14px] font-medium text-[#6b7280]">
          {items.length} stocks: {preview.map((s) => s.symbol).join(", ")} and more
        </span>
      </summary>
      <div className="border-t border-[#eee] px-[calc(20*var(--fx))] pb-[calc(20*var(--fx))] pt-4">
        <div className="relative mb-3">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`Find a stock in ${sector}`}
            aria-label={`Find a stock in ${sector}`}
            autoComplete="off"
            data-sector-filter=""
            className={`${TK_FIELD} h-[calc(44*var(--fx))] pl-[calc(40*var(--fx))]`}
          />
        </div>
        <ul className="flex max-h-[calc(256*var(--fx))] flex-wrap content-start gap-2 overflow-y-auto" aria-labelledby={id}>
          {items.map((a) => (
            <li key={a.slug} hidden={!shown.includes(a)} data-filter={`${a.symbol} ${a.name ?? ""}`.toLowerCase()}>
              <a href={`${TICKER_HUB}/${a.slug}`} className={TK_CHIP}>
                {assetLabel(a)}
              </a>
            </li>
          ))}
        </ul>
        <p className={`mt-2 text-[14px] font-medium ${TK_MUTED}`} hidden={shown.length > 0} data-filter-empty="">
          Not in {sector}. Search any US stock in the box at the top.
        </p>
      </div>
    </details>
  );
}

export default function TaxTickerPage() {
  // The hand-picked list is the first render (same on the server and in the browser). Once there is
  // enough traffic, the most viewed stock pages move to the front and the hand-picked ones fill the rest.
  const [mostViewed, setMostViewed] = useState<string[] | null>(null);
  useEffect(() => {
    let current = true;
    fetchPopularSlugs().then((slugs) => current && setMostViewed(slugs));
    return () => {
      current = false;
    };
  }, []);
  const fixed = POPULAR.map((s) => stocks.find((x) => x.symbol === s)).filter((x): x is Stock => !!x);
  const viewed = (mostViewed ?? []).map((slug) => stocks.find((x) => x.slug === slug)).filter((x): x is Stock => !!x);
  const popular = [...viewed, ...fixed.filter((x) => !viewed.includes(x))].slice(0, POPULAR.length);
  return (
    <TickerShell path={TICKER_HUB}>
      <main className="pt-[calc(84px+24px)] lg:pt-[calc(max(64px,calc(100*var(--fx)))+calc(36*var(--fx)))]">
        <section className={`pb-[clamp(40px,4vw,60px)] ${GUTTER}`}>
          <div className={COLUMN}>
            <Crumbs trail={[{ name: "Free tax tools", href: "/tools" }]} current={TICKER_NAME} />
            <TickerTitle>Stock Tax Ticker: The Tax If You Sell Today</TickerTitle>
            <p className={`${TK_LEAD} mb-[calc(32*var(--fx))] max-w-[calc(880*var(--fx))]`}>
              Pick any US stock, a company before its IPO or a prediction market. See the live price and the federal tax if you
              sell today, compared with waiting until your shares count as long-term. Free, from Lesser Tax.
            </p>
            <TickerSearch />
            <div className="mt-[calc(32*var(--fx))]">
              <TickerTape symbols={TAPE} />
            </div>

            <h2 className={`${TK_H2} mb-4 mt-[calc(48*var(--fx))]`}>Most searched stocks</h2>
            <Links items={popular} />

            <h2 className={`${TK_H2} mb-2 mt-[calc(48*var(--fx))]`}>Before the IPO: tender offers</h2>
            <p className={`mb-4 text-[15px] font-medium leading-6 ${TK_MUTED}`}>Selling private company shares in a tender offer or secondary sale.</p>
            <Links items={privates} />

            <h2 className={`${TK_H2} mb-2 mt-[calc(48*var(--fx))]`}>Prediction markets</h2>
            <p className={`mb-4 text-[15px] font-medium leading-6 ${TK_MUTED}`}>Tax on your winnings from event contracts.</p>
            <Links items={markets} />

            <h2 className={`${TK_H2} mb-2 mt-[calc(48*var(--fx))]`}>US stocks by sector</h2>
            <p className={`mb-[calc(20*var(--fx))] max-w-[calc(880*var(--fx))] text-[15px] font-medium leading-6 ${TK_MUTED}`}>
              The S&amp;P 500 and other popular US-listed stocks. Open a sector to see its stocks. Not here? Search it above. Have RSUs? Use the{" "}
              <a href="/tools/rsu-calculator" className={TK_LINK}>
                RSU tax calculator
              </a>
              .
            </p>
            <div className="grid items-start gap-4 md:grid-cols-2">
              {sectors.map((sector) => (
                <SectorPicker key={sector} sector={sector} items={stocks.filter((s) => (s.sector ?? "Other") === sector)} />
              ))}
            </div>

            <div className="mt-[calc(32*var(--fx))]">
              <ToolDisclaimer />
            </div>
          </div>
        </section>

        <FaqSection items={HUB_FAQ.map(([question, answer]) => ({ question, answer }))} testId="section-faq" />

        <section className={`pb-[calc(24*var(--fx))] ${GUTTER}`}>
          <div className={COLUMN}>
            <BookCallCta
              toolId="tax-ticker"
              heading="Selling a big position?"
              body="A Big Four-trained CPA at Lesser Tax can plan the sale with you: which lots to sell, when, and how to cover the tax, for a flat fee."
            />
          </div>
        </section>
      </main>
      <TickerGuides heading="Guides to read before you sell" guides={GUIDES.tech} />
    </TickerShell>
  );
}
