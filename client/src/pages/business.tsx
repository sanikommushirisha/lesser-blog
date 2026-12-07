import { useEffect } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  ExternalLink,
  FileCog,
  Info,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import SharedNavbar from "@/components/shared-navbar";
import { FaqSection } from "@/components/home/faq-section";
import { FilingDeadlinePanel } from "@/components/home/filing-deadline-panel";
import { HomeFooter } from "@/components/home/home-footer";
import { ReviewsSection } from "@/components/home/reviews-section";
import { TaxTeamSection } from "@/components/home/tax-team-section";
import { COLUMN, DISPLAY, GUTTER, H1, H2, H3_48, IMG, SectionIntro, SIGNUP_URL } from "@/components/home/home-ui";
import { QUICK_ANSWERS } from "@/components/quick-answers";
import "./business.css";

const ASSETS = "/images/business";
const BODY = "text-lg font-medium leading-9";
const SECTION_PAD = "py-[120px] sm:py-[clamp(72px,6.25vw,120px)]";
const GAP = "gap-[60px]";
const CARD = "rounded-[24px] border border-[#eee] p-[clamp(24px,7.27vw,32px)] shadow-[4px_4px_30px_rgba(0,0,0,0.045)]";
const ICON = "grid size-[80px] shrink-0 place-items-center rounded-[20px]";
const ACCENT = "text-[#28a291]";

const benefits = ["48hr turnaround", "Review before you pay", "CPA-reviewed"];
const trustSignals = [
  { icon: ShieldCheck, title: "100% Accuracy Guarantee", subtitle: "Or we fix it free" },
  { icon: Eye, title: "Review Before You Pay", subtitle: "See your complete return first" },
  { icon: UserCheck, title: "CPA-Reviewed", subtitle: "Tax pros verify every return" },
];
const trustStats = [
  { value: "10,000+", label: "Returns filed" },
  { value: "$1,400", label: "Average savings vs CPA" },
  { value: "48 hrs", label: "Turnaround" },
];

const formTypes = [
  {
    form: "Form 1120",
    entity: "C-Corporation",
    description: "Federal corporate income tax return for C-Corps",
  },
  {
    form: "Form 1065",
    entity: "Partnership / LLC",
    description: "Return for multi-member partnerships and LLCs",
  },
  {
    form: "Form 1120-S",
    entity: "S-Corporation",
    description: "Pass-through taxation for S-Corps",
  },
];

const features = [
  {
    icon: null,
    title: "Complete Federal Return",
    description: "Full preparation of your business tax return with all required schedules and forms, ready for e-file submission to the IRS.",
    badges: ["All schedules included", "E-file ready", "IRS compliant"],
  },
  {
    icon: FileCog,
    title: "K-1 Generation",
    description: "Automatic generation of Schedule K-1s for all partners or shareholders. We handle the allocation calculations.",
    badges: ["Unlimited K-1s", "Auto-allocation", "Partner portal"],
  },
  {
    icon: Sparkles,
    title: "AI Document Processing",
    description: "Upload your P&L, balance sheet, bank statements, and prior returns. Our AI extracts and categorizes everything automatically.",
    badges: ["PDF & CSV support", "Smart extraction", "Error detection"],
  },
  {
    icon: UserCheck,
    title: "CPA Review",
    description: "Every return is reviewed by experienced tax professionals before delivery. We catch what automation misses.",
    badges: ["CPA oversight", "Accuracy check", "Compliance review"],
  },
  {
    icon: Eye,
    title: "Review Before Payment",
    description: "See your complete return line-by-line in our portal before paying anything. Only pay if you're satisfied with the result.",
    badges: ["Full transparency", "No commitment", "Risk-free"],
  },
  {
    icon: RefreshCw,
    title: "Unlimited Revisions",
    description: "Need changes? We'll revise your return as many times as needed until you're completely satisfied. No extra charge.",
    badges: ["Free changes", "Quick turnaround", "Until satisfied"],
  },
];

