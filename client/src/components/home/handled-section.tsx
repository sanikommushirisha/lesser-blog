import { useRef, useState } from "react";
import { BODY, COLUMN, GUTTER, H3_48, IMG, SectionIntro } from "./home-ui";

const PANELS = [
  {
    tab: "Connect your finances",
    title: "Tax prep without the busywork.",
    body: "Connect your financial accounts to share data automatically. Answer a few questions and upload any remaining documents. Everything comes together in one place, with a clear view of your progress.",
    img: "handled-1.webp",
    alt: "Lesser portal showing connected payroll, brokerage, equity and bank accounts feeding a 2026 return that is 72% done",
  },
  {
    tab: "Find every opportunity to save",
    title: "AI-powered insights. Human tax expertise.",
    body: "Our AI scans your financial information for thousands of potential issues, deductions and credits. Your CPA reviews the findings to identify opportunities and build a tax strategy around your situation.",
    img: "handled-2.webp",
    alt: "Lesser AI scan with three findings sent to a CPA, who turns them into a 2026 tax strategy worth $6,930 in estimated savings",
  },
  {
    tab: "Your CPA, always within reach",
    title: "Transparency with real human support.",
    body: "Your dedicated CPA reviews your return, answers your questions and handles filing. Track your return status, see upcoming steps and message your CPA directly, all from one portal. Your relationship continues long after filing with year-round tax planning.",
    img: "handled-3.webp",
    alt: "Return status ready for e-signature beside a chat with the client's dedicated CPA and a year-round planning calendar",
  },
];

/**
 * Figma "Frame 146" (247:497622): three tabs over a sliding track of panels.
 * Every panel is always in the HTML (crawlers and the prerender see all
 * three); on desktop the track slides to the chosen tab, on phones the panels
 * stack as in the phone frame and a tab scrolls to its panel.
 */
export function HandledSection() {
  const [active, setActive] = useState(0);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);

  const choose = (i: number) => {
    setActive(i);
    if (window.matchMedia("(max-width: 1023px)").matches) {
      panelRefs.current[i]?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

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

        <div className="flex flex-col gap-[calc(32*var(--fx))]">
          <div
            role="tablist"
            aria-label="How Lesser handles your taxes"
            className="-mx-[calc(20*var(--fx))] flex gap-3 overflow-x-auto px-[calc(20*var(--fx))] [scrollbar-width:none] sm:mx-0 sm:px-0 lg:gap-[calc(20*var(--fx))] lg:overflow-visible lg:rounded-[calc(99*var(--fx))] lg:bg-[#fafafa] lg:p-3"
          >
            {PANELS.map((p, i) => {
              const on = i === active;
              return (
                <button
                  key={p.tab}
                  type="button"
                  role="tab"
                  id={`handled-tab-${i}`}
                  aria-selected={on}
                  aria-controls={`handled-panel-${i}`}
                  onClick={() => choose(i)}
                  className={`shrink-0 whitespace-nowrap rounded-[calc(99*var(--fx))] px-[calc(32*var(--fx))] py-4 text-[14px] leading-6 transition-colors lg:flex-1 ${
                    on
                      ? "bg-[#07695c] font-extrabold text-white"
                      : "bg-[#fafafa] font-semibold text-black hover:bg-[#f0f0f0] lg:bg-transparent"
                  }`}
                  data-testid={`tab-handled-${i}`}
                >
                  {p.tab}
                </button>
              );
            })}
          </div>

          <div className="lg:overflow-hidden">
            <div
              className="flex flex-col gap-[calc(60*var(--fx))] lg:flex-row lg:transition-transform lg:duration-700 lg:[transition-timing-function:cubic-bezier(0.16,1,0.3,1)] lg:[transform:translateX(var(--handled-x))]"
              style={{ ["--handled-x" as string]: `calc(${active} * (-100% - 60px))` }}
            >
              {PANELS.map((p, i) => (
                <div
                  key={p.tab}
                  ref={(el) => {
                    panelRefs.current[i] = el;
                  }}
                  id={`handled-panel-${i}`}
                  role="tabpanel"
                  aria-labelledby={`handled-tab-${i}`}
                  className="flex w-full shrink-0 scroll-mt-[max(68px,calc(96*var(--fx)))] flex-col gap-[calc(32*var(--fx))]"
                  data-testid={`panel-handled-${i}`}
                >
                  <div className="flex h-[calc(300*var(--fx))] items-center justify-center overflow-hidden rounded-[calc(20*var(--fx))] bg-gradient-to-b from-[#dfffed] to-white px-[calc(32*var(--fx))] py-[calc(42*var(--fx))] sm:h-[calc(460*var(--fx))] lg:h-[clamp(460px,38.2vw,733px)] lg:py-[calc(60*var(--fx))]">
                    <img
                      src={`${IMG}/${p.img}`}
                      alt={p.alt}
                      width={1600}
                      height={1024}
                      loading="lazy"
                      decoding="async"
                      className="h-auto max-h-full w-auto max-w-full"
                    />
                  </div>
                  <div className="flex flex-col gap-[calc(20*var(--fx))] text-[#1d2826]">
                    <p className="text-[16px] font-extrabold leading-8 text-[#02c2a9]">
                      {i + 1}. {p.tab}
                    </p>
                    <h3 className={H3_48}>{p.title}</h3>
                    <p className={BODY}>{p.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
