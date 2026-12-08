// /tax-ticker/:symbol: one Stock Tax Ticker page per US stock, private company
// (tender offers) and prediction market. Free: the live price and the federal
// tax range if sold today vs after one year. The exact tax needs a free
// account: "See my exact tax" saves the inputs in this browser (key
// lsr_tax_ticker, same origin as /app) for the app to read after sign-up.
// Nothing typed goes into the URL. Meta: shared/tax-ticker/meta.ts.

import { useEffect, useMemo, useState } from "react";
import { useParams } from "wouter";
import { ArrowRight, Lock } from "lucide-react";
import ToolFrame, { signUpUrl } from "@/components/tools/tool-frame";
import { Field, MoneyField, Notice, NumberField, Panel, ResultRow } from "@/components/tools/fields";
import { PriceChart } from "@/components/tools/tradingview";
import { trackTool, useToolEvents } from "@/lib/tool-analytics";
import { fetchQuote } from "@/lib/quote";
import type { Guide } from "@/components/related-guides";
import { LTCG_THRESHOLDS, NIIT_THRESHOLD, usd } from "@shared/tools/federal";
import { CAPITAL_LOSS_LIMIT, saleTax, winningsTax, type Range, type SaleInput } from "@shared/tax-ticker/tax";
import { LISTED_ASSETS, TICKER_HUB, TICKER_NAME, assetLabel, findAsset, slugFor, tickerCrumb, tickerH1, type TickerAsset } from "@shared/tax-ticker/meta";
import { PRIVATE_COMPANIES, STOCK_GUIDES } from "@shared/tax-ticker/assets";
import NotFound from "@/pages/not-found";

const TOOL_ID = "tax-ticker";
const SAVE_KEY = "lsr_tax_ticker";
/** "Today" in the first render, on the server and in the browser; the real date is set after hydration. */
const FIRST_RENDER_DAY = "2026-12-08";
const SAMPLE: SaleInput = { shares: "100", buyPrice: "100", buyDate: "2026-06-01", price: "150" };

const DATE_INPUT =
  "h-11 w-full rounded-xl border border-[#d5e0dc] bg-white px-3 text-base text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 md:text-sm";

const span = (r: Range) => (Math.round(r.max) === 0 ? usd(0) : `${usd(r.min)} to ${usd(r.max)}`);
const longDate = (isoDate: string) =>
  new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

const LT = LTCG_THRESHOLDS.single;
const NIIT_LINE = `3.8% on gains when income is over ${usd(NIIT_THRESHOLD.single)} (${usd(NIIT_THRESHOLD.mfj)} joint)`;
const LT_LINE = `0% up to ${usd(LT.zeroTop)} of taxable income (single), 15% to ${usd(LT.fifteenTop)}, 20% above`;

const SALE_SOURCES = [
  { label: "IRS Topic 409: Capital gains and losses", href: "https://www.irs.gov/taxtopics/tc409" },
  { label: "IRS Pub. 550: Investment income", href: "https://www.irs.gov/publications/p550" },
  { label: "IRS Rev. Proc. 2025-32", href: "https://www.irs.gov/pub/irs-drop/rp-25-32.pdf" },
];

/** Saves the inputs for the app, then the link goes on to sign-up. */
function saveForSignUp(a: TickerAsset, inputs: object) {
  try {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({ kind: a.kind, slug: a.slug, symbol: a.kind === "stock" ? a.symbol : null, name: a.name, ...inputs, savedAt: new Date().toISOString() }),
    );
  } catch {
    // Private mode or storage full: sign-up still works, the app just starts empty.
  }
  trackTool("cta_clicked", { tool: TOOL_ID, cta: "exact_tax", asset: a.slug });
}

