import { useEffect } from "react";
import {
  AlarmClockCheck,
  ArrowDown,
  ArrowRight,
  Banknote,
  FileCheck,
  FileCog,
  Landmark,
  User,
  UserCheck,
  Users,
} from "lucide-react";
import SharedNavbar from "@/components/shared-navbar";
import { FaqSection } from "@/components/home/faq-section";
import { FilingDeadlinePanel } from "@/components/home/filing-deadline-panel";
import { HomeFooter } from "@/components/home/home-footer";
import { LesserVsCpaSection, type LesserVsCpaRow } from "@/components/home/lesser-vs-cpa-section";
import { OfficialSources } from "@/components/home/official-sources";
import { ReviewsSection } from "@/components/home/reviews-section";
import { COLUMN, GUTTER, H1, H2, SectionIntro, SIGNUP_URL } from "@/components/home/home-ui";
import { QUICK_ANSWERS } from "@/components/quick-answers";
import "./business.css";

/**
 * /business/realestate, rebuilt from the Figma "Lesser Tax Website" desktop
 * frame 196:194875 (built from screenshots; the phone layout follows the
 * business page). Colours, type and shared sections come from the home and
 * business pages.
 */

const ASSETS = "/images/realestate";
const BODY = "text-lg lg:text-[length:max(16px,calc(18*var(--fx)))] font-medium leading-9";
const SECTION_PAD = "py-[calc(120*var(--fx))] sm:py-[clamp(72px,6.25vw,120px)]";
const CARD = "rounded-[calc(24*var(--fx))] border border-[#eee] bg-white p-[clamp(24px,7.27vw,32px)] shadow-[4px_4px_30px_rgba(0,0,0,0.045)]";
const BODY_LINK = "underline decoration-[#28a291]/40 decoration-1 underline-offset-4 transition-colors hover:text-[#07695c]";
/** The footer's dot texture, on the teal cards. */
const DOTS = { backgroundImage: "radial-gradient(rgba(255,255,255,0.04) 2px, transparent 2px)", backgroundSize: "8px 8px" };

const features = [
  { icon: Banknote, title: "$100 Per LLC", description: "5 LLCs = $500, not $7,500." },
  { icon: FileCheck, title: "K-1s Included", description: "Partner K-1s generated automatically." },
  { icon: FileCog, title: "Form 1065", description: "Partnership returns done right." },
  { icon: Landmark, title: "Depreciation", description: "Our team handles rental depreciation." },
  { icon: UserCheck, title: "CPA-Reviewed", description: "Tax pros verify every number." },
  { icon: AlarmClockCheck, title: "24-Hour Each", description: "All entities filed fast." },
];

const comparisonData: LesserVsCpaRow[] = [
  { feature: "Price", lesser: "$100", traditional: "$1,500+" },
  { feature: "5 LLCs Total", lesser: "$500", traditional: "$7,500+" },
  { feature: "Turnaround", lesser: "24 hours", traditional: "2–4 weeks" },
  { feature: "K-1 Generation", lesser: true, traditional: false },
];

const ownership = [
  { icon: User, title: "Single-member", subtitle: "Disregarded entity", result: "Owner’s Schedule E" },
  { icon: Users, title: "Multi-member", subtitle: "Partnership taxation", result: "Form 1065 + 8825" },
];

const faqs = [
  {
    question: "Can you handle rental property depreciation?",
    answer: "Yes. Our team processes depreciation schedules and tax professionals verify the calculations. Standard rental depreciation is fully supported.",
  },
  {
    question: "What about multiple partners?",
    answer: "K-1s for all partners are generated automatically. No extra charge per partner.",
  },
  {
    question: "I have 10 LLCs. Can I file them all?",
    answer: "Yes. Each LLC is $100. File them individually or all at once. 24-hour turnaround on each.",
  },
  {
    question: "Do I really not have to pay until I see my return?",
    answer: "Correct. Upload your documents, we generate your return, you review it in our portal. Only pay $100 if you're satisfied and want to file.",
  },
  {
    question: "What documents do I need?",
    answer: "At minimum: your P&L and balance sheet for the tax year. If you have K-1s from other entities, prior year returns, or rental schedules, upload those too. Our team will extract what it needs.",
  },
  {
    question: "Is my data secure?",
    answer: "Absolutely. We use bank-level encryption and follow strict security protocols. Your financial data is never shared with third parties.",
  },
];

