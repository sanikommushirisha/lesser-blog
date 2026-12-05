import { COLUMN, GUTTER, H2, IMG, TalkToExpertButton } from "./home-ui";

/** Figma "Frame 159" (247:497878): dark green card, title and button left, photo right. */
export function CtaSection() {
  return (
    <section
      className={`bg-white pb-[clamp(60px,6.25vw,120px)] pt-[60px] ${GUTTER}`}
      aria-labelledby="cta-heading"
      data-testid="section-cta"
    >
      <div
        className={`${COLUMN} relative flex flex-col items-center gap-10 overflow-hidden rounded-[32px] bg-[#1a342f] px-5 pt-[60px] lg:h-[clamp(560px,38.2vw,734px)] lg:flex-row lg:gap-[clamp(48px,6.25vw,120px)] lg:pl-[clamp(48px,6.25vw,120px)] lg:pr-0 lg:pt-0`}
      >
        <img
          src={`${IMG}/cta-topographic.svg`}
          alt=""
          width={821}
          height={1071}
          loading="lazy"
          aria-hidden="true"
          className="pointer-events-none absolute left-[54.65%] top-[-13.96%] hidden h-[145.7%] w-[48.8%] max-w-none lg:block"
        />
        <div className="relative flex flex-1 flex-col items-center gap-10 text-center text-white lg:h-[446px] lg:items-start lg:justify-between lg:text-left">
          <div className="flex flex-col gap-5">
            <h2 id="cta-heading" className={`${H2} text-white [text-wrap:balance]`}>
              Ready to stop overpaying on taxes?
            </h2>
            <p className="text-[16px] font-medium leading-[30px] sm:text-[18px] sm:leading-9">
              Answer a few questions about your tax situation and see your flat annual fee instantly.
            </p>
          </div>
          <TalkToExpertButton testId="button-cta-final" />
        </div>
        <div className="relative aspect-[754/788] w-full max-w-[360px] shrink-0 overflow-hidden lg:h-full lg:w-auto lg:max-w-none">
          <img
            src={`${IMG}/cta-woman.webp`}
            alt="A smiling woman in a striped shirt sitting in an armchair"
            width={940}
            height={788}
            loading="lazy"
            decoding="async"
            className="absolute left-[-24.67%] top-0 h-full w-[124.67%] max-w-none"
          />
        </div>
      </div>
    </section>
  );
}
