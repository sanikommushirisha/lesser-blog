import { useEffect } from "react";
import { MdBolt, MdCancel, MdCheckCircle, MdInfo, MdPayments, MdWork } from "react-icons/md";
import SharedNavbar from "@/components/shared-navbar";
import { FaqSection } from "@/components/home/faq-section";
import { FilingDeadlinePanel } from "@/components/home/filing-deadline-panel";
import { HomeFooter } from "@/components/home/home-footer";
import { COLUMN, DISPLAY, GUTTER, H1, H3_48, SectionIntro, SIGNUP_URL, TalkToExpertButton } from "@/components/home/home-ui";
import "./nextdoor.css";

const ASSETS = "/images/nextdoor";
const SECTION_PAD = "pt-[clamp(80px,27.27vw,120px)] sm:py-[clamp(44px,3.125vw,60px)]";
const BODY = "text-lg font-medium leading-9";
const CARD = "rounded-[32px] border border-[#eee] bg-white p-[clamp(20px,7.27vw,32px)] shadow-[4px_4px_40px_rgba(0,0,0,0.045)]";
const CARD_ICON = "grid size-[clamp(52px,4.167vw,80px)] shrink-0 place-items-center rounded-[20px]";
const CARD_TITLE = `${DISPLAY} text-[clamp(25px,1.667vw,32px)] leading-[1.5] text-black`;

const compensation = [
  { title: "Base salary", detail: "W-2 reporting" },
  { title: "RSU vesting", detail: "Quarterly events" },
  { title: "ESPP", detail: "Discount taxation" },
  { title: "Bonuses", detail: "Plus deferred comp" },
  { title: "Brokerage gains", detail: "From stock sales" },
  { title: "Crypto, foreign", detail: "Possible accounts" },
];

const risks = [
  "Too much net worth in one stock",
  "Unnecessary taxes on RSU vesting",
  "Missed capital gains optimization",
  "No year-round equity planning",
];

const strategySteps = [
  { title: "Map exposure", detail: "Your real after-tax picture" },
  { title: "Diversify smartly", detail: "Reduce single-stock risk" },
  { title: "Time the gains", detail: "Optimize across events" },
  { title: "Plan year-round", detail: "An equity tax roadmap" },
];

const outcomes = [
  "Lower effective tax rate on equity",
  "Strategic timing of sales and vesting",
  "Multi-state filing handled correctly",
  "IRS-compliant filings, peace of mind",
];

const equityStrategies = [
  {
    title: "Diversify Without a Giant Tax Bill",
    description: "Use Exchange Funds to reduce single-stock concentration while deferring capital gains taxes. Rebalance intelligently, without triggering a massive tax event.",
  },
  {
    title: "Sell During Blackout Periods, Legally",
    description: "Set up 10b5-1 trading plans to automate stock sales, even during restricted windows. Execute diversification on your schedule, not the company's.",
  },
  {
    title: "Optimize Large Capital Gains",
    description: "Use strategic timing and tools like CRTs (Charitable Remainder Trusts) to reduce the tax impact of major liquidity events. Keep more of what you earn.",
  },
  {
    title: "RSU & ESPP Expertise",
    description: "We reconcile W-2 and 1099-B reporting, prevent double taxation, optimize tax lots grant-by-grant, and handle ESPP lookback calculations. Every vest is accounted for correctly.",
  },
  {
    title: "Multi-State Filing",
    description: "Moved mid-year? Working remotely? We allocate income accurately across states, avoiding costly overpayments or compliance risks.",
  },
  {
    title: "Foreign Reporting & Cross-Border Compliance",
    description: "From FBAR to FATCA to foreign investments, we ensure proper disclosures and minimize risk. Stay compliant across jurisdictions.",
  },
];

const howItWorksSteps = [
  {
    title: "Share your returns and equity details",
    desc: "Upload your prior tax return and equity statements. We'll parse your documents and start analyzing your compensation structure.",
    illustrationAlt: "Example of a compensation breakdown from uploaded tax, RSU, and ESPP documents",
  },
  {
    title: "Receive a personalized tax plan",
    desc: "We analyze your RSUs, ESPP, capital gains, and multi-state exposure, then deliver a plan tailored to your situation.",
    illustrationAlt: "Example tax plan with four actions and estimated savings",
  },
  {
    title: "Expert execution and year-round support",
    desc: "Your CPA implements the strategy, files your returns, and stays available year-round for ongoing planning and questions.",
    illustrationAlt: "Example annual timeline for filing, withholding adjustments, and equity reviews",
  },
];

