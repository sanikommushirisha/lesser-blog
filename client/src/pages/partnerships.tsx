import { useEffect, type ReactNode } from "react";
import { AlarmClockCheck, ArrowDown, BadgeCheck, Banknote, CheckCircle2, FileCheck, Info, Rocket, User, Users } from "lucide-react";
import SharedNavbar from "@/components/shared-navbar";
import { FilingDeadlinePanel } from "@/components/home/filing-deadline-panel";
import { HomeFooter } from "@/components/home/home-footer";
import { OfficialSources } from "@/components/home/official-sources";
import { COLUMN, DISPLAY, GUTTER, H1, H2, SectionIntro, SIGNUP_URL, TalkToExpertButton } from "@/components/home/home-ui";
import { QUICK_ANSWERS } from "@/components/quick-answers";
import "./business.css";

/**
 * /business/partnerships, rebuilt from the Figma "Lesser Tax Website"
 * partnerships frame (136:124320), built from screenshots; the phone layout
 * follows the business page. Colours, type and shared sections come from the
 * home, business and real estate pages.
 */

const BODY = "text-lg lg:text-[length:max(16px,calc(18*var(--fx)))] font-medium leading-9";
const SECTION_PAD = "py-[calc(120*var(--fx))] sm:py-[clamp(72px,6.25vw,120px)]";
const CARD = "rounded-[calc(24*var(--fx))] border border-[#eee] bg-white p-[clamp(24px,7.27vw,32px)] shadow-[4px_4px_30px_rgba(0,0,0,0.045)]";
const ICON = "grid size-[calc(80*var(--fx))] shrink-0 place-items-center rounded-[calc(20*var(--fx))]";
const ACCENT = "text-[#28a291]";
const BODY_LINK = "underline decoration-[#28a291]/40 decoration-1 underline-offset-4 transition-colors hover:text-[#07695c]";
/** The footer's dot texture, on the teal cards. */
const DOTS = { backgroundImage: "radial-gradient(rgba(255,255,255,0.04) 2px, transparent 2px)", backgroundSize: "8px 8px" };

const reviewPoints = ["CPA-level accuracy", "Error detection before filing", "Unlimited revisions"];

const features = [
  { icon: Banknote, title: "$100 Per Entity", description: "Not $1,500 per LLC. Flat-fee pricing that scales with your portfolio." },
  { icon: FileCheck, title: "K-1s Included", description: "No extra per-partner fees. All Schedule K-1s generated and delivered." },
  { icon: Rocket, title: "24-Hour Speed", description: "All entities filed fast. Most returns completed within 24 hours." },
];

/** Bar heights of the "Returns filed" card, in Figma pixels. */
const bars = [65, 88, 51, 106, 121, 211];

/* ------------------------------------------------------------------ hero */

const receiptLines = [
  ["Form 1065, federal", "incl."],
  ["K-1s for all partners", "incl."],
  ["Prepared by our team", "incl."],
  ["CPA review", "incl."],
  ["Ready in 48 hours", "incl."],
  ["Review before you pay", "incl."],
];

