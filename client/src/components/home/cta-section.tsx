import { COLUMN, GUTTER, H2, IMG, TalkToExpertButton } from "./home-ui";

/** Figma "Frame 159" (247:497878): charcoal card, title and button left, photo right (728:281255). */
export function CtaSection() {
  return (
    <section
      className={`bg-white pb-[clamp(60px,6.25vw,120px)] pt-[calc(60*var(--fx))] ${GUTTER}`}
      aria-labelledby="cta-heading"
      data-testid="section-cta"
    >
      <div
        className={`${COLUMN} relative flex flex-col items-center gap-[calc(40*var(--fx))] overflow-hidden rounded-[calc(32*var(--fx))] bg-[#1d2826] px-[calc(20*var(--fx))] pt-[calc(120*var(--fx))] lg:h-[max(440px,calc(734*var(--fx)))] lg:flex-row lg:pl-[max(48px,calc(120*var(--fx)))] lg:pr-0 lg:pt-0`}
      >
        <img
          src={`${IMG}/cta-topographic.svg`}
          alt=""
          width={821}
          height={1071}
          loading="lazy"
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 w-full lg:bottom-auto lg:left-[54.65%] lg:top-[-13.96%] lg:h-[145.7%] lg:w-[48.8%] lg:max-w-none"
        />
        <div className="relative z-10 flex flex-col items-center gap-[calc(60*var(--fx))] text-center text-white lg:w-[max(380px,calc(725*var(--fx)))] lg:items-start lg:text-left">
          <div className="flex flex-col gap-[calc(20*var(--fx))]">
            <h2 id="cta-heading" className={`${H2} text-white [text-wrap:balance]`}>
              Ready to stop overpaying on taxes?
            </h2>
            <p className="text-[16px] font-medium leading-[max(20px,calc(30*var(--fx)))] sm:text-[length:max(16px,calc(18*var(--fx)))] sm:leading-9">
              Answer a few questions about your tax situation and see your flat annual fee instantly.
            </p>
          </div>
          <TalkToExpertButton testId="button-cta-final" />
        </div>
        {/* The desktop and phone frames use different photos. */}
        <div className="relative aspect-[754/788] w-full max-w-[360px] shrink-0 overflow-hidden lg:absolute lg:right-0 lg:top-[4.7%] lg:aspect-[1269/1239] lg:h-[106.95%] lg:w-auto lg:max-w-none">
          <picture>
            <source media="(min-width: 1024px)" srcSet={`${IMG}/cta-advisor.webp`} width={1269} height={1239} />
            <img
              src={`${IMG}/cta-woman.webp`}
              alt="A smiling tax advisor sitting in an armchair"
              width={940}
              height={788}
              loading="lazy"
              decoding="async"
              className="absolute left-[-24.67%] top-0 h-full w-[124.67%] max-w-none lg:left-0 lg:w-full"
            />
          </picture>
        </div>
      </div>
    </section>
  );
}