function ExactTaxCta({ asset, inputs }: { asset: TickerAsset; inputs: object }) {
  return (
    <Panel className="border-primary/30 bg-[#f3f8f6]">
      <p className="flex items-center gap-2 text-sm font-bold text-foreground">
        <Lock className="h-4 w-4 text-primary" aria-hidden="true" /> {asset.kind === "prediction" ? "Your exact tax on your winnings" : "Your exact tax, and what waiting saves"}
      </p>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        The range above becomes one number once we know your income, filing status and state. Free account, no card.
      </p>
      <a
        href={`${signUpUrl(TOOL_ID)}&utm_content=${asset.slug}`}
        onClick={() => saveForSignUp(asset, inputs)}
        data-testid="cta-exact-tax"
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white transition-transform hover:-translate-y-0.5"
      >
        See my exact tax <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </Panel>
  );
}

function useToday() {
  const [today, setToday] = useState(FIRST_RENDER_DAY);
  useEffect(() => setToday(new Date().toISOString().slice(0, 10)), []);
  return today;
}

/** Shares bought, sold at today's price: stocks and private companies. */
function SaleCalculator({ asset }: { asset: Exclude<TickerAsset, { kind: "prediction" }> }) {
  const [f, setF] = useState<SaleInput>(SAMPLE);
  const [edited, setEdited] = useState(false);
  const today = useToday();
  const set = (k: keyof SaleInput) => (v: string) => {
    setEdited(true);
    setF((p) => ({ ...p, [k]: v }));
  };
  const listed = asset.kind === "stock";

  // A live price, once the quote endpoint exists (client/src/lib/quote.ts).
  useEffect(() => {
    if (!listed) return;
    let live = true;
    fetchQuote(asset.symbol).then((price) => {
      if (live && price) setF((p) => ({ ...p, price: price.toFixed(2) }));
    });
    return () => {
      live = false;
    };
  }, [listed, listed ? asset.symbol : ""]);

  const r = useMemo(() => saleTax(f, today), [f, today]);
  useToolEvents(TOOL_ID, JSON.stringify(f), r.valid);
  const name = listed ? asset.symbol : asset.name;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
      <div className="space-y-6">
        {listed && (
          <Panel title={`${name} price today`}>
            <PriceChart symbol={asset.symbol} />
          </Panel>
        )}
        <Panel title="Your shares">
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField id="shares" label="Shares to sell" value={f.shares} onChange={set("shares")} />
            <MoneyField
              id="buyPrice"
              label="Price you paid per share"
              value={f.buyPrice}
              onChange={set("buyPrice")}
              hint={listed ? "For RSUs, the price on the vest date." : "Your exercise price, or the price on the vest date for RSUs."}
            />
            <Field id="buyDate" label={listed ? "Date you bought (or vested)" : "Date you got the shares (exercise or vest)"}>
              <input id="buyDate" type="date" value={f.buyDate} onChange={(e) => set("buyDate")(e.target.value)} className={DATE_INPUT} data-testid="input-buyDate" />
            </Field>
            <MoneyField
              id="price"
              label={listed ? "Price per share today" : "Tender offer price per share"}
              value={f.price}
              onChange={set("price")}
              hint={listed ? "Use the live price in the chart above." : "From your tender offer documents, or the latest secondary price."}
            />
          </div>
        </Panel>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24" aria-live="polite" aria-label={`Tax if you sell ${name}`}>
        {!edited && <Notice>Showing sample numbers. Replace them with yours.</Notice>}
        <Panel>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Federal tax if you sell today</p>
          <p className="mt-1 text-3xl font-extrabold tracking-[-0.03em] text-foreground" data-testid="tax-now">
            {r.gain <= 0 ? usd(0) : span(r.now)}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {r.gain < 0
              ? `A loss of ${usd(-r.gain)}: no tax, and it can lower other tax.`
              : r.longTerm === null
                ? "Add the date you bought to narrow this down."
                : r.longTerm
                  ? "Held more than a year: long-term rates of 0% to 20%."
                  : "Held a year or less: taxed like salary, 10% to 37%."}
          </p>
          <dl className="mt-4">
            <ResultRow label="Sale value" value={usd(r.proceeds)} />
            <ResultRow label={r.gain >= 0 ? "Gain" : "Loss"} value={usd(Math.abs(r.gain))} tone={r.gain < 0 ? "good" : undefined} />
            {r.longTermFrom && r.later && (
              <>
                <ResultRow label={`If you wait until ${longDate(r.longTermFrom)}`} value={span(r.later)} strong tone="good" />
                <ResultRow label="Waiting could save up to" value={usd(r.now.max - r.later.max)} />
              </>
            )}
          </dl>
          {r.gain < 0 && (
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Losses offset gains first, then up to {usd(CAPITAL_LOSS_LIMIT)} a year of other income, and the rest carries
              forward. Buying {name} back within 30 days blocks the loss (the wash sale rule).
            </p>
          )}
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Federal income tax only. The 3.8% net investment income tax and state tax can apply on top.
          </p>
        </Panel>
        <ExactTaxCta asset={asset} inputs={f} />
      </aside>
    </div>
  );
}