const howItWorksSteps = [
  {
    title: "Upload your documents",
    illustrationAlt: "Example business documents being uploaded and read",
    desc: "Drop in your P&L, balance sheet, K-1s, and any other docs. Our AI reads and extracts everything automatically.",
  },
  {
    title: "We build your return",
    illustrationAlt: "Example Form 1120-S ready for review after CPA verification",
    desc: "We process your documents and generate a complete tax return, typically within 48 hours. Every detail reviewed by a CPA.",
  },
  {
    title: "Review and file",
    illustrationAlt: "Example return showing CPA review, e-filing, and IRS acceptance",
    desc: "Check your return in our portal. Only pay if everything looks good. No payment required upfront.",
  },
];

const goodFit = [
  "C-Corps filing Form 1120",
  "Partnerships & multi-member LLCs filing Form 1065",
  "S-Corps filing Form 1120-S",
  "Simple financials with straightforward income and expenses",
  "Businesses with clean QuickBooks or bookkeeping records",
];

const notFit = [
  "Single-member LLCs (file on your personal return)",
  "Sole proprietorships (file on your personal return)",
  "Complex returns with international ops, M&A, heavy depreciation",
  "Personal tax returns",
  "Businesses needing year-round tax advisory",
];

const comparisonData = [
  { feature: "Price", lesser: "$100", traditional: "$1,500+" },
  { feature: "Turnaround", lesser: "48 hours", traditional: "2–4 weeks" },
  { feature: "Document Upload", lesser: "Drag & drop portal", traditional: "Email back-and-forth" },
  { feature: "Review Before Pay", lesser: true, traditional: false },
  { feature: "K-1 Generation", lesser: "Included", traditional: "Extra cost" },
  { feature: "Unlimited Revisions", lesser: true, traditional: false },
];

const faqs = [
  {
    question: "How can you offer flat-fee pricing?",
    answer: "Our platform handles document parsing, transaction categorization, and return generation. You're paying for smart technology backed by CPA oversight, not hours of manual accountant work.",
  },
  {
    question: "Do I really not have to pay until I see my return?",
    answer: "Correct. Upload your documents, we generate your return, you review it in our portal. Only pay $100 if you're satisfied and want to file.",
  },
  {
    question: "What documents do I need to upload?",
    answer: "At minimum: your P&L and balance sheet for the tax year. If you have K-1s from other entities, prior year returns, or other relevant docs, upload those too. Our system will extract what it needs.",
  },
  {
    question: "What if my return is too complex for the flat-fee option?",
    answer: "We'll let you know upfront if your situation requires our full-service team. No surprises: you'll know before you upload.",
  },
  {
    question: "Do I get to talk to a real person?",
    answer: "Yes. A tax professional reviews every return. You can contact our team with questions as we prepare and review your filing.",
  },
];

function HeroSection() {
  return (
    <section className="business-hero mx-auto grid w-full max-w-[1920px] items-center" aria-labelledby="business-hero-heading" data-testid="section-business-hero">
      <div className="flex flex-col items-center gap-8 px-5 text-center sm:px-8 lg:items-start lg:pl-12 lg:pr-0 lg:text-left 2xl:pl-[120px]">
        <ul className="hidden flex-wrap gap-3 lg:flex">
          {benefits.map((benefit, index) => (
            <li key={benefit} className="inline-flex items-center gap-2 rounded-full px-5 py-1 text-sm font-extrabold leading-6 text-[#167c6e]" data-testid={`text-hero-benefit-${index}`}>
              <img src={`${IMG}/check-decagram.svg`} alt="" width={16} height={16} />
              {benefit}
            </li>
          ))}
        </ul>
        <h1 id="business-hero-heading" className={`${H1} text-[#1d2826]`} data-testid="text-business-hero-heading">
          File Your Business Taxes
        </h1>
        <p className={`${BODY} max-w-[690px]`} data-testid="text-business-hero-subheading">
          Form 1120, 1065, or 1120-S: upload your documents and let our team handle the rest. Every return is CPA-reviewed for accuracy.
        </p>
        <a href={SIGNUP_URL} className="mt-7 inline-flex h-[52px] items-center gap-3 rounded-full bg-[#07695c] px-10 text-sm font-extrabold text-white transition-colors hover:bg-[#055247]" data-testid="button-hero-cta">
          Join them
          <ArrowRight className="size-4" aria-hidden="true" />
        </a>
      </div>
      <picture className="block w-full px-5 sm:px-8 lg:px-0">
        <source media="(max-width: 1023px)" srcSet={`${ASSETS}/receipt-mobile.webp`} />
        <img
          src={`${ASSETS}/receipt.webp`}
          alt="Example receipt for a CPA-reviewed federal business return, showing a total of $100 and state returns available as an add-on."
          width={763}
          height={652}
          {...{ fetchpriority: "high" }}
          className="business-receipt mx-auto block h-auto w-full max-w-[560px] lg:max-w-none"
          data-testid="text-hero-price-highlight"
        />
      </picture>
    </section>
  );
}