function HeroSection() {
  return (
    <section className="nextdoor-hero relative isolate grid place-items-center overflow-hidden bg-[#25312f] text-center" aria-labelledby="nextdoor-heading" data-testid="section-nextdoor-hero">
      <img
        src={`${ASSETS}/hero.webp`}
        alt=""
        width={2560}
        height={1588}
        {...{ fetchpriority: "high" }}
        className="nextdoor-hero-photo absolute inset-0 -z-20 size-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-black/45 lg:bg-black/50" aria-hidden="true" />
      <div className={`nextdoor-hero-content ${GUTTER} flex w-full max-w-[1680px] flex-col items-center gap-8 py-24 text-white`}>
        <h1 id="nextdoor-heading" className={`${H1} max-w-[1250px] text-white`} data-testid="text-nextdoor-hero-heading">
          Tax Filing &amp; Planning for <span className="nextdoor-hero-emphasis text-[#00ffdd]">Nextdoor Employees</span>
        </h1>
        <p className={`max-w-[880px] ${BODY}`} data-testid="text-nextdoor-hero-subheading">
          Reduce taxes on your salary, RSUs, and capital gains, with proactive planning and expert execution.
        </p>
        <TalkToExpertButton className="mt-[28px]" testId="button-hero-cta" />
      </div>
    </section>
  );
}