function HeroSection() {
  return (
    <section
      className="relative isolate flex min-h-[clamp(640px,56.25vw,1080px)] items-center justify-center overflow-hidden px-[calc(20*var(--fx))] pb-[calc(80*var(--fx))] pt-[calc(140*var(--fx))] sm:px-[calc(32*var(--fx))] lg:pb-0 lg:pt-[calc(100*var(--fx))]"
      aria-labelledby="re-hero-heading"
      data-testid="section-re-hero"
    >
      <picture className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <source media="(max-width: 1023px)" srcSet={`${ASSETS}/hero-lines-960.webp`} />
        {/* Chrome counts this as the largest paint, so it loads first. */}
        <img src={`${ASSETS}/hero-lines.webp`} alt="" width={1920} height={1014} {...{ fetchpriority: "high" }} className="size-full object-cover opacity-[0.12]" />
      </picture>
      <div className="hero-fade-up flex flex-col items-center text-center">
        <h1 id="re-hero-heading" className={`${H1} text-[#1d2826] [text-wrap:balance]`} data-testid="text-re-hero-heading">
          All Your <span className="text-[#28a291]">Rental LLC Tax Filing</span>
        </h1>
        <p className={`${BODY} mt-[calc(24*var(--fx))] max-w-[calc(800*var(--fx))] text-[#1d2826]`} data-testid="text-re-hero-subheading">
          Own 5 rental LLCs? That's $500 total with Lesser, not the $7,500 your CPA charges. Same Form 1065s. Same K-1s. CPA-reviewed. 24-hour turnaround.
        </p>
        <a
          href={SIGNUP_URL}
          className="mt-[calc(60*var(--fx))] inline-flex h-[calc(52*var(--fx))] items-center gap-3 rounded-full bg-[#07695c] px-[calc(40*var(--fx))] text-sm font-extrabold text-white transition-colors hover:bg-[#055247]"
          data-testid="button-re-hero-cta"
        >
          Start your return
          <ArrowRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

function TaxTreatmentCard() {
  return (
    <figure
      className="flex flex-col items-center rounded-[calc(32*var(--fx))] bg-[#07695c] p-[clamp(20px,5.45vw,32px)] text-center text-white"
      style={DOTS}
      aria-label="How a rental property LLC is taxed, by number of owners"
      data-testid="card-re-tax-treatment"
    >
      <span className="grid size-[calc(80*var(--fx))] place-items-center rounded-full bg-white/10">
        <Users className="size-[calc(32*var(--fx))]" aria-hidden="true" />
      </span>
      <p className="mt-[calc(32*var(--fx))] text-xl lg:text-[length:max(16px,calc(20*var(--fx)))] font-extrabold leading-9">Rental Property LLC</p>
      <p className={`mt-2 ${BODY}`}>Tax treatment depends on ownership</p>
      <ArrowDown className="my-[calc(20*var(--fx))] size-5" aria-hidden="true" />
      <div className="grid w-full gap-[calc(32*var(--fx))] sm:grid-cols-2">
        {ownership.map(({ icon: Icon, title, subtitle, result }) => (
          <div key={title} className="flex flex-col items-center rounded-[calc(24*var(--fx))] bg-white/5 px-4 py-[calc(32*var(--fx))] sm:py-[clamp(32px,2.6vw,50px)]">
            <Icon className="size-[calc(32*var(--fx))]" aria-hidden="true" />
            <p className="mt-[calc(32*var(--fx))] text-xl lg:text-[length:max(16px,calc(20*var(--fx)))] font-extrabold leading-9">{title}</p>
            <p className={`mt-2 ${BODY}`}>{subtitle}</p>
            <ArrowDown className="my-[calc(20*var(--fx))] size-5" aria-hidden="true" />
            <p className="rounded-full bg-[#ffd979] px-[calc(20*var(--fx))] py-1 text-sm font-extrabold leading-6 text-[#1d2826]">{result}</p>
          </div>
        ))}
      </div>
    </figure>
  );
}

function TaxTreatmentSection() {
  const { facts, sources } = QUICK_ANSWERS.realEstate;
  const depreciation = facts.find((fact) => fact.label === "Depreciation");
  return (
    <section className={`${GUTTER} ${SECTION_PAD}`} aria-labelledby="re-taxed-heading" data-testid="section-re-tax-treatment">
      <div className={`${COLUMN} flex flex-col gap-[calc(60*var(--fx))]`}>
        <div className="grid items-start gap-[calc(60*var(--fx))] lg:grid-cols-[minmax(0,929fr)_minmax(0,751fr)] lg:gap-0">
          <div className="flex flex-col gap-[clamp(40px,4.17vw,80px)] lg:pr-[clamp(32px,4.17vw,80px)]">
            <div className="flex flex-col gap-[calc(20*var(--fx))]">
              <h2 id="re-taxed-heading" className={`${H2} text-[#1d2826]`}>How are rental property LLCs taxed?</h2>
              <p className={`${BODY} max-w-[calc(720*var(--fx))]`} data-testid="text-re-quick-answer">
                A single-member rental LLC is ignored for income tax by default, so the rent goes on the owner's Schedule E. A multi-member LLC files a{" "}
                <a href="/business/partnerships" className={BODY_LINK}>partnership return (Form 1065)</a> with{" "}
                <a href="/blog/form-8825-multi-member-rental-llc" className={BODY_LINK}>Form 8825</a> and gives each member a K-1. Residential rentals are depreciated over 27.5 years. Lesser Tax{" "}
                <a href="/business" className={BODY_LINK}>files each LLC return</a> for{" "}
                <strong className="font-extrabold text-[#28a291]">$100.</strong>
              </p>
            </div>
            {depreciation && (
              <dl className="flex flex-col gap-[calc(20*var(--fx))]">
                <dt className="text-base font-semibold leading-6 text-[#778491]">{depreciation.label}</dt>
                <dd className={BODY}>{depreciation.value}</dd>
              </dl>
            )}
          </div>
          <TaxTreatmentCard />
        </div>
        <OfficialSources sources={sources} />
      </div>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section className={`${GUTTER} pb-[calc(120*var(--fx))] sm:pb-[clamp(72px,6.25vw,120px)]`} aria-labelledby="re-features-heading" data-testid="section-re-features">
      <div className={`${COLUMN} flex flex-col gap-[calc(60*var(--fx))]`}>
        <SectionIntro id="re-features-heading" title="Built for multi-entity investors">
          <p>File all your rental LLCs for $100 each.</p>
        </SectionIntro>
        <ul className="grid gap-[calc(32*var(--fx))] sm:grid-cols-2 xl:grid-cols-3">
          {features.map(({ icon: Icon, title, description }, index) => (
            <li key={title} className={`${CARD} flex flex-col items-center gap-[calc(40*var(--fx))] text-center`} data-testid={`card-re-feature-${index}`}>
              <span className="grid size-[calc(80*var(--fx))] shrink-0 place-items-center rounded-full bg-[#ecfffc] text-[#28a291]">
                <Icon className="size-[calc(32*var(--fx))]" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-2">
                <h3 className="text-xl lg:text-[length:max(16px,calc(20*var(--fx)))] font-extrabold leading-8 tracking-normal text-black">{title}</h3>
                <p className={BODY}>{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function RePricingPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="business-page min-h-screen bg-white text-[#1d2826]">
      <SharedNavbar
        variant="business"
        sourcePage="/business/realestate"
        appearance="figma"
        transparentTop
        cta={{ label: "Get started", href: SIGNUP_URL }}
        containerClassName={`mx-auto w-full ${GUTTER}`}
        mobilePanelClassName="mx-[calc(20*var(--fx))] sm:mx-[calc(32*var(--fx))]"
      />
      <main>
        <HeroSection />
        <TaxTreatmentSection />
        <FeaturesSection />
        <LesserVsCpaSection rows={comparisonData} headingId="re-comparison-heading" testId="section-re-comparison" className={SECTION_PAD} />
        <div className="pt-[calc(60*var(--fx))]">
          <ReviewsSection description="One portal. One dedicated team. Everything handled. From organizing your finances to filing your returns and planning ahead, your tax team keeps everything moving." />
        </div>
        <FaqSection items={faqs} testId="section-re-faq" />
        <section className={`${GUTTER} pb-[calc(120*var(--fx))] pt-[calc(60*var(--fx))]`} aria-labelledby="re-deadline-heading" data-testid="section-re-deadline">
          <FilingDeadlinePanel headingId="re-deadline-heading" buttonTestId="button-re-deadline-cta" buttonLabel="Start your return" />
        </section>
      </main>
      <HomeFooter stackOnMobile />
    </div>
  );
}