function Sparkle({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const d = `M${x} ${y - h / 2} C${x + w * 0.08} ${y - h * 0.08} ${x + w * 0.12} ${y - h * 0.04} ${x + w / 2} ${y} C${x + w * 0.12} ${y + h * 0.04} ${x + w * 0.08} ${y + h * 0.08} ${x} ${y + h / 2} C${x - w * 0.08} ${y + h * 0.08} ${x - w * 0.12} ${y + h * 0.04} ${x - w / 2} ${y} C${x - w * 0.12} ${y - h * 0.04} ${x - w * 0.08} ${y - h * 0.08} ${x} ${y - h / 2}Z`;
  return <path d={d} fill="#ffd979" stroke="#1d2826" strokeWidth="2.5" strokeLinejoin="round" />;
}

/**
 * The design's receipt: written as SVG so the lines are real text and it
 * scales with the column (viewBox = the Figma frame, 764 x 656).
 */
function Receipt() {
  const gridX = [73, 154, 235, 317, 399, 480, 562, 643];
  const gridY = [66, 140, 215, 289, 364, 440, 514, 589];
  return (
    <svg
      viewBox="0 0 764 656"
      role="img"
      aria-labelledby="partnership-receipt-title"
      className="block h-auto w-[135%] max-w-none -ml-[33%] font-sans sm:mx-auto sm:w-full sm:max-w-[calc(560*var(--fx))] lg:max-w-none"
      data-testid="img-partnership-receipt"
    >
      <title id="partnership-receipt-title">
        Example receipt for a CPA-reviewed partnership return: Form 1065, K-1s for all partners, preparation, CPA review and review before you pay, all included, for $100 per entity. State returns are an add-on.
      </title>
      <defs>
        <linearGradient id="pr-fade-x" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.12" stopColor="#fff" />
          <stop offset="0.9" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="pr-fade-y" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.1" stopColor="#fff" />
          <stop offset="0.88" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="pr-grid-x"><rect width="764" height="656" fill="url(#pr-fade-x)" /></mask>
        <mask id="pr-grid-y"><rect width="764" height="656" fill="url(#pr-fade-y)" /></mask>
      </defs>

      <g stroke="#e8e8e8" strokeWidth="1.2">
        <g mask="url(#pr-grid-y)">
          {gridX.map((x) => <line key={x} x1={x} x2={x} y1="0" y2="656" />)}
        </g>
        <g mask="url(#pr-grid-x)">
          {gridY.map((y) => <line key={y} x1="0" x2="720" y1={y} y2={y} />)}
        </g>
      </g>

      <g transform="rotate(1.2 471 358)">
        <rect x="257" y="112" width="428" height="492" fill="#fff" />
        <text x="285" y="143" fontSize="15" fill="#6b7280">Lesser · tax year 2026</text>
        <text x="653" y="151" fontSize="15" fill="#6b7280" textAnchor="end">No. 0100</text>
        {receiptLines.map(([label, value], i) => (
          <g key={label} fontSize="18">
            <text x="283" y={190 + i * 40} fill="#1d2826">{label}</text>
            <text x="652" y={190 + i * 40} fill="#167c6e" textAnchor="end">{value}</text>
          </g>
        ))}
        <text x="283" y="430" fontSize="18" fill="#7a7a7a">Hidden fees</text>
        <text x="652" y="430" fontSize="18" fill="#7a7a7a" textAnchor="end">$0.00</text>
        <line x1="276" x2="518" y1="463" y2="463" stroke="#b5b5b5" strokeWidth="1.5" strokeDasharray="8 6" />
        <text x="274" y="528" fontSize="18" fill="#1d2826">Total per entity</text>
        <text x="652" y="541" fontSize="60" fill="#07695c" textAnchor="end" className="font-display font-bold">$100</text>
        <text x="273" y="572" fontSize="15" fill="#6b7280">State returns available as an add-on</text>
      </g>

      <g transform="rotate(8 620 104)">
        <rect x="535" y="78" width="170" height="52" rx="6" fill="#fff" stroke="#07695c" strokeWidth="2.5" />
        <text x="620" y="110" fontSize="17" fontWeight="600" fill="#07695c" textAnchor="middle">✓ CPA reviewed</text>
      </g>

      <Sparkle x={729} y={63} w={34} h={60} />
      <Sparkle x={752} y={108} w={30} h={62} />
      <path d="M213 487 L240 477 L244 523 L265 512 L262 562 L238 520 L223 527 Z" fill="#07695c" stroke="#07695c" strokeLinejoin="round" />
    </svg>
  );
}

function HeroSection() {
  return (
    <section className="business-hero mx-auto grid w-full items-center" aria-labelledby="partnerships-hero-heading" data-testid="section-partnerships-hero">
      <div className="hero-fade-up flex flex-col items-center gap-[calc(32*var(--fx))] px-[calc(20*var(--fx))] text-center sm:px-[calc(32*var(--fx))] lg:items-start lg:pl-[calc(120*var(--fx))] lg:pr-0 lg:text-left">
        <h1 id="partnerships-hero-heading" className={`${H1} text-[#1d2826]`} data-testid="text-partnerships-hero-heading">
          Partnership Tax Filing
        </h1>
        <p className={`${BODY} max-w-[calc(810*var(--fx))]`} data-testid="text-partnerships-hero-subheading">
          Thousands of real estate investors already file their partnership returns with Lesser. Form 1065 + K-1s, CPA-reviewed,{" "}
          <strong className={`font-extrabold ${ACCENT}`}>$100 per entity.</strong> Join them.
        </p>
        <TalkToExpertButton className="mt-[calc(28*var(--fx))]" testId="button-partnerships-hero-cta" />
      </div>
      {/* On phones the receipt is zoomed onto the paper so its lines stay readable. */}
      <div className="w-full overflow-hidden px-[calc(20*var(--fx))] sm:px-[calc(32*var(--fx))] lg:overflow-visible lg:px-0">
        <Receipt />
      </div>
    </section>
  );
}

/* ------------------------------------------------- who files Form 1065 */

function Arrow() {
  return <ArrowDown className="my-[calc(20*var(--fx))] size-5" aria-hidden="true" />;
}

function K1Card() {
  return (
    <figure
      className="flex flex-col items-center rounded-[calc(32*var(--fx))] bg-[#07695c] p-[clamp(20px,5.45vw,32px)] text-center text-white"
      style={DOTS}
      aria-label="How Form 1065 and Schedule K-1s flow from a partnership to its partners"
      data-testid="card-partnerships-k1-flow"
    >
      <span className="grid size-[calc(80*var(--fx))] place-items-center rounded-full bg-white/10">
        <Users className="size-[calc(32*var(--fx))]" aria-hidden="true" />
      </span>
      <p className="mt-[calc(32*var(--fx))] text-xl lg:text-[length:max(16px,calc(20*var(--fx)))] font-extrabold leading-9">Partnership/Multi-member LLC</p>
      <p className={`mt-2 ${BODY}`}>Files form 1065 with the IRS</p>
      <Arrow />
      <p className="inline-flex items-center gap-2 rounded-full bg-[#ffd979] px-[calc(20*var(--fx))] py-1 text-sm font-extrabold leading-6 text-[#1d2826]">
        <FileCheck className="size-4" aria-hidden="true" />
        Generates Schedule K-1s
      </p>
      <Arrow />
      <ul className="grid w-full grid-cols-3 gap-2">
        {[1, 2, 3].map((n) => (
          <li key={n} className="flex flex-col items-center">
            <span className="grid size-[clamp(56px,4.17vw,80px)] place-items-center rounded-full bg-white/10">
              <User className="size-[clamp(24px,1.67vw,32px)]" aria-hidden="true" />
            </span>
            <p className="mt-[clamp(20px,2.08vw,40px)] text-base font-extrabold leading-8 sm:text-xl lg:text-[length:max(16px,calc(20*var(--fx)))] sm:leading-9">Partner {n}</p>
            <p className="mt-2 text-sm font-medium leading-6 sm:text-lg lg:text-[length:max(16px,calc(18*var(--fx)))] sm:leading-9">Receives K-1</p>
          </li>
        ))}
      </ul>
      <Arrow />
      <p className="text-lg lg:text-[length:max(16px,calc(18*var(--fx)))] font-extrabold leading-8">Reports their share on individual tax returns</p>
    </figure>
  );
}

/** The fact values, with links to the related pages. */
const factValues: Record<string, ReactNode> = {
  "Due date": <>March 15, 2027, or September 15, 2027 with <a href="/blog/form-7004-partnerships-corps-first-time-penalty-abatement" className={BODY_LINK}>Form 7004</a>.</>,
  "Rental partnerships": <>Rental income and expenses go on <a href="/blog/form-8825-multi-member-rental-llc" className={BODY_LINK}>Form 8825</a>, attached to Form 1065.</>,
};

function Form1065Section() {
  const { facts, sources } = QUICK_ANSWERS.partnerships;
  const shown = facts.filter((fact) => fact.label !== "Lesser Tax price");
  return (
    <section className={`${GUTTER} ${SECTION_PAD}`} aria-labelledby="partnerships-1065-heading" data-testid="section-partnerships-form-1065">
      <div className={`${COLUMN} flex flex-col gap-[calc(60*var(--fx))]`}>
        <div className="grid items-start gap-[calc(60*var(--fx))] lg:grid-cols-[minmax(0,929fr)_minmax(0,751fr)] lg:gap-0">
          <div className="flex flex-col gap-[clamp(40px,4.17vw,80px)] lg:pr-[clamp(32px,4.17vw,80px)]">
            <div className="flex flex-col gap-[calc(20*var(--fx))]">
              <h2 id="partnerships-1065-heading" className={`${H2} text-[#1d2826]`}>Who has to file Form 1065, and what are K-1s?</h2>
              <p className={BODY} data-testid="text-partnerships-quick-answer">
                Every partnership, including a <a href="/business/realestate" className={BODY_LINK}>multi-member LLC</a> taxed as a partnership, files Form 1065 for every year it has income, deductions or credits. The return issues a Schedule K-1 to each partner showing their share of income, deductions and credits, which partners report on their own returns. Lesser Tax prepares Form 1065 and all K-1s for{" "}
                <strong className={`font-extrabold ${ACCENT}`}>$100 per entity,</strong> CPA-reviewed.
              </p>
            </div>
            <dl className="grid gap-[calc(32*var(--fx))] sm:grid-cols-3">
              {shown.map(({ label, value }) => (
                <div key={label} className="flex flex-col gap-[calc(20*var(--fx))]">
                  <dt className="text-base font-semibold leading-6 text-[#778491]">{label}</dt>
                  <dd className={BODY}>{factValues[label] ?? value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <K1Card />
        </div>
        <OfficialSources sources={sources} />
      </div>
    </section>
  );
}

/* --------------------------------------------------------- CPA review */

const reviewSteps = [
  { title: "Document Processing Complete", detail: "All K-1 allocations verified", state: "done" },
  { title: "CPA Review in Progress", detail: "Every line checked for accuracy", state: "active" },
  { title: "Ready for Filing", detail: "Form 1065 + K-1s approved", state: "queued" },
] as const;

function StatusBadge({ state }: { state: (typeof reviewSteps)[number]["state"] }) {
  if (state === "done") {
    return (
      <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#ecfffc] px-4 py-1 text-sm font-bold leading-7 text-[#167c6e]">
        <BadgeCheck className="size-5 fill-[#28a291] text-[#ecfffc]" aria-hidden="true" />
        Completed
      </span>
    );
  }
  if (state === "active") {
    return (
      <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#ffd979] px-4 py-1 text-sm font-bold leading-7 text-[#1d2826]">
        <Info className="size-5 fill-[#1d2826] text-[#ffd979]" aria-hidden="true" />
        In progress
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#f6f6f6] px-4 py-1 text-sm font-bold leading-7 text-[#687783]">
      <BadgeCheck className="size-5 fill-[#9aa5ad] text-[#f6f6f6]" aria-hidden="true" />
      In queue
    </span>
  );
}

function ReviewProgressCard() {
  return (
    <figure className="flex w-full flex-col gap-[calc(32*var(--fx))]" aria-label="Example of a partnership return moving through CPA review, step 2 of 3" data-testid="card-partnerships-review-progress">
      <div className="flex flex-col gap-3">
        <div className="flex items-end justify-between text-base">
          <span className="font-medium text-[#778491]">Progress</span>
          <span className="font-extrabold text-[#28a291]">Step 2 of 3</span>
        </div>
        <div className="relative h-3 rounded-full bg-[#ecfffc]" aria-hidden="true">
          <div className="absolute inset-y-0 left-0 w-[52%] rounded-full bg-[#28a291]" />
          <span className="absolute left-[50.5%] top-1/2 size-1 -translate-y-1/2 rounded-full bg-white" />
          <span className="absolute right-[1.5%] top-1/2 size-1 -translate-y-1/2 rounded-full bg-[#28a291]" />
        </div>
      </div>
      <ol className="flex flex-col">
        {reviewSteps.map(({ title, detail, state }, index) => (
          <li key={title} className="flex flex-col">
            {index > 0 && <span className="ml-[clamp(36px,3.1vw,46px)] h-[calc(40*var(--fx))] border-l-2 border-dotted border-[#28a291]" aria-hidden="true" />}
            <div className={`flex flex-wrap items-center gap-x-[calc(20*var(--fx))] gap-y-3 rounded-[calc(20*var(--fx))] px-[clamp(16px,2.6vw,36px)] py-[calc(24*var(--fx))] sm:flex-nowrap ${state === "active" ? "border border-[#eee] bg-[#fafafa]" : ""}`}>
              {state === "active" ? (
                <span className="grid size-7 shrink-0 place-items-center rounded-full border-[5px] border-[#28a291] bg-white" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="size-7 shrink-0 fill-[#28a291] text-white" aria-hidden="true" />
              )}
              <div className="min-w-0 flex-1 basis-[calc(100%-3rem)] sm:basis-0">
                <p className="text-lg lg:text-[length:max(16px,calc(18*var(--fx)))] font-extrabold leading-8 text-[#1d2826]">{title}</p>
                <p className="text-base font-medium leading-7 text-[#778491]">{detail}</p>
              </div>
              <span className="ml-[calc(48*var(--fx))] sm:ml-0">
                <StatusBadge state={state} />
              </span>
            </div>
          </li>
        ))}
      </ol>
    </figure>
  );
}

function CheckList({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-col gap-[calc(32*var(--fx))] ${className}`}>
      {reviewPoints.map((point) => (
        <li key={point} className="flex items-center gap-3 text-lg lg:text-[length:max(16px,calc(18*var(--fx)))] font-bold leading-8 text-[#1d2826]">
          <CheckCircle2 className="size-6 shrink-0 fill-[#28a291] text-white" aria-hidden="true" />
          {point}
        </li>
      ))}
    </ul>
  );
}

function ReviewSection() {
  return (
    <section className={`${GUTTER} ${SECTION_PAD}`} aria-labelledby="partnerships-review-heading" data-testid="section-partnerships-review">
      <div className={`${COLUMN} grid items-start gap-[calc(60*var(--fx))] lg:grid-cols-[minmax(0,7fr)_minmax(0,8fr)] lg:gap-[clamp(40px,4.17vw,80px)]`}>
        <div className="flex flex-col gap-[clamp(40px,4.17vw,80px)]">
          <SectionIntro id="partnerships-review-heading" align="left" title={<>Every return reviewed by <span className={ACCENT}>tax professionals.</span></>}>
            <p>Technology does the heavy lifting. Experienced tax professionals provide the oversight every return deserves.</p>
          </SectionIntro>
          <CheckList />
        </div>
        <ReviewProgressCard />
      </div>
    </section>
  );
}

/* ------------------------------------------------------ feature cards */

function FeaturesSection() {
  return (
    <section className={`${GUTTER} pb-[calc(120*var(--fx))] sm:pb-[clamp(72px,6.25vw,120px)]`} aria-labelledby="partnerships-features-heading" data-testid="section-partnerships-features">
      <div className={`${COLUMN} flex flex-col gap-[calc(60*var(--fx))]`}>
        <SectionIntro id="partnerships-features-heading" title="Trusted by Clients on Google" />
        <ul className="grid gap-[calc(32*var(--fx))] lg:grid-cols-3">
          {features.map(({ icon: Icon, title, description }, index) => {
            const featured = index === 1;
            return (
              <li
                key={title}
                className={`${CARD} flex flex-col items-center gap-[clamp(40px,4.17vw,80px)] text-center ${featured ? "border-transparent !bg-[#07695c] text-white" : "text-[#1d2826]"}`}
                data-testid={`card-partnerships-feature-${index}`}
              >
                <span className={`${ICON} ${featured ? "bg-white/10 text-white" : "bg-[#ecfffc] text-[#28a291]"}`}>
                  <Icon className="size-[calc(32*var(--fx))]" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-3">
                  <h3 className={`${DISPLAY} text-[length:max(19px,calc(32*var(--fx)))] leading-[1.6] ${featured ? "text-white" : "text-black"}`}>{title}</h3>
                  <p className={BODY}>{description}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- stats */

function StatCard({ icon: Icon, value, label }: { icon: typeof Banknote; value: string; label: string }) {
  return (
    <div className={`${CARD} flex flex-1 flex-col justify-between gap-[clamp(40px,4.17vw,60px)]`}>
      <span className={`${ICON} bg-[#ecfffc] text-[#28a291]`}>
        <Icon className="size-[calc(32*var(--fx))]" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-3">
        <p className={`${DISPLAY} text-[length:max(36px,calc(60*var(--fx)))] leading-[1.2] text-black`}>{value}</p>
        <p className={`${BODY} text-[#1d2826]`}>{label}</p>
      </div>
    </div>
  );
}

function StatsSection() {
  return (
    <section className={`${GUTTER} pb-[calc(120*var(--fx))] sm:pb-[clamp(72px,6.25vw,120px)]`} aria-labelledby="partnerships-stats-heading" data-testid="section-partnerships-stats">
      <div className={`${COLUMN} flex flex-col items-center gap-[calc(60*var(--fx))]`}>
        <SectionIntro id="partnerships-stats-heading" title={<>Over <span className={ACCENT}>10,000 businesses</span> <br className="max-lg:hidden" />have filed with Lesser</>}>
          <p>From rental property LLCs to investment partnerships, real estate investors trust us to handle their tax returns accurately and affordably.</p>
        </SectionIntro>
        <ul className="-mt-2 flex flex-col items-start gap-x-[calc(48*var(--fx))] gap-y-[calc(20*var(--fx))] sm:flex-row sm:flex-wrap sm:justify-center">
          {reviewPoints.map((point) => (
            <li key={point} className="flex items-center gap-3 text-lg lg:text-[length:max(16px,calc(18*var(--fx)))] font-bold leading-8 text-[#1d2826]">
              <CheckCircle2 className="size-6 shrink-0 fill-[#28a291] text-white" aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
        <div className="grid w-full max-w-[calc(1043*var(--fx))] gap-[calc(32*var(--fx))] md:grid-cols-2">
          <div className="flex min-h-[clamp(480px,33.2vw,638px)] flex-col justify-between gap-[calc(40*var(--fx))] rounded-[calc(24*var(--fx))] bg-[#07695c] p-[calc(32*var(--fx))] text-white">
            <span className={`${ICON} bg-white/10`}>
              <FileCheck className="size-[calc(32*var(--fx))]" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-[clamp(32px,3.1vw,60px)]">
              <div className="flex h-[calc(211*var(--fx))] items-end gap-[calc(14*var(--fx))]" aria-hidden="true">
                {bars.map((height, index) => (
                  <span
                    key={index}
                    className={`flex-1 rounded-[calc(12*var(--fx))] ${index === bars.length - 1 ? "bg-[#28a291]" : "bg-white/10"}`}
                    style={{ height }}
                  />
                ))}
              </div>
              <div className="flex flex-col gap-3">
                <p className={`${DISPLAY} text-[length:max(36px,calc(60*var(--fx)))] leading-[1.2]`}>10000+</p>
                <p className={BODY}>Returns filed</p>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-[calc(32*var(--fx))]">
            <StatCard icon={Banknote} value="$100" label="per entity" />
            <StatCard icon={AlarmClockCheck} value="24 hrs" label="Avg turnaround" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function PartnershipsPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="business-page min-h-screen bg-white text-[#1d2826]">
      <SharedNavbar variant="business" sourcePage="/business/partnerships" cta={{ label: "Get started", href: SIGNUP_URL }} />
      <main>
        <HeroSection />
        <Form1065Section />
        <ReviewSection />
        <FeaturesSection />
        <StatsSection />
        <section className={`${GUTTER} pb-[calc(120*var(--fx))] pt-[calc(60*var(--fx))]`} aria-labelledby="partnerships-deadline-heading" data-testid="section-partnerships-deadline">
          <FilingDeadlinePanel headingId="partnerships-deadline-heading" buttonTestId="button-partnerships-deadline-cta" buttonLabel="Start your return" />
        </section>
      </main>
      <HomeFooter stackOnMobile />
    </div>
  );
}
