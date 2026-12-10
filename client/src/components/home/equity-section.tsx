import { CONTENT_UPDATED } from "@/components/quick-answer";
import { QUICK_ANSWERS } from "@/components/quick-answers";
import { AMOUNT_48, BODY, COLUMN, GUTTER, H3_32, IMG, SectionIntro } from "./home-ui";

/**
 * Figma "Frame 142" (247:497714): the home page's answer-first block (what
 * search engines and AI answers quote), as three cards: RSUs, ESPP, Backdoor
 * Roth IRA. Figures and sources are the ones in QUICK_ANSWERS.home.
 *
 * Two Figma placeholders are corrected: the second ESPP clock is 1 year from
 * the purchase date (not 2 years from offering), and the $7,500 tile is the
 * annual limit (the design's caption was "1099-B cost basis (broker)").
 */

const FACTS = QUICK_ANSWERS.home.facts ?? [];
const fact = (label: string) => FACTS.find((f) => f.label === label)?.value ?? "";
const RSU_STEPS = ["RSUs", "Withholding on RSUs", "Selling RSU shares"].map((title) => ({ title, body: fact(title) }));

function CardTitle({ children }: { children: string }) {
  return (
    <h3 className={`flex items-center gap-[calc(20*var(--fx))] text-[#28a291] ${H3_32}`}>
      <img src={`${IMG}/bar-chart.svg`} alt="" width={28} height={28} className="size-7 shrink-0" />
      {children}
    </h3>
  );
}

const CARD = "flex flex-col border-[#eee] bg-[#fafafa] p-[calc(32*var(--fx))]";

