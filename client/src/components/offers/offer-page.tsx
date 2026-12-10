import { useEffect, type ReactNode } from "react";
import { MdBolt, MdCancel, MdCheckCircle, MdInfo, MdPayments, MdWork } from "react-icons/md";
import SharedNavbar from "@/components/shared-navbar";
import { FaqSection } from "@/components/home/faq-section";
import { FilingDeadlinePanel } from "@/components/home/filing-deadline-panel";
import { HomeFooter } from "@/components/home/home-footer";
import { COLUMN, DISPLAY, GUTTER, H1, H3_48, SectionIntro, SIGNUP_URL, TalkToExpertButton } from "@/components/home/home-ui";
import "./offer-page.css";

/**
 * The layout of the employer and community offer pages (/offers/*), taken
 * from the Figma Nextdoor page. Each page passes only its own copy and hero
 * photo, so every offer page keeps the same structure and styling.
 */

const SECTION_PAD = "pt-[clamp(80px,27.27vw,120px)] sm:py-[clamp(44px,3.125vw,60px)]";
const BODY = "text-lg lg:text-[length:max(16px,calc(18*var(--fx)))] font-medium leading-9";
const CARD = "rounded-[calc(32*var(--fx))] border border-[#eee] bg-white p-[clamp(20px,7.27vw,32px)] shadow-[4px_4px_40px_rgba(0,0,0,0.045)]";
const CARD_ICON = "grid size-[clamp(52px,4.167vw,80px)] shrink-0 place-items-center rounded-[calc(20*var(--fx))]";
const CARD_TITLE = `${DISPLAY} text-[clamp(25px,1.667vw,32px)] leading-[1.5] text-black`;

/** The step illustrations: an upload, a tax plan and a yearly timeline. */
const STEP_IMAGES = "/images/nextdoor";

type CardIntro = { title: string; subtitle: string };

export type OfferContent = {
  /** Used for ids, for example "nextdoor". */
  slug: string;
  /** The route, for the navbar's sign-up tracking. */
  sourcePage: string;
  hero: {
    /** First line of the h1, in white. */
    title: ReactNode;
    /** Second line of the h1, in teal. */
    emphasis: ReactNode;
    subheading: ReactNode;
    /** Full-screen photo behind the hero, shown darkened and slightly blurred. */
    /** `position` is the CSS object-position that keeps the subject in frame on narrow screens. */
    image: { src: string; width: number; height: number; position?: string };
  };
  overview: {
    title: ReactNode;
    intro: ReactNode;
    /** First card: a grid of tiles. */
    breakdown: CardIntro & { items: { title: string; detail?: ReactNode }[] };
    /** Second card, in red. `meter` shows the "one stock" net-worth bar. */
    risk: CardIntro & { meter?: boolean; items: string[] };
    /** Third card: numbered steps joined by a dotted line. */
    plan: CardIntro & { steps: { title: string; detail: string }[] };
    /** Fourth card, in teal. */
    result: CardIntro & { items: string[] };
  };
  strategies: {
    title: ReactNode;
    intro: ReactNode;
    items: { title: string; description: string; highlight?: string }[];
  };
  /** "How it works", with the step illustrations. Leave out to hide it. */
  steps?: {
    title: ReactNode;
    intro: ReactNode;
    items: { title: string; desc: string; alt: string }[];
  };
  /** The page's own FAQs; the home page FAQs when left out. */
  faqs?: { question: string; answer: string }[];
};

