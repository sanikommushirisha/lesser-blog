import { COLUMN, GUTTER, H3_32, IMG, PRICE_60, SectionIntro } from "./home-ui";

/**
 * The plans and their features are today's (the Figma cards repeat the
 * Essential subtitle on Premium and list both support levels on Essential,
 * which are placeholders); the layout and the "Everything in ..." first line
 * are the design's.
 */
const PLANS = [
  {
    name: "Essential package",
    price: 99,
    subtitle: "Ideal for W-2 employees with straightforward tax needs",
    features: [
      "Federal & State Filing",
      "W-2 & Bank Interest",
      "Annual CPA Check-in",
      "Basic Deductions Review",
      "Standard Support",
    ],
  },
  {
    name: "Premium package",
    price: 399,
    featured: true,
    subtitle: "Tech professionals with equity compensation & complex income",
    features: [
      "Everything in essential",
      "RSU / ISO / NSO Planning",
      "Semi-Annual CPA Check-ins",
      "Foreign Reporting (FBAR / FATCA)",
      "Home Mortgage Optimization",
      "Priority Support",
    ],
  },
  {
    name: "Private Client",
    price: 999,
    subtitle: "Founders, investors & business owners who need proactive strategy",
    features: [
      "Everything in premium",
      "Quarterly CPA Strategy Calls",
      "Business & Rental Income",
      "Trust & Estate Planning",
      "Advanced Tax Strategies",
      "Dedicated Account Manager",
    ],
  },
];

/** Figma "Frame 31" (247:497696): three plan cards, the middle one raised and teal. */
export function PricingSection() {
  return (
    <section
      id="pricing"
      className={`bg-white pb-[calc(60*var(--fx))] pt-[clamp(80px,6.25vw,120px)] ${GUTTER}`}
      aria-labelledby="pricing-heading"
      data-testid="section-pricing"
    >
      <div className={`${COLUMN} flex flex-col gap-[calc(60*var(--fx))]`}>
        <SectionIntro
          id="pricing-heading"
          titleClassName="text-black"
          title={
            <>
              Everything included. <span className="text-[#28a291]">One flat fee.</span>
            </>
          }
        >
          <p className="text-black">
            Annual tax preparation and filing, year-round planning, and equity advisory, all included in
            your personalized plan. No hourly billing. No surprise charges.
          </p>
        </SectionIntro>

        <div className="grid grid-cols-1 items-start gap-[calc(40*var(--fx))] lg:grid-cols-3">
          {PLANS.map((p) => {
            const teal = !!p.featured;
            return (
              <div
                key={p.name}
                className={`flex flex-col gap-[calc(32*var(--fx))] rounded-[calc(20*var(--fx))] p-[calc(32*var(--fx))] ${
                  teal
                    ? "bg-[#07695c] text-white shadow-[4px_4px_30px_rgba(0,0,0,0.2)]"
                    : "border border-[#eee] bg-white text-[#1d2826] shadow-[4px_4px_30px_rgba(0,0,0,0.05)] lg:mt-[calc(60*var(--fx))]"
                }`}
                data-testid={`card-plan-${p.price}`}
              >
                <div className="flex flex-col gap-[calc(20*var(--fx))]">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className={`${H3_32} ${teal ? "text-white" : "text-[#1d2826]"}`}>{p.name}</h3>
                    {teal && (
                      <span className="shrink-0 rounded-[calc(99*var(--fx))] bg-[#ffd979] px-[calc(20*var(--fx))] py-1 text-[14px] font-extrabold leading-6 text-[#1d2826]">
                        Most popular
                      </span>
                    )}
                  </div>
                  <p className={`text-[16px] font-semibold leading-8 ${teal ? "text-white" : "text-[#6b7280]"}`}>
                    {p.subtitle}
                  </p>
                </div>
                <p className="flex items-center gap-2">
                  <span className={PRICE_60}>
                    ${p.price}
                  </span>
                  <span className="text-[length:max(16px,calc(20*var(--fx)))] font-semibold leading-9">/yr</span>
                </p>
                <ul className="flex flex-col gap-[calc(32*var(--fx))]">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-[16px] font-semibold leading-8">
                      <img
                        src={`${IMG}/${teal ? "check-circle-on-teal" : "check-circle-green"}.svg`}
                        alt=""
                        width={24}
                        height={24}
                        className="size-6 shrink-0"
                      />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
