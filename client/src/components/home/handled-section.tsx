import { BODY, COLUMN, GUTTER, H3_48, IMG, SectionIntro } from "./home-ui";

const PANELS = [
  {
    tab: "Connect your finances",
    title: "Tax prep without the busywork.",
    body: "Connect your financial accounts to share data automatically. Answer a few questions and upload any remaining documents. Everything comes together in one place, with a clear view of your progress.",
    img: "handled-v2-1",
    width: 3360,
    alt: "Connected accounts, then the tax questionnaire, then documents with one remaining",
  },
  {
    tab: "Find every opportunity to save",
    title: "AI-powered insights. Human tax expertise.",
    body: "Our AI scans your financial information for thousands of potential issues, deductions and credits. Your CPA reviews the findings to identify opportunities and build a tax strategy around your situation.",
    img: "handled-v2-2",
    width: 1620,
    alt: "An AI overview showing tax savings, passed to a CPA who creates the tax strategy",
  },
  {
    tab: "Your CPA, always within reach",
    title: "Transparency with real human support.",
    body: "Your dedicated CPA reviews your return, answers your questions and handles filing. Track your return status, see upcoming steps and message your CPA directly, all from one portal. Your relationship continues long after filing with year-round tax planning.",
    img: "handled-v2-3",
    width: 1620,
    alt: "A chat with a dedicated tax professional about the return and filing status",
  },
];

/**
 * Figma "Frame 177" (728:280995). From 1024px the three panels sit side by side so
 * the section fits one screen; they and phones use the closer phone-frame art.
 */
export function HandledSection() {
  return (
    <section
      className={`bg-white pb-[clamp(60px,6.25vw,120px)] pt-[calc(60*var(--fx))] ${GUTTER}`}
      aria-labelledby="handled-heading"
      data-testid="section-handled"
    >
      <div className={`${COLUMN} flex flex-col gap-[calc(60*var(--fx))]`}>
        <SectionIntro id="handled-heading" title="Your taxes, handled from start to finish.">
          <p className="text-[#1d2826]">
            One portal. One dedicated team. Everything handled. From organizing your finances to filing
            your returns and planning ahead, your tax team keeps everything moving.
          </p>
        </SectionIntro>

        <div className="grid grid-cols-1 gap-[calc(60*var(--fx))] md:grid-cols-2 lg:grid-cols-3 lg:!gap-[calc(40*var(--fx))]">
          {PANELS.map((p, i) => (
            <div
              key={p.tab}
              className={`flex flex-col gap-[calc(32*var(--fx))] ${i === 0 ? "md:col-span-2 lg:col-span-1" : ""} lg:!gap-[calc(20*var(--fx))]`}
              data-testid={`panel-handled-${i}`}
            >
              <picture>
                <source media="(max-width: 767px), (min-width: 1024px)" srcSet={`${IMG}/${p.img}-phone.webp`} width={1200} height={900} />
                <img
                  src={`${IMG}/${p.img}.webp`}
                  alt={p.alt}
                  width={p.width}
                  height={1466}
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-full lg:mx-auto lg:w-[min(100%,42.6vh)]"
                />
              </picture>
              <div className="flex flex-col gap-[calc(12*var(--fx))] text-[#1d2826]">
                <p className="text-[16px] font-extrabold leading-8 text-[#28a291]">
                  {i + 1}. {p.tab}
                </p>
                <h3 className={H3_48}>{p.title}</h3>
                <p className={BODY}>
                  {p.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