function CompensationSection() {
  return (
    <section className={`${GUTTER} ${SECTION_PAD}`} aria-labelledby="nextdoor-compensation-heading" data-testid="section-compensation">
      <div className={`${COLUMN} flex flex-col gap-[60px]`}>
        <SectionIntro id="nextdoor-compensation-heading" title="Your Income Isn't Just a Paycheck.">
          <p className={BODY}>At Nextdoor, your compensation is complex. We built our practice to handle every piece of it.</p>
        </SectionIntro>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <article className={`${CARD} flex flex-col gap-8 xl:min-h-[538px]`}>
            <div className="nextdoor-card-heading">
              <span className={`${CARD_ICON} bg-[#ecfffc] text-[#28a291]`}><MdWork className="size-8" aria-hidden="true" /></span>
              <div>
                <h3 className={CARD_TITLE}>Your Compensation Package</h3>
                <p className={BODY}>Multiple income streams require specialized handling</p>
              </div>
            </div>
            <ul className="grid flex-1 grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {compensation.map(({ title, detail }) => (
                <li key={title} className="flex min-h-[180px] flex-col justify-center gap-2 rounded-[20px] bg-[#fafafa] p-5 first:min-h-[212px] sm:min-h-0 sm:first:min-h-0 xl:min-h-[159px] xl:first:min-h-[159px]">
                  <MdPayments className="size-6 text-[#28a291]" aria-hidden="true" />
                  <span className="text-[clamp(16px,1.04vw,20px)] font-extrabold leading-7 text-black">{title}</span>
                  <span className="text-base font-bold leading-8 text-black">
                    {title === "Base salary" ? <>W-2<br />reporting</> : detail}
                  </span>
                </li>
              ))}
            </ul>
          </article>

          <article className={`${CARD} flex flex-col gap-8`}>
            <div className="nextdoor-card-heading">
              <span className={`${CARD_ICON} bg-[#fff3f3] text-[#ef4444]`}><MdInfo className="size-8" aria-hidden="true" /></span>
              <div>
                <h3 className={CARD_TITLE}>Your biggest risk</h3>
                <p className={BODY}>Concentration and tax inefficiency</p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-sm font-bold text-[#687783]">Your net worth</p>
              <div className="flex h-3 gap-1" aria-hidden="true">
                <span className="flex-[67] rounded-full bg-[#28a291]" />
                <span className="flex-[24] rounded-full bg-[#98cfc7]" />
                <span className="flex-[9] rounded-full bg-[#d5ece9]" />
              </div>
              <p className="text-base font-bold text-[#cc3036]">One stock: most of your net worth</p>
            </div>
            <ul className="flex flex-1 flex-col justify-between gap-5">
              {risks.map((risk) => (
                <li key={risk} className="flex items-center gap-2 text-base font-extrabold leading-8 text-black">
                  <MdCancel className="size-7 shrink-0 text-[#ef4444]" aria-hidden="true" />
                  {risk}
                </li>
              ))}
            </ul>
          </article>

          <article className={`${CARD} flex flex-col gap-[clamp(24px,2.5vw,48px)] xl:min-h-[422px]`}>
            <div className="nextdoor-card-heading">
              <span className={`${CARD_ICON} bg-[#ecfffc] text-[#28a291]`}><MdBolt className="size-8" aria-hidden="true" /></span>
              <div>
                <h3 className={CARD_TITLE}>What we do about it</h3>
                <p className={BODY}>Proactive, equity-aware tax strategy</p>
              </div>
            </div>
            <ol className="nextdoor-strategy relative grid grid-cols-1 sm:grid-cols-4 sm:gap-2">
              {strategySteps.map(({ title, detail }, index) => (
                <li key={title} className="relative flex flex-col items-center gap-5 text-center">
                  <span aria-hidden="true" className={`grid size-[60px] shrink-0 place-items-center rounded-full text-[14px] font-extrabold sm:size-[clamp(42px,3.125vw,60px)] ${index === 0 ? "bg-[#07695c] text-white" : "bg-[#ecfffc] text-[#07695c]"}`}>{index + 1}</span>
                  <div className="flex flex-col gap-1 sm:gap-2">
                    <p className="text-base font-extrabold leading-8 text-[#1d2826]">{title}</p>
                    <p className="text-base font-semibold leading-8 text-[#687783]">{detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </article>

          <article className={`${CARD} flex flex-col gap-8 border-transparent !bg-[#07695c] text-white`}>
            <div className="nextdoor-card-heading">
              <span className={`${CARD_ICON} bg-white/10 text-white`}><MdWork className="size-8" aria-hidden="true" /></span>
              <div>
                <h3 className={`${DISPLAY} text-[clamp(25px,1.667vw,32px)] leading-[1.5] text-white`}>The Result</h3>
                <p className={BODY}>Measurable outcomes for your finances</p>
              </div>
            </div>
            <ul className="flex flex-1 flex-col justify-between gap-4">
              {outcomes.map((outcome) => (
                <li key={outcome} className="flex items-center gap-2 text-base font-semibold leading-8">
                  <MdCheckCircle className="size-6 shrink-0 text-[#00ffdd]" aria-hidden="true" />
                  {outcome}
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}

function EquityStrategiesSection() {
  return (
    <section className={`${GUTTER} ${SECTION_PAD}`} aria-labelledby="nextdoor-equity-heading" data-testid="section-equity-strategies">
      <div className={`${COLUMN} flex flex-col gap-[60px]`}>
        <SectionIntro id="nextdoor-equity-heading" title="Built for Equity-Heavy Professionals">
          <p className={BODY}>Advanced Equity Strategies</p>
        </SectionIntro>
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3">
          {equityStrategies.map(({ title, description }) => (
            <article key={title} className={`${CARD} flex flex-col gap-8 !rounded-[20px] xl:min-h-[366px]`}>
              <span className={`${CARD_ICON} bg-[#ecfffc]`}>
                <img src="/images/nris/file-check.svg" alt="" width={32} height={32} />
              </span>
              <div className="flex flex-col gap-2">
                <h3 className="text-xl font-extrabold tracking-normal text-black">{title}</h3>
                <p className={BODY}>{description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  return (
    <section className={`${GUTTER} ${SECTION_PAD}`} aria-labelledby="nextdoor-steps-heading" data-testid="section-how-it-works">
      <div className={`${COLUMN} flex flex-col gap-[60px]`}>
        <SectionIntro id="nextdoor-steps-heading" title={<>Simple. Structured. <span className="text-[#28a291]">Proactive.</span></>}>
          <p className={BODY}>From document upload to year-round advisory, we handle every step.</p>
        </SectionIntro>
        <ol className="flex flex-col gap-[60px]">
          {howItWorksSteps.map(({ title, desc, illustrationAlt }, index) => {
            const imageFirst = index % 2 === 1;
            return (
              <li key={title} className={`grid items-center gap-8 lg:gap-[clamp(48px,6.25vw,120px)] ${imageFirst ? "lg:grid-cols-[minmax(0,17fr)_minmax(0,9fr)]" : "lg:grid-cols-[minmax(0,9fr)_minmax(0,17fr)]"}`}>
                <div className={`flex flex-col items-start gap-8 ${imageFirst ? "lg:col-start-2 lg:row-start-1" : ""}`}>
                  <span aria-hidden="true" className="hidden size-[clamp(44px,3.125vw,60px)] shrink-0 place-items-center rounded-full bg-[#f6f6f6] text-base font-extrabold text-[#687783] lg:grid">{index + 1}</span>
                  <div className="flex flex-col gap-2">
                    <h3 className={`${H3_48} text-[#1d2826]`}>{title}</h3>
                    <p className={BODY}>{desc}</p>
                  </div>
                </div>
                <picture className={`order-first block lg:order-none ${imageFirst ? "lg:col-start-1 lg:row-start-1" : ""}`}>
                  <source media="(max-width: 1023px)" srcSet={`${ASSETS}/step-${index + 1}-mobile.webp`} />
                  <img
                    src={`${ASSETS}/step-${index + 1}.webp`}
                    alt={illustrationAlt}
                    width={1020}
                    height={660}
                    loading="lazy"
                    className="aspect-[4/3] w-full rounded-[20px] object-cover lg:aspect-[17/11]"
                  />
                </picture>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function DeadlineSection() {
  return (
    <section className={`${GUTTER} ${SECTION_PAD} max-sm:pb-[120px]`} aria-labelledby="nextdoor-deadline-heading" data-testid="section-nextdoor-cta">
      <FilingDeadlinePanel headingId="nextdoor-deadline-heading" buttonTestId="button-cta-final" />
    </section>
  );
}

export default function NextdoorPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="nextdoor-page min-h-screen bg-white text-[#1d2826]">
      <SharedNavbar
        variant="individual"
        sourcePage="/offers/nextdoor"
        appearance="figma-on-dark"
        cta={{ label: "Get started", href: SIGNUP_URL }}
        containerClassName={`mx-auto w-full max-w-[1920px] ${GUTTER}`}
        mobilePanelClassName="mx-5 sm:mx-8"
      />
      <main>
        <HeroSection />
        <CompensationSection />
        <EquityStrategiesSection />
        <HowItWorksSection />
        <div className="hidden sm:block">
          <FaqSection />
        </div>
        <DeadlineSection />
      </main>
      <HomeFooter stackOnMobile />
    </div>
  );
}