function FormTypesSection() {
  return (
    <section className={`${GUTTER} pb-[120px] lg:pb-[130px]`} aria-labelledby="business-forms-heading" data-testid="section-form-types">
      <div className={`${COLUMN} flex flex-col ${GAP}`}>
        <SectionIntro id="business-forms-heading" title="Business Tax Returns">
          <p className={BODY}>
            Every Business Structure, One Flat Fee. Lesser Tax prepares each return on our platform with a CPA review, for{" "}
            <strong className="text-[#167c6e]">$100 per entity.</strong>
          </p>
        </SectionIntro>
        <div className="grid gap-8 lg:grid-cols-3">
          {formTypes.map(({ form, entity, description }, index) => {
            const featured = index === 1;
            return (
              <article key={form} className={`${CARD} flex flex-col gap-8 min-[1280px]:min-h-[276px] ${featured ? "border-transparent bg-[#07695c] text-white" : "bg-white text-[#1d2826]"}`} data-testid={`card-form-${index}`}>
                <span className={`${ICON} ${featured ? "bg-white/10" : "bg-[#ecfffc]"}`}>
                  <img src="/images/nris/file-check.svg" alt="" width={32} height={32} className={featured ? "brightness-0 invert" : ""} />
                </span>
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <h3 className={`${DISPLAY} text-[32px] leading-[1.6] ${featured ? "text-white" : "text-black"}`} data-testid={`text-form-name-${index}`}>{form}</h3>
                    <span className={`rounded-full px-4 py-1 text-sm font-extrabold leading-6 ${featured ? "bg-white/15 text-white" : "bg-[#ecfffc] text-[#167c6e]"}`}>{entity}</span>
                  </div>
                  <p className={BODY}>{description}</p>
                </div>
              </article>
            );
          })}
        </div>
        <aside className={`${CARD} bg-[#fafafa]`} aria-labelledby="business-llc-heading">
          <h3 id="business-llc-heading" className="flex items-center gap-2 text-xl font-extrabold tracking-normal text-[#1d2826]">
            <Info className="size-5 shrink-0" aria-hidden="true" />
            What about single-member LLCs?
          </h3>
          <p className={`mt-3 ${BODY}`}>
            A single-member LLC generally doesn't file a separate business tax return. Its income is reported on the owner's Form 1040 (Schedule C or E).
          </p>
        </aside>
        <p className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-medium leading-7 sm:text-base">
          <strong className="font-extrabold text-black">Official sources:</strong>
          {QUICK_ANSWERS.business.sources.map(({ label, href }) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[#246a9f] hover:underline">
              {label}
              <ExternalLink className="size-5" aria-hidden="true" />
            </a>
          ))}
        </p>
      </div>
    </section>
  );
}

