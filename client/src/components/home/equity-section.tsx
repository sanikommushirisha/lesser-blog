import { CONTENT_UPDATED } from "@/components/quick-answer";
import { QUICK_ANSWERS } from "@/components/quick-answers";
import { AMOUNT_48, BODY, COLUMN, GUTTER, H3_32, IMG, SectionIntro } from "./home-ui";

/**
 * Figma "Frame 142" (728:281087): the home page's answer-first block (what
 * search engines and AI answers quote): RSUs across the top, ESPP and Backdoor
 * Roth IRA below. Figures and sources are the ones in QUICK_ANSWERS.home.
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
    <h3 className={`flex items-center gap-[calc(20*var(--fx))] text-[#1d2826] ${H3_32}`}>
      <img src={`${IMG}/bar-chart.svg`} alt="" width={24} height={24} className="size-6 shrink-0" />
      {children}
    </h3>
  );
}

const CARD = "flex flex-col gap-[calc(32*var(--fx))] bg-white p-[max(16px,calc(24*var(--fx)))] lg:gap-[calc(12*var(--fx))] lg:p-[max(12px,calc(20*var(--fx)))]";
const MINT = "rounded-[calc(20*var(--fx))] border border-[#eee] bg-[#edfff5] p-[max(16px,calc(24*var(--fx)))]";

function RsuCard() {
  return (
    <div className={`${CARD} border-b border-[#eee] lg:border-b-0 lg:border-r`}>
      <CardTitle>RSU Taxes: From Vesting to Sale</CardTitle>
      <ol className="grid grid-cols-1 gap-[calc(32*var(--fx))] rounded-[calc(12*var(--fx))] bg-[#faece7] p-[max(16px,calc(24*var(--fx)))] md:grid-cols-3 lg:flex-1 lg:grid-cols-1 lg:gap-[calc(20*var(--fx))] lg:p-[calc(16*var(--fx))]">
        {RSU_STEPS.map((s, i) => (
          <li key={s.title} className="flex flex-col gap-[calc(20*var(--fx))] rounded-[calc(12*var(--fx))] bg-white p-[max(16px,calc(24*var(--fx)))] text-[#1d2826] lg:flex-row lg:items-center lg:gap-[calc(14*var(--fx))] lg:p-[max(10px,calc(14*var(--fx)))]">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-[99px] bg-[#dc2828] text-[12px] font-extrabold text-white"
            >
              {i + 1}
            </span>
            <div className="flex flex-col gap-2">
              <p className="text-[length:max(16px,calc(20*var(--fx)))] font-extrabold leading-9">{s.title}</p>
              <p className="text-[16px] font-medium leading-8">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function ClockPill({ children }: { children: string }) {
  return <p className="w-fit rounded-[99px] bg-[#07695c] px-[max(12px,calc(20*var(--fx)))] py-1 text-[14px] font-semibold leading-6 text-white">{children}</p>;
}

function EsppCard() {
  const stops = [
    { title: "Offering", align: "text-left" },
    { title: "Purchase", align: "text-center" },
    { title: "Qualifying sale", align: "text-right" },
  ];
  return (
    <div className={`${CARD} border-b border-[#eee] lg:border-b-0 lg:border-r`}>
      <div className="flex flex-col gap-2">
        <CardTitle>ESPP</CardTitle>
        <p className="text-[16px] font-medium leading-8 text-[#1d2826]">{fact("ESPP")}</p>
      </div>
      {/* Clock 1 runs from offering to the qualifying sale, clock 2 from purchase. */}
      <figure className={`flex flex-1 flex-col justify-center gap-[calc(32*var(--fx))] ${MINT} lg:gap-[calc(10*var(--fx))] lg:p-[max(12px,calc(16*var(--fx)))]`}>
        <figcaption className="sr-only">Two clocks must clear</figcaption>
        <div className="flex flex-col gap-4 lg:gap-1">
          <ClockPill>Clock 1: ≥ 2 years from offering date</ClockPill>
          <span aria-hidden="true" className="h-[18px] border-x border-t border-dashed border-[#778491]" />
        </div>
        <div>
          <div aria-hidden="true" className="relative flex h-[22px] items-center justify-between">
            <span className="absolute inset-x-[11px] border-t-2 border-dotted border-[#059669]" />
            <span className="relative size-[22px] rounded-full border-2 border-[#059669] bg-white" />
            <span className="relative size-[22px] rounded-full border-2 border-[#059669] bg-white" />
            <span className="relative size-[22px] rounded-full border-[6px] border-[#059669] bg-white" />
          </div>
          <ol className="mt-[calc(32*var(--fx))] grid lg:mt-[calc(8*var(--fx))] grid-cols-3 gap-2">
            {stops.map((s) => (
              <li key={s.title} className={s.align}>
                <p className="text-[16px] font-bold leading-8 text-[#1d2826]">{s.title}</p>
                <p className="text-[14px] font-semibold leading-6 text-[#778491]">date</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="flex flex-col items-end gap-4 lg:gap-1">
          <span aria-hidden="true" className="ml-auto h-[18px] w-1/2 border-x border-b border-dashed border-[#778491]" />
          <ClockPill>Clock 2: ≥ 1 year from purchase date</ClockPill>
        </div>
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
    <div className={CARD}>
      <div className="flex flex-col gap-2">
        <CardTitle>Backdoor Roth IRA</CardTitle>
        <p className="text-[16px] font-medium leading-8 text-[#1d2826]">{fact("Backdoor Roth IRA")}</p>
      </div>
      <div className="flex flex-1 flex-col gap-[calc(32*var(--fx))] sm:flex-row">
        {tiles.map((t) => (
          <div
            key={t.label}
            className={`flex min-h-[240px] lg:min-h-0 flex-1 flex-col justify-between gap-[calc(24*var(--fx))] ${MINT}`}
          >
            <p className="text-[14px] font-semibold leading-6 text-[#778491]">{t.label}</p>
            <div className="flex flex-col gap-[calc(20*var(--fx))] lg:gap-0">
              <p className={`${AMOUNT_48} text-[#07695c]`}>{t.amount}</p>
              <p className="text-[16px] font-semibold leading-8 text-[#778491]">{t.note}</p>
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
          titleClassName="max-w-[calc(1114*var(--fx))] lg:max-w-none text-[#1d2826] ![text-wrap:wrap]"
          title="What tech professionals need to know about equity taxes"
        >
          <p className={`${BODY} text-[#1d2826]`}>
            Lesser Tax helps tech professionals navigate complex tax situations, from RSUs and ISOs to ESPPs,
            retirement accounts and international income. Our CPAs and Enrolled Agents prepare and review your
            federal and state returns, with proactive, year-round tax planning. Plans start at{" "}
            <span className="font-bold text-[#059669]">$99/year,</span> with a flat fee agreed upfront.
          </p>
        </SectionIntro>

        <div className="overflow-hidden rounded-[calc(32*var(--fx))] border border-[#eee]">
          <div className="grid grid-cols-1 lg:grid-cols-3">
            <RsuCard />
            <EsppCard />
            <RothCard />
          </div>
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