function HeroSection({ slug, hero }: Pick<OfferContent, "slug" | "hero">) {
  return (
    <section className="offer-hero relative isolate grid place-items-center overflow-hidden bg-[#25312f] text-center" aria-labelledby={`${slug}-heading`} data-testid={`section-${slug}-hero`}>
      <img
        src={hero.image.src}
        alt=""
        width={hero.image.width}
        height={hero.image.height}
        {...{ fetchpriority: "high" }}
        style={hero.image.position ? { objectPosition: hero.image.position } : undefined}
        className="offer-hero-photo absolute inset-0 -z-20 size-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-black/45 lg:bg-black/50" aria-hidden="true" />
      <div className={`offer-hero-content ${GUTTER} flex w-full flex-col items-center gap-[calc(32*var(--fx))] pb-[calc(40*var(--fx))] pt-[calc(100*var(--fx))] sm:py-[calc(96*var(--fx))] text-white`}>
        <h1 id={`${slug}-heading`} className={`${H1} max-w-[calc(1250*var(--fx))] text-white`} data-testid={`text-${slug}-hero-heading`}>
          {hero.title} <span className="offer-hero-emphasis text-[#00ffdd]">{hero.emphasis}</span>
        </h1>
        <p className={`max-w-[calc(880*var(--fx))] ${BODY}`} data-testid={`text-${slug}-hero-subheading`}>
          {hero.subheading}
        </p>
        <TalkToExpertButton className="mt-[calc(28*var(--fx))]" testId="button-hero-cta" />
      </div>
    </section>
  );
}

function CardHeading({ icon, iconClass, title, subtitle, titleClass = CARD_TITLE }: CardIntro & { icon: ReactNode; iconClass: string; titleClass?: string }) {
  return (
    <div className="offer-card-heading">
      <span className={`${CARD_ICON} ${iconClass}`}>{icon}</span>
      <div>
        <h3 className={titleClass}>{title}</h3>
        <p className={BODY}>{subtitle}</p>
      </div>
    </div>
  );
}