function TrustSignalsSection() {
  return (
    <section className={`${GUTTER} ${SECTION_PAD} flex items-center bg-[#07695c] text-white 2xl:min-h-[844px]`} aria-label="Business filing guarantees" data-testid="section-trust-signals">
      <div className={`${COLUMN} flex flex-col gap-[clamp(64px,8.33vw,160px)]`}>
        <ul className="grid gap-[clamp(64px,5.2vw,100px)] text-center sm:grid-cols-3 sm:gap-8">
          {trustSignals.map(({ icon: Icon, title, subtitle }, index) => (
            <li key={title} className="flex flex-col items-center" data-testid={`card-trust-${index}`}>
              <span className="mb-8 grid size-20 place-items-center rounded-full bg-white/10">
                <Icon className="size-8" aria-hidden="true" />
              </span>
              <p className="text-xl font-extrabold leading-9" data-testid={`text-trust-title-${index}`}>{title}</p>
              <p className={`mt-2 ${BODY}`}>{subtitle}</p>
            </li>
          ))}
        </ul>
        <dl className="grid gap-12 rounded-[20px] bg-black/10 p-8 text-center sm:grid-cols-3 sm:gap-0">
          {trustStats.map(({ value, label }, index) => (
            <div key={label} className="flex flex-col-reverse items-center gap-5 sm:border-r sm:border-white/10 sm:last:border-none" data-testid={`text-stat-${index}`}>
              <dt className={BODY}>{label}</dt>
              <dd className={`${H2} text-white`}>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section className={`${GUTTER} ${SECTION_PAD}`} aria-labelledby="business-features-heading" data-testid="section-features">
      <div className={`${COLUMN} flex flex-col ${GAP}`}>
        <SectionIntro id="business-features-heading" title="Everything included for $100">
          <p className={BODY}>Complete business tax filing with no hidden fees.</p>
        </SectionIntro>
        <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
          {features.map(({ icon: Icon, title, description, badges }) => (
            <article key={title} className={`${CARD} flex flex-col justify-between gap-8 !rounded-[20px] bg-white xl:min-h-[422px]`}>
              <div className="flex flex-col gap-8">
                <span className={`${ICON} bg-[#ecfffc] text-[#28a291]`}>
                  {Icon ? <Icon className="size-8" aria-hidden="true" /> : <img src="/images/nris/file-check.svg" alt="" width={32} height={32} />}
                </span>
                <div className="flex flex-col gap-2">
                  <h3 className="text-xl font-extrabold tracking-normal text-black">{title}</h3>
                  <p className={BODY}>{description}</p>
                </div>
              </div>
              <ul className="flex flex-wrap items-center gap-2">
                {badges.map((badge) => (
                  <li key={badge} className="rounded-full bg-[#ecfffc] px-3 py-1 text-sm font-bold leading-6 text-[#167c6e]">{badge}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function FitSection() {
  const options = [
    { title: "Good fit", description: "If your business matches these, Lesser is for you.", items: goodFit, good: true },
    { title: "Not a fit", description: "If any of these apply, Lesser may not be for you.", items: notFit, good: false },
  ];
  return (
    <section className={`${GUTTER} pb-[120px]`} aria-labelledby="business-fit-heading" data-testid="section-fit">
      <div className={`${COLUMN} flex flex-col ${GAP}`}>
        <SectionIntro id="business-fit-heading" title="Is this right for you?" />
        <div className="grid gap-8 lg:grid-cols-2">
          {options.map(({ title, description, items, good }) => (
            <article key={title} className={`overflow-hidden rounded-[32px] border shadow-[4px_4px_30px_rgba(0,0,0,0.045)] xl:min-h-[520px] ${good ? "border-transparent bg-[#07695c] text-white" : "border-[#eee] bg-white text-[#1d2826]"}`}>
              <div className={`flex items-center gap-5 border-b-2 border-dashed p-8 ${good ? "border-white/60" : "border-[#eee]"}`}>
                {good ? (
                  <CheckCircle2 className="size-9 shrink-0 fill-white text-[#07695c]" aria-hidden="true" />
                ) : (
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#ef4444] text-white"><X className="size-5" aria-hidden="true" /></span>
                )}
                <div>
                  <h3 className={`${DISPLAY} text-[32px] leading-[1.8] ${good ? "text-white" : "text-[#1d2826]"}`}>{title}</h3>
                  <p className={BODY}>{description}</p>
                </div>
              </div>
              <ol className="flex list-decimal flex-col gap-8 py-8 pl-14 pr-8 text-base font-semibold leading-8">
                {items.map((item) => <li key={item}>{item}</li>)}
              </ol>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ComparisonSection() {
  return (
    <section className={`${GUTTER} ${SECTION_PAD} bg-[#1d2826] text-white`} aria-labelledby="business-comparison-heading" data-testid="section-comparison">
      <div className={`${COLUMN} flex flex-col items-center ${GAP}`}>
        <SectionIntro id="business-comparison-heading" titleClassName="text-white" title={<><span className="text-[#00ffdd]">Lesser</span> vs Traditional CPA</>}>
          <p className={BODY}>See why thousands of businesses are switching.</p>
        </SectionIntro>
        <div className="w-full max-w-[1110px] overflow-hidden rounded-[20px] bg-[#25312f]">
          <table className="business-comparison w-full table-fixed border-collapse text-center">
            <colgroup>
              <col className="w-[27%] md:w-[24%]" />
              <col />
              <col />
            </colgroup>
            <thead>
              <tr className="h-[72px] border-b border-white/10">
                <th scope="col"><span className="sr-only">Feature</span></th>
                <th scope="col" className="bg-[#07695c] px-2">
                  <img src={`${IMG}/lesser-logo-white.webp`} alt="Lesser" width={86} height={20} loading="lazy" className="mx-auto h-auto" />
                </th>
                <th scope="col" className="px-2 text-base font-extrabold">Others</th>
              </tr>
            </thead>
            <tbody>
              {comparisonData.map(({ feature, lesser, traditional }) => (
                <tr key={feature} className="h-[clamp(90px,6.25vw,120px)] border-b border-white/10 last:border-0">
                  <th scope="row" className="px-3 text-left text-sm font-extrabold leading-6 md:text-center">{feature}</th>
                  {[lesser, traditional].map((value, index) => (
                    <td key={index} className={`px-2 text-sm font-bold leading-6 md:text-base ${index === 0 ? "bg-[#07695c]" : ""}`}>
                      {typeof value === "boolean" ? (
                        <span className={`mx-auto grid size-5 place-items-center rounded-full ${value ? "bg-white text-[#07695c]" : "bg-[#ef4444] text-[#25312f]"}`}>
                          {value ? <Check className="size-3.5" aria-hidden="true" /> : <X className="size-3.5" aria-hidden="true" />}
                          <span className="sr-only">{value ? "Included" : "Not included"}</span>
                        </span>
                      ) : value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  return (
    <section className={`${GUTTER} pb-[60px]`} aria-labelledby="business-steps-heading" data-testid="section-how-it-works">
      <div className={`${COLUMN} flex flex-col ${GAP}`}>
        <SectionIntro id="business-steps-heading" title={<>Clear guidance. <span className={ACCENT}>No surprises.</span></>}>
          <p className={BODY}>From document upload to year-round compliance, we handle every step.</p>
        </SectionIntro>
        <ol className={`flex flex-col ${GAP}`}>
          {howItWorksSteps.map(({ title, desc, illustrationAlt }, index) => {
            const imageFirst = index === 1;
            return (
              <li key={title} className={`grid items-center gap-8 lg:gap-[clamp(48px,6.25vw,120px)] ${imageFirst ? "lg:grid-cols-[minmax(0,17fr)_minmax(0,9fr)]" : "lg:grid-cols-[minmax(0,9fr)_minmax(0,17fr)]"}`}>
                <div className={`flex flex-col gap-8 ${imageFirst ? "lg:col-start-2 lg:row-start-1" : ""}`}>
                  <span aria-hidden="true" className="hidden size-[clamp(44px,3.125vw,60px)] place-items-center rounded-full bg-[#f6f6f6] text-base font-extrabold text-[#687783] lg:grid">{index + 1}</span>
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

export default function BusinessPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="business-page min-h-screen bg-white text-[#1d2826]">
      <SharedNavbar
        variant="business"
        sourcePage="/business"
        appearance="figma"
        cta={{ label: "Get started", href: SIGNUP_URL }}
        containerClassName={`business-navbar-layout mx-auto w-full max-w-[1920px] ${GUTTER}`}
        mobilePanelClassName="mx-5 sm:mx-8"
      />
      <main>
        <HeroSection />
        <FormTypesSection />
        <TrustSignalsSection />
        <FeaturesSection />
        <FitSection />
        <ComparisonSection />
        <TaxTeamSection headingId="business-team-heading" testId="section-business-team" padding={`business-team ${SECTION_PAD}`} />
        <HowItWorksSection />
        <ReviewsSection description="One portal. One dedicated team. Everything handled. From organizing your finances to filing your returns and planning ahead, your tax team keeps everything moving." />
        <FaqSection items={faqs} testId="section-business-faq" />
        <section className={`${GUTTER} pb-[120px] pt-[60px]`} aria-labelledby="business-deadline-heading" data-testid="section-deadline">
          <FilingDeadlinePanel headingId="business-deadline-heading" buttonTestId="button-deadline-cta" />
        </section>
      </main>
      <HomeFooter stackOnMobile />
    </div>
  );
}