function WinningsCalculator({ asset }: { asset: Extract<TickerAsset, { kind: "prediction" }> }) {
  const [profit, setProfit] = useState("2000");
  const [edited, setEdited] = useState(false);
  const r = winningsTax(profit);
  useToolEvents(TOOL_ID, profit, Number(profit) > 0);
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
      <Panel title={`Your ${asset.name} results`}>
        <NumberField
          id="profit"
          label="Net profit this year"
          prefix="$"
          value={profit}
          onChange={(v) => {
            setEdited(true);
            setProfit(v);
          }}
          hint={`What you took out of ${asset.name} minus what you put in, for trades closed this year. Your account history shows it.`}
        />
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          The IRS has not published rules written for event contracts yet. Until it does, this tool shows the cautious case:
          profit taxed at your income tax rate, like salary. A CPA can tell you whether a lower capital gains treatment holds
          up for your trades.
        </p>
      </Panel>
      <aside className="space-y-4 lg:sticky lg:top-24" aria-live="polite" aria-label={`Tax on ${asset.name} winnings`}>
        {!edited && <Notice>Showing a sample profit. Replace it with yours.</Notice>}
        <Panel>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Federal tax on your profit</p>
          <p className="mt-1 text-3xl font-extrabold tracking-[-0.03em] text-foreground" data-testid="tax-now">
            {span(r)}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">At income tax rates of 10% to 37%, depending on your other income.</p>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Federal income tax only. Most states tax it too.</p>
        </Panel>
        <ExactTaxCta asset={asset} inputs={{ profit }} />
      </aside>
    </div>
  );
}

/** Up to 12 other stocks in the same sector, the same ones every build. */
function peersOf(a: Extract<TickerAsset, { kind: "stock" }>) {
  const same = LISTED_ASSETS.filter((x): x is Extract<TickerAsset, { kind: "stock" }> => x.kind === "stock" && x.sector === a.sector);
  const i = same.findIndex((x) => x.slug === a.slug);
  return [...same.slice(i + 1), ...same.slice(0, Math.max(0, i))].slice(0, 12);
}