function RsuCard() {
  return (
    <div className={`${CARD} gap-[calc(32*var(--fx))] max-lg:border-b lg:border-r`}>
      <CardTitle>RSU Taxes: From Vesting to Sale</CardTitle>
      <ol className="flex flex-1 flex-col">
        {RSU_STEPS.map((s, i) => (
          <li key={s.title} className="flex flex-col">
            {i > 0 && (
              <img src={`${IMG}/step-dots.svg`} alt="" width={32} height={16} className="my-4 h-4 w-[calc(32*var(--fx))] sm:my-[calc(32*var(--fx))]" />
            )}
            <div className="flex flex-col gap-[calc(20*var(--fx))] sm:flex-row sm:items-center">
              <span
                aria-hidden="true"
                className="flex size-[calc(60*var(--fx))] shrink-0 items-center justify-center rounded-[calc(99*var(--fx))] bg-[#dc2828] text-[length:max(16px,calc(24*var(--fx)))] font-extrabold leading-9 text-white"
              >
                {i + 1}
              </span>
              <div className="flex flex-col gap-2 text-[#1d2826]">
                <p className="text-[length:max(16px,calc(20*var(--fx)))] font-extrabold leading-9">{s.title}</p>
                <p className="text-[16px] font-medium leading-8">{s.body}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function TimelineStop({ icon, height, title }: { icon: string; height: number; title: string }) {
  return (
    <div className="flex items-center gap-[clamp(8px,1.7vw,32px)]">
      <img src={`${IMG}/${icon}`} alt="" width={22} height={height} className="w-[calc(22*var(--fx))] shrink-0" style={{ height }} />
      <div className="flex flex-col gap-1">
        <p className="text-[16px] font-extrabold leading-8 text-[#1d2826]">{title}</p>
        <p className="text-[14px] font-semibold leading-6 text-[#778491]">date</p>
      </div>
    </div>
  );
}

function EsppCard() {
  return (
    <div className={`${CARD} gap-[calc(40*var(--fx))] max-lg:border-b lg:border-r`}>
      <div className="flex flex-col gap-2">
        <CardTitle>ESPP</CardTitle>
        <p className="text-[16px] font-medium leading-8 text-[#1d2826]">
          {fact("ESPP")}
        </p>
      </div>
      <figure className="flex flex-col gap-[calc(20*var(--fx))] rounded-[calc(20*var(--fx))] border border-[#eee] bg-white p-[calc(20*var(--fx))]">
        <figcaption className="text-[length:max(16px,calc(20*var(--fx)))] font-extrabold leading-9 text-[#1d2826]">Two clocks must clear</figcaption>
        <div className="flex items-stretch justify-center gap-2 sm:gap-[calc(20*var(--fx))]">
          {/* Clock 1 spans offering to qualifying sale: label, then a bracket. */}
          <div className="hidden flex-1 items-start justify-between gap-2 sm:flex">
            <p className="max-w-[calc(100*var(--fx))] text-[14px] font-semibold leading-6 text-[#1d2826]">
              Clock 1: ≥ 2 years from offering date
            </p>
            <span aria-hidden="true" className="w-[calc(18*var(--fx))] shrink-0 self-stretch border-y border-l border-dashed border-[#778491]" />
          </div>
          <div className="flex shrink-0 flex-col">
            <TimelineStop icon="timeline-top.svg" height={82} title="Offering" />
            <TimelineStop icon="timeline-mid.svg" height={142} title="Purchase" />
            <TimelineStop icon="timeline-end.svg" height={82} title="Qualifying sale" />
          </div>
          {/* Clock 2 spans the purchase dot (153px down) to the sale dot (295px). */}
          <div className="relative hidden flex-1 sm:block">
            <span
              aria-hidden="true"
              className="absolute left-0 top-[calc(153*var(--fx))] h-[calc(142*var(--fx))] w-[calc(18*var(--fx))] border-y border-r border-dashed border-[#778491]"
            />
            <p className="absolute left-[calc(26*var(--fx))] right-0 top-[calc(176*var(--fx))] max-w-[calc(100*var(--fx))] text-[14px] font-semibold leading-6 text-[#1d2826]">
              Clock 2: ≥ 1 year from purchase date
            </p>
          </div>
        </div>
        {/* Phones: no room for the side brackets, so the clocks are listed under the timeline. */}
        <ul className="flex flex-col gap-2 text-[14px] font-semibold leading-6 text-[#1d2826] sm:hidden">
          <li>Clock 1: ≥ 2 years from offering date</li>
          <li>Clock 2: ≥ 1 year from purchase date</li>
        </ul>
      </figure>
    </div>
  );
}

function RothCard() {
  const tiles = [
    { label: "Under age 50", amount: "$7,500", note: "2026 contribution limit" },
    { label: "Age 50 or older", amount: "$8,600", note: "2026 limit, with $1,100 catch-up" },
  ];
  return (
    <div className={`${CARD} gap-[calc(40*var(--fx))]`}>
      <div className="flex flex-col gap-2">
        <CardTitle>Backdoor Roth IRA</CardTitle>
        <p className="text-[16px] font-medium leading-8 text-[#1d2826]">
          {fact("Backdoor Roth IRA")}
        </p>
      </div>
      <div className="flex flex-1 flex-col gap-[calc(20*var(--fx))]">
        {tiles.map((t) => (
          <div
            key={t.label}
            className="flex min-h-[calc(208*var(--fx))] flex-1 flex-col justify-between gap-[calc(24*var(--fx))] rounded-[calc(20*var(--fx))] border border-[#eee] bg-white p-[calc(20*var(--fx))]"
          >
            <p className="text-[14px] font-semibold leading-6 text-[#778491]">{t.label}</p>
            <div className="text-[#1d2826]">
              <p className={AMOUNT_48}>{t.amount}</p>
              <p className="text-[16px] font-semibold leading-8">{t.note}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EquitySection() {
  const sources = QUICK_ANSWERS.home.sources ?? [];
  return (
    <section
      id="quick-answer"
      className={`bg-white py-[calc(60*var(--fx))] ${GUTTER}`}
      aria-labelledby="quick-answer-heading"
      data-testid="section-quick-answer"
    >
      <div className={`${COLUMN} flex flex-col gap-[calc(60*var(--fx))]`}>
        <SectionIntro
          id="quick-answer-heading"
          titleClassName="max-w-[calc(1114*var(--fx))] text-[#1d2826] ![text-wrap:wrap]"
          title="What tech professionals need to know about equity taxes"
        >
          <p className={`${BODY} text-[#1d2826]`}>
            Lesser Tax helps tech professionals navigate complex tax situations, from RSUs and ISOs to ESPPs,
            retirement accounts and international income. Our CPAs and Enrolled Agents prepare and review your
            federal and state returns, with proactive, year-round tax planning. Plans start at{" "}
            <span className="text-[#059669]">$99/year,</span> with a flat fee agreed upfront.
          </p>
        </SectionIntro>

        <div className="grid grid-cols-1 overflow-hidden rounded-[calc(32*var(--fx))] border border-[#eee] lg:grid-cols-[577fr_604fr_499fr]">
          <RsuCard />
          <EsppCard />
          <RothCard />
        </div>

        <div className="flex flex-col gap-x-[calc(20*var(--fx))] gap-y-3 text-[16px] leading-7 lg:flex-row lg:items-start lg:justify-between">
          <p className="flex flex-col gap-x-[calc(20*var(--fx))] gap-y-3 sm:flex-row sm:flex-wrap sm:items-center">
            <span className="font-extrabold text-black">Official sources:</span>
            <span className="flex flex-wrap items-center gap-x-[calc(20*var(--fx))] gap-y-2">
              {sources.map((s) => (
                <a
                  key={s.href}
                  href={s.href}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-2 font-semibold text-[#257cc9] hover:underline"
                >
                  {s.label}
                  <img src={`${IMG}/open-in-new.svg`} alt="" width={24} height={24} className="size-6" />
                </a>
              ))}
            </span>
          </p>
          <p className="text-[14px] text-[#778491]">
            Updated {CONTENT_UPDATED}. General information, not advice for your situation.
          </p>
        </div>
      </div>
    </section>
  );
}
