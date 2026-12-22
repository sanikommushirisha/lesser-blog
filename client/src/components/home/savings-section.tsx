import { AMOUNT_48, COLUMN, GUTTER, IMG, SectionIntro } from "./home-ui";

/** Today's client results. The Figma cards repeat a placeholder client, which is not shown. */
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

/** Stock cut-outs from the Figma cards. They are decoration, not the clients. */
const CARDS = RESULTS.slice(0, 3).map((r, i) => ({ ...r, photo: `client-photo-${[2, 1, 3][i]}.webp` }));

const PAD = "p-[max(16px,calc(24*var(--fx)))]";

/** Figma "Frame 178" (728:281232): intro and three result cards with tilted photos. */
export function SavingsSection() {
  return (
    <section
      className={`bg-white py-[calc(60*var(--fx))] ${GUTTER}`}
      aria-labelledby="savings-heading"
      data-testid="section-savings"
    >
      <div className={`${COLUMN} flex flex-col items-center gap-[calc(60*var(--fx))]`}>
        <SectionIntro
          id="savings-heading"
          title={
            <>
              Your tax situation isn’t simple. <br />
              We decode what others miss.
            </>
          }
        >
          <p className="mx-auto max-w-[max(620px,calc(988*var(--fx)))] text-[#1d2826]">
            Lesser combines tax expertise from Big Four and elite firms with a fully integrated, AI-powered
            platform. The result: precise returns, proactive planning, and complete visibility. We handle the
            complexity so you don&apos;t have to.
          </p>
        </SectionIntro>

        <div className="w-full">
          {/* The top padding leaves room for the photos, which sit above their cards. */}
          <ul
            className="-mx-5 flex snap-x scroll-px-5 gap-10 overflow-x-auto px-5 pb-2 pt-[96px] [scrollbar-width:thin] sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-[calc(60*var(--fx))] lg:overflow-visible lg:px-0 lg:pt-[calc(96*var(--fx))]"
            aria-label="Client results"
          >
            {CARDS.map((r) => (
              <li
                key={r.photo}
                className="relative flex w-full shrink-0 snap-start flex-col rounded-[calc(12*var(--fx))] bg-[#ecfff5] sm:w-[420px] lg:w-auto"
              >
                <span
                  aria-hidden="true"
                  className="absolute right-[calc(-20*var(--fx))] top-[calc(-87*var(--fx))] rotate-[6.13deg] rounded-[calc(8*var(--fx))] border border-[#eee] bg-white px-[calc(12*var(--fx))] pb-[calc(32*var(--fx))] pt-[calc(12*var(--fx))]"
                >
                  <img
                    src={`${IMG}/${r.photo}`}
                    alt=""
                    width={360}
                    height={360}
                    loading="lazy"
                    decoding="async"
                    className="size-[calc(120*var(--fx))] rounded-[calc(8*var(--fx))]"
                  />
                </span>
                <div className={`flex flex-1 flex-col gap-[calc(32*var(--fx))] border-b border-[#eee] ${PAD}`}>
                  <p className="text-[14px] font-bold leading-6 text-[#778491]">Strategies applied</p>
                  <ul className="flex flex-col gap-[calc(20*var(--fx))]">
                    {r.items.map((t) => (
                      <li key={t} className="flex items-center gap-3 text-[16px] font-bold leading-8 text-[#1d2826]">
                        <img src={`${IMG}/check-decagram.svg`} alt="" width={24} height={24} className="size-6 shrink-0" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
                {/* One row only where the longest amount fits, so the three cards always match. */}
                <div className={`flex flex-col gap-1 min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between min-[420px]:gap-3 lg:flex-col lg:items-start min-[1440px]:flex-row min-[1440px]:items-center ${PAD}`}>
                  <p className="text-[16px] font-bold leading-8 text-[#1d2826]">Client result</p>
                  <p className="flex items-center gap-2 whitespace-nowrap text-[#059669]">
                    <span className={`${AMOUNT_48} max-sm:!text-[32px]`}>{r.amount}</span>
                    <span className="text-[14px] font-bold leading-6">/{r.label}</span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