function MoreLinks({ asset }: { asset: TickerAsset }) {
  const peers = asset.kind === "stock" && asset.sector ? peersOf(asset) : [];
  const others = LISTED_ASSETS.filter((x) => x.kind === asset.kind && x.slug !== asset.slug && asset.kind !== "stock");
  const list = peers.length ? peers : others;
  return (
    <section className="mx-auto max-w-6xl px-6 pt-10" aria-labelledby="more-tickers">
      <h2 id="more-tickers" className="mb-2 text-2xl font-extrabold tracking-[-0.03em] text-foreground">
        {peers.length && asset.kind === "stock" ? `Other ${asset.sector} stocks` : asset.kind === "private" ? "Other companies before their IPO" : asset.kind === "prediction" ? "Other prediction markets" : "Check another stock"}
      </h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Or search any US stock in the <a href={TICKER_HUB} className="font-semibold text-primary hover:underline">{TICKER_NAME}</a>. For
        RSUs, the <a href="/tools/rsu-calculator" className="font-semibold text-primary hover:underline">RSU tax calculator</a> shows the
        tax at vest, and the <a href="/tools/tax-estimator" className="font-semibold text-primary hover:underline">tax estimator</a> adds
        state tax and your salary.
      </p>
      {list.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {list.map((x) => (
            <li key={x.slug}>
              <a href={`${TICKER_HUB}/${x.slug}`} className="inline-block rounded-lg border border-[#d5e0dc] bg-white px-3 py-1.5 text-sm font-semibold text-foreground hover:border-primary/50">
                {assetLabel(x)}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function stockContent(a: Extract<TickerAsset, { kind: "stock" }>) {
  const label = assetLabel(a);
  const sym = a.symbol;
  const faq: [string, string][] = [
    [
      `How is ${label} stock taxed when I sell?`,
      `You pay tax on the gain: the sale price minus what you paid per share (your cost basis). If you held the ${sym} shares one year or less, the gain is short-term and taxed like salary at 10% to 37%. Held more than a year, it is long-term and taxed at 0%, 15% or 20%. State tax and the 3.8% net investment income tax can apply on top.`,
    ],
    [
      `How long do I have to hold ${sym} for the lower rate?`,
      `More than one year. Count from the day after you bought the shares, or after they vested if they were RSUs. A sale on the one-year anniversary is still short-term; a sale the next day is long-term.`,
    ],
    [
      `What if I sell ${sym} at a loss?`,
      `A loss pays no tax. It offsets your other capital gains, then up to ${usd(CAPITAL_LOSS_LIMIT)} a year of other income, and the rest carries forward to later years. If you buy ${sym} again within 30 days before or after the sale, the wash sale rule delays the loss.`,
    ],
    [
      `I got ${a.name ?? sym} shares as RSUs. What is my cost basis?`,
      `The share price on the day they vested, because that value was already taxed as salary. Brokers often show a lower basis on Form 1099-B, so check it before you file or you can pay tax twice on the same income.`,
    ],
    [
      "Why does the exact tax need an account?",
      "The rate depends on your income, filing status and state, which this free page does not ask for. With a free Lesser Tax account we work out the exact figure, compare selling now with waiting, and a CPA can check it.",
    ],
  ];
  const own = STOCK_GUIDES[sym];
  const guides: Guide[] = [
    ...(own ? [own] : []),
    { slug: "concentrated-stock-after-ipo-options", title: "Concentrated stock: the tax cost of 5 ways out" },
    { slug: "rsus-that-fell-after-vesting-wash-sales-between", title: "RSUs that fell after vesting: losses and wash sales" },
    { slug: "year-end-tax-loss-harvesting-rsus-indian-mutual-funds", title: "Year-end tax-loss harvesting" },
    { slug: "rsu-taxes-h1b-2026", title: "RSU taxes on H-1B" },
  ];
  return {
    answer: (
      <>
        If you sell {label} shares today, the gain is taxed at 10% to 37% if you held them one year or less, and at 0%, 15% or
        20% if you held them longer. Check the live {sym} price, enter your shares and see the federal tax now and if you wait.
      </>
    ),
    about: {
      question: `How is a ${sym} stock sale taxed?`,
      answer: (
        <>
          The gain on {label} shares is a capital gain. How long you held them sets the rate: one year or less is short-term and
          taxed like salary, more than a year is long-term with lower rates. RSU shares start their clock on the vest date.
        </>
      ),
      factsCaption: "2026 federal rules used here",
      facts: [
        { label: "Held one year or less", value: "Short-term, taxed like salary at 10% to 37%" },
        { label: "Held more than one year", value: LT_LINE },
        { label: "Net investment income tax", value: NIIT_LINE },
        { label: "Capital losses", value: `Up to ${usd(CAPITAL_LOSS_LIMIT)} a year against other income, the rest carries forward` },
        { label: "Wash sale", value: "A loss is delayed if you buy the same stock within 30 days before or after" },
      ],
      sources: SALE_SOURCES,
    },
    faq,
    guides,
  };
}

function privateContent(a: Extract<TickerAsset, { kind: "private" }>) {
  const n = a.name;
  const own = PRIVATE_COMPANIES.find((c) => c.slug === a.slug)?.guide;
  const faq: [string, string][] = [
    [
      `How is a ${n} tender offer taxed?`,
      `If you sell ${n} shares you already own, the gain over your cost basis is a capital gain: short-term at 10% to 37% if you held the shares one year or less, long-term at 0%, 15% or 20% if longer. The clock starts when you exercised options or your RSUs vested.`,
    ],
    [
      `What if my ${n} RSUs settle in the tender?`,
      "RSUs that settle at a tender or other liquidity event are taxed as wages on the settlement date, with tax withheld, even if the shares are sold the same day. Only a change in price after settlement is a capital gain or loss.",
    ],
    [
      `How are ${n} stock options taxed when I sell?`,
      "For NSOs, the spread at exercise is taxed as wages and only later growth is a capital gain. For ISOs, exercising can trigger the alternative minimum tax, and selling within two years of the grant or one year of exercise turns part of the gain into ordinary income.",
    ],
    [
      `Can QSBS make my ${n} gain tax-free?`,
      "Sometimes. Section 1202 can exclude part or all of the gain on qualified small business stock held long enough, but only if the company met the rules when your shares were issued. Many late-stage companies no longer qualify for new shares, so ask a CPA before you count on it.",
    ],
    [
      `Where do I find the ${n} share price?`,
      `There is no public price before an IPO. Use the price in your ${n} tender offer documents, or the price in a secondary sale you were offered.`,
    ],
  ];
  const guides: Guide[] = [
    ...(own ? [own] : []),
    { slug: "qsbs-immigrant-founders-2026", title: "QSBS for founders and early employees" },
    { slug: "iso-amt-leaving-us-2026", title: "ISO exercises and AMT" },
    { slug: "concentrated-stock-after-ipo-options", title: "Concentrated stock after an IPO" },
    { slug: "anthropic-ipo-employee-taxes", title: "What changed for Anthropic employees at the IPO" },
  ];
  return {
    answer: (
      <>
        Selling {n} shares in a tender offer is taxed like any stock sale: 10% to 37% on the gain if you held the shares one year
        or less, 0% to 20% if longer. RSUs that settle in the tender are taxed as salary first. Enter your tender price to see
        the range.
      </>
    ),
    about: {
      question: `How is selling ${n} stock before an IPO taxed?`,
      answer: (
        <>
          Shares you own are taxed on the gain when you sell, at short-term or long-term rates depending on how long you held
          them. What you paid and when depends on how you got them: options you exercised, RSUs that vested, or shares you bought.
        </>
      ),
      factsCaption: "2026 federal rules used here",
      facts: [
        { label: "Shares held one year or less", value: "Short-term, taxed like salary at 10% to 37%" },
        { label: "Shares held more than one year", value: LT_LINE },
        { label: "RSUs settling in the tender", value: "Taxed as wages on the settlement date" },
        { label: "ISOs", value: "AMT can apply at exercise; a sale within 2 years of grant or 1 year of exercise is partly ordinary income" },
        { label: "Net investment income tax", value: NIIT_LINE },
      ],
      sources: [
        { label: "IRS Topic 409: Capital gains and losses", href: "https://www.irs.gov/taxtopics/tc409" },
        { label: "IRS Pub. 525: Employee compensation and stock options", href: "https://www.irs.gov/publications/p525" },
        { label: "IRS Rev. Proc. 2025-32", href: "https://www.irs.gov/pub/irs-drop/rp-25-32.pdf" },
      ],
    },
    faq,
    guides,
  };
}

function predictionContent(a: Extract<TickerAsset, { kind: "prediction" }>) {
  const n = a.name;
  const faq: [string, string][] = [
    [`Are ${n} winnings taxable?`, `Yes. Profit from ${n} contracts is taxable income in the US, whether or not you receive a tax form for it.`],
    [
      `How are ${n} profits taxed?`,
      "The IRS has not published rules written for prediction market contracts. Tax professionals differ on whether profits are capital gains or ordinary income. This tool shows the cautious case, ordinary income at 10% to 37%, until there is guidance.",
    ],
    [`Do I pay state tax on ${n} winnings?`, "In most states, yes, as part of your income. A few states have no income tax."],
    [
      `Can I deduct ${n} losses?`,
      "It depends on how the profits are treated, which is not settled yet. Keep your full trade history so a CPA can apply the treatment that fits when you file.",
    ],
    [
      "What records should I keep?",
      `Download your ${n} account statements and trade history for the year, and any tax form the platform sends. They show what you put in, took out and won on each contract.`,
    ],
  ];
  return {
    answer: (
      <>
        {n} profits are taxable in the US. The IRS has not set specific rules for prediction markets yet, so plan for the
        cautious case: taxed at your income tax rate, 10% to 37% federal. Enter your net profit to see the range.
      </>
    ),
    about: {
      question: `How are ${n} winnings taxed?`,
      answer: (
        <>
          All income is taxable unless the law excludes it, and prediction market profit is not excluded. What is open is the
          type of income, which sets the rate and how losses count. A CPA can pick the treatment that fits your trades.
        </>
      ),
      factsCaption: "What is known for 2026",
      facts: [
        { label: "Taxable?", value: "Yes, profit is income even without a tax form" },
        { label: "Specific IRS rules", value: "None published yet for event contracts" },
        { label: "Cautious federal rate", value: "10% to 37%, your income tax rate" },
        { label: "State tax", value: "Usually yes, as income" },
      ],
      sources: [
        { label: "IRS Pub. 525: Taxable and nontaxable income", href: "https://www.irs.gov/publications/p525" },
        { label: "IRS Topic 409: Capital gains and losses", href: "https://www.irs.gov/taxtopics/tc409" },
      ],
    },
    faq,
    guides: [
      { slug: "rsu-withholding-january-15-estimated-tax-safe-harbor", title: "Estimated tax by January 15: the safe harbor" },
      { slug: "year-end-tax-loss-harvesting-rsus-indian-mutual-funds", title: "Year-end tax-loss harvesting" },
    ] as Guide[],
  };
}

export default function TaxTickerAssetPage() {
  const { symbol = "" } = useParams<{ symbol: string }>();
  const asset = findAsset(symbol);
  if (!asset) return <NotFound />;

  const c = asset.kind === "stock" ? stockContent(asset) : asset.kind === "private" ? privateContent(asset) : predictionContent(asset);
  const path = `${TICKER_HUB}/${asset.kind === "stock" ? slugFor(asset.symbol) : asset.slug}`;

  return (
    <ToolFrame
      path={path}
      toolId={TOOL_ID}
      name={tickerCrumb(asset)}
      trail={[{ name: TICKER_NAME, href: TICKER_HUB }]}
      h1={tickerH1(asset)}
      answer={c.answer}
      about={c.about}
      faq={c.faq}
      guides={{ heading: "Guides to read before you sell", items: c.guides }}
    >
      {asset.kind === "prediction" ? <WinningsCalculator asset={asset} /> : <SaleCalculator asset={asset} />}
      <MoreLinks asset={asset} />
    </ToolFrame>
  );
}
