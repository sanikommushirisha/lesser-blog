import { COLUMN, GUTTER, IMG, SectionIntro } from "./home-ui";

/**
 * Today's client results. The Figma cards carry a placeholder client ("Priya
 * Ranjan, NRI from Texas", the same photo on every card); that is not shown,
 * since a named client we cannot stand behind would be an invented testimonial.
 */
const RESULTS = [
  { amount: "$17,000", label: "Tax savings", items: ["Stock option exercise timing", "Married filing separately strategy"] },
  {
    amount: "$15,000",
    label: "Tax savings",
    items: ["401(k) pre-tax contribution maximization", "HSA contribution maximization", "Pre-tax vs Roth allocation"],
  },
  {
    amount: "$25,000",
    label: "Tax savings",
    items: ["Appreciated stock donation", "Qualifying stock disposition", "Acceleration of donation strategy ahead of 2026 law change"],
  },
  { amount: "$1,200", label: "Tax savings", items: ["RSU sale timing", "Capital loss utilization", "HSA undercontribution adjustment"] },
  {
    amount: "$175,000",
    label: "Tax savings",
    items: ["Donor-advised fund contribution", "ISO exercise timing optimization", "High-income year timing strategy"],
  },
  { amount: "$15,000", label: "Found deductions", items: ["State-specific 529 treatment", "Dependent care contributions"] },
  {
    amount: "$35,000",
    label: "AMT reduction",
    items: ["Marriage filing and dual state residency strategy", "ISO/NSO exercise timing", "Backdoor Roth conversion"],
  },
];

/** Figma "Frame 36" (247:497859): left-aligned intro, a gold stat card, a row of result cards that scrolls sideways. */
export function SavingsSection() {
  return (
    <section
      className={`relative overflow-hidden bg-white py-[60px] ${GUTTER}`}
      aria-labelledby="savings-heading"
      data-testid="section-savings"
    >
      <img
        src={`${IMG}/savings-ellipse.svg`}
        alt=""
        aria-hidden="true"
        width={402}
        height={402}
        className="pointer-events-none absolute right-[-95px] top-[-46px] hidden size-[402px] lg:block"
      />
      <div className={`${COLUMN} relative flex flex-col gap-[60px]`}>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <SectionIntro
            id="savings-heading"
            align="left"
            title={
              <>
                Your tax situation isn&apos;t simple. <br className="hidden xl:block" />
                We decode what others miss.
              </>
            }
          >
            <p className="max-w-[988px] text-[#1d2826]">
              Lesser combines tax expertise from Big Four and elite firms with a fully integrated, AI-powered
              platform. The result: precise returns, proactive planning, and complete visibility. We handle the
              complexity so you don&apos;t have to.
            </p>
          </SectionIntro>
          <div className="w-fit shrink-0 rounded-[12px] bg-[#ffd979] px-5 py-3 text-[#493a15] shadow-[0_17px_18px_rgba(20,48,33,0.14)] lg:mr-[38px] lg:mt-[166px]">
            <p className="text-[12px] font-extrabold leading-5">Tax savings for 5 of the clients below</p>
            <p className="text-[clamp(36px,2.5vw,48px)] font-extrabold leading-[1.6] tracking-[-0.03em]">$233,200</p>
          </div>
        </div>
      </div>

      <div className={`${COLUMN} relative mt-[60px]`}>
      <ul
        className="-mx-5 flex snap-x gap-10 overflow-x-auto px-5 pb-4 [scrollbar-width:thin] sm:mx-0 sm:px-0"
        aria-label="Client results"
      >
        {RESULTS.map((r, i) => (
          <li
            key={i}
            className="flex w-[348px] shrink-0 snap-start flex-col overflow-hidden rounded-[20px] border border-[#eee] bg-[#fafafa] lg:w-[420px]"
          >
            <p className="flex items-baseline gap-2 border-b-2 border-dashed border-[#eee] p-8 text-[#059669]">
              <span className="text-[clamp(40px,2.5vw,48px)] font-extrabold leading-[1.6] tracking-[-0.03em]">{r.amount}</span>
              <span className="text-[14px] font-extrabold leading-6">/{r.label}</span>
            </p>
            <div className="flex flex-col gap-8 p-8">
              <p className="text-[14px] font-semibold leading-6 text-[#778491]">Strategies applied</p>
              <ul className="flex flex-col gap-8">
                {r.items.map((t) => (
                  <li key={t} className="flex items-center gap-3 text-[16px] font-semibold leading-8 text-[#1d2826]">
                    <img src={`${IMG}/check-decagram.svg`} alt="" width={24} height={24} className="size-6 shrink-0" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
      </div>
    </section>
  );
}