function OverviewSection({ slug, overview }: Pick<OfferContent, "slug" | "overview">) {
  const { breakdown, risk, plan, result } = overview;
  return (
    <section className={`${GUTTER} ${SECTION_PAD}`} aria-labelledby={`${slug}-compensation-heading`} data-testid="section-compensation">
      <div className={`${COLUMN} flex flex-col gap-[calc(60*var(--fx))]`}>
        <SectionIntro id={`${slug}-compensation-heading`} title={overview.title}>
          <p className={BODY}>{overview.intro}</p>
        </SectionIntro>
        <div className="grid grid-cols-1 gap-[calc(32*var(--fx))] lg:grid-cols-2">
          <article className={`${CARD} flex flex-col gap-[calc(32*var(--fx))] xl:min-h-[calc(538*var(--fx))]`}>
            <CardHeading icon={<MdWork className="size-[calc(32*var(--fx))]" aria-hidden="true" />} iconClass="bg-[#ecfffc] text-[#28a291]" title={breakdown.title} subtitle={breakdown.subtitle} />
            <ul className="grid flex-1 grid-cols-1 gap-[calc(20*var(--fx))] sm:grid-cols-2 xl:grid-cols-3">
              {breakdown.items.map(({ title, detail }) => (
                <li key={title} className="flex min-h-[calc(180*var(--fx))] flex-col justify-center gap-2 rounded-[calc(20*var(--fx))] bg-[#fafafa] p-[calc(20*var(--fx))] first:min-h-[calc(212*var(--fx))] sm:min-h-0 sm:first:min-h-0 xl:min-h-[calc(159*var(--fx))] xl:first:min-h-[calc(159*var(--fx))]">
                  <MdPayments className="size-6 text-[#28a291]" aria-hidden="true" />
                  <span className="text-[clamp(16px,1.04vw,20px)] font-extrabold leading-7 text-black">{title}</span>
                  {detail && <span className="text-base font-bold leading-8 text-black">{detail}</span>}
                </li>
              ))}
            </ul>
          </article>

          <article className={`${CARD} flex flex-col gap-[calc(32*var(--fx))]`}>
            <CardHeading icon={<MdInfo className="size-[calc(32*var(--fx))]" aria-hidden="true" />} iconClass="bg-[#fff3f3] text-[#ef4444]" title={risk.title} subtitle={risk.subtitle} />
            {risk.meter && (
              <div className="flex flex-col gap-2">
                <p className="text-sm font-bold text-[#687783]">Your net worth</p>
                <div className="flex h-3 gap-1" aria-hidden="true">
                  <span className="flex-[67] rounded-full bg-[#28a291]" />
                  <span className="flex-[24] rounded-full bg-[#98cfc7]" />
                  <span className="flex-[9] rounded-full bg-[#d5ece9]" />
                </div>
                <p className="text-base font-bold text-[#cc3036]">One stock: most of your net worth</p>
              </div>
            )}
            <ul className="flex flex-1 flex-col justify-between gap-[calc(20*var(--fx))]">
              {risk.items.map((item) => (
                <li key={item} className="flex items-center gap-2 text-base font-extrabold leading-8 text-black">
                  <MdCancel className="size-7 shrink-0 text-[#ef4444]" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </article>

          <article className={`${CARD} flex flex-col gap-[clamp(24px,2.5vw,48px)] xl:min-h-[calc(422*var(--fx))]`}>
            <CardHeading icon={<MdBolt className="size-[calc(32*var(--fx))]" aria-hidden="true" />} iconClass="bg-[#ecfffc] text-[#28a291]" title={plan.title} subtitle={plan.subtitle} />
            <ol className="offer-strategy relative grid grid-cols-1 sm:grid-cols-4 sm:gap-2">
              {plan.steps.map(({ title, detail }, index) => (
                <li key={title} className="relative flex flex-col items-center gap-[calc(20*var(--fx))] text-center">
                  <span aria-hidden="true" className={`grid size-[calc(60*var(--fx))] shrink-0 place-items-center rounded-full text-[14px] font-extrabold sm:size-[clamp(42px,3.125vw,60px)] ${index === 0 ? "bg-[#07695c] text-white" : "bg-[#ecfffc] text-[#07695c]"}`}>{index + 1}</span>
                  <div className="flex flex-col gap-1 sm:gap-2">
                    <p className="text-base font-extrabold leading-8 text-[#1d2826]">{title}</p>
                    <p className="text-base font-semibold leading-8 text-[#687783]">{detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </article>

          <article className={`${CARD} flex flex-col gap-[calc(32*var(--fx))] border-transparent !bg-[#07695c] text-white`}>
            <CardHeading
              icon={<MdWork className="size-[calc(32*var(--fx))]" aria-hidden="true" />}
              iconClass="bg-white/10 text-white"
              title={result.title}
              subtitle={result.subtitle}
              titleClass={`${DISPLAY} text-[clamp(25px,1.667vw,32px)] leading-[1.5] text-white`}
            />
            <ul className="flex flex-1 flex-col justify-between gap-4">
              {result.items.map((item) => (
                <li key={item} className="flex items-center gap-2 text-base font-semibold leading-8">
                  <MdCheckCircle className="size-6 shrink-0 text-[#00ffdd]" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}

function StrategiesSection({ slug, strategies }: Pick<OfferContent, "slug" | "strategies">) {
  const grid = strategies.items.length % 3 === 0 ? "sm:grid-cols-2 xl:grid-cols-3" : "sm:grid-cols-2";
  return (
    <section className={`${GUTTER} ${SECTION_PAD}`} aria-labelledby={`${slug}-equity-heading`} data-testid="section-equity-strategies">
      <div className={`${COLUMN} flex flex-col gap-[calc(60*var(--fx))]`}>
        <SectionIntro id={`${slug}-equity-heading`} title={strategies.title}>
          <p className={BODY}>{strategies.intro}</p>
        </SectionIntro>
        <div className={`grid grid-cols-1 gap-[calc(32*var(--fx))] ${grid}`}>
          {strategies.items.map(({ title, description, highlight }) => (
            <article key={title} className={`${CARD} flex flex-col gap-[calc(32*var(--fx))] !rounded-[calc(20*var(--fx))] xl:min-h-[calc(366*var(--fx))]`}>
              <span className={`${CARD_ICON} bg-[#ecfffc]`}>
                <img src="/images/nris/file-check.svg" alt="" width={32} height={32} />
              </span>
              <div className="flex flex-col gap-2">
                <h3 className="text-xl lg:text-[length:max(16px,calc(20*var(--fx)))] font-extrabold tracking-normal text-black">{title}</h3>
                <p className={BODY}>{description}</p>
                {highlight && <p className="text-lg lg:text-[length:max(16px,calc(18*var(--fx)))] font-extrabold leading-9 text-[#07695c]">{highlight}</p>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorksSection({ slug, steps }: { slug: string; steps: NonNullable<OfferContent["steps"]> }) {
  return (
    <section className={`${GUTTER} ${SECTION_PAD}`} aria-labelledby={`${slug}-steps-heading`} data-testid="section-how-it-works">
      <div className={`${COLUMN} flex flex-col gap-[calc(60*var(--fx))]`}>
        <SectionIntro id={`${slug}-steps-heading`} title={steps.title}>
          <p className={BODY}>{steps.intro}</p>
        </SectionIntro>
        <ol className="flex flex-col gap-[calc(60*var(--fx))]">
          {steps.items.map(({ title, desc, alt }, index) => {
            const imageFirst = index % 2 === 1;
            return (
              <li key={title} className={`grid items-center gap-[calc(32*var(--fx))] lg:gap-[clamp(48px,6.25vw,120px)] ${imageFirst ? "lg:grid-cols-[minmax(0,17fr)_minmax(0,9fr)]" : "lg:grid-cols-[minmax(0,9fr)_minmax(0,17fr)]"}`}>
                <div className={`flex flex-col items-start gap-[calc(32*var(--fx))] ${imageFirst ? "lg:col-start-2 lg:row-start-1" : ""}`}>
                  <span aria-hidden="true" className="hidden size-[clamp(44px,3.125vw,60px)] shrink-0 place-items-center rounded-full bg-[#f6f6f6] text-base font-extrabold text-[#687783] lg:grid">{index + 1}</span>
                  <div className="flex flex-col gap-2">
                    <h3 className={`${H3_48} text-[#1d2826]`}>{title}</h3>
                    <p className={BODY}>{desc}</p>
                  </div>
                </div>
                <picture className={`order-first block lg:order-none ${imageFirst ? "lg:col-start-1 lg:row-start-1" : ""}`}>
                  <source media="(max-width: 1023px)" srcSet={`${STEP_IMAGES}/step-${index + 1}-mobile.webp`} />
                  <img
                    src={`${STEP_IMAGES}/step-${index + 1}.webp`}
                    alt={alt}
                    width={1020}
                    height={660}
                    loading="lazy"
                    className="aspect-[4/3] w-full rounded-[calc(20*var(--fx))] object-cover lg:aspect-[17/11]"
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

export function OfferPage({ content }: { content: OfferContent }) {
  const { slug } = content;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="offer-page min-h-screen bg-white text-[#1d2826]">
      <SharedNavbar
        variant="individual"
        sourcePage={content.sourcePage}
        appearance="figma-on-dark"
        cta={{ label: "Get started", href: SIGNUP_URL }}
        containerClassName={`mx-auto w-full ${GUTTER}`}
        mobilePanelClassName="mx-[calc(20*var(--fx))] sm:mx-[calc(32*var(--fx))]"
      />
      <main>
        <HeroSection slug={slug} hero={content.hero} />
        <OverviewSection slug={slug} overview={content.overview} />
        <StrategiesSection slug={slug} strategies={content.strategies} />
        {content.steps && <HowItWorksSection slug={slug} steps={content.steps} />}
        <div className="hidden sm:block">
          <FaqSection items={content.faqs} testId={`section-${slug}-faq`} />
        </div>
        <section className={`${GUTTER} ${SECTION_PAD} max-sm:pb-[calc(120*var(--fx))]`} aria-labelledby={`${slug}-deadline-heading`} data-testid={`section-${slug}-cta`}>
          <FilingDeadlinePanel headingId={`${slug}-deadline-heading`} buttonTestId="button-cta-final" />
        </section>
      </main>
      <HomeFooter stackOnMobile />
    </div>
  );
}
