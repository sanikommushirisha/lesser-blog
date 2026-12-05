import { GUTTER, IMG, TalkToExpertButton } from "./home-ui";

/** Figma "Frame 159" (247:497597): headline, subtitle and button left, family photo right. */
export function HeroSection() {
  return (
    <section
      className="relative overflow-hidden bg-white pt-[104px] lg:flex lg:min-h-[min(1080px,100svh)] lg:items-center lg:pb-20 lg:pt-[120px]"
      data-testid="section-hero"
    >
      <img
        src={`${IMG}/hero-pattern.svg`}
        alt=""
        aria-hidden="true"
        width={1920}
        height={1315}
        className="pointer-events-none absolute left-1/2 top-[-235px] h-[1315px] w-[1920px] max-w-none -translate-x-1/2"
      />
      {/* Figma "Layer Blur": fades the grid out at the bottom. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[-200px] h-[394px] bg-white blur-[90px]"
      />

      <div
        className={`relative mx-auto flex w-full max-w-[1920px] flex-col items-center gap-10 ${GUTTER} lg:flex-row lg:gap-[clamp(48px,6.25vw,120px)]`}
      >
        <div className="flex w-full flex-col items-center gap-[clamp(32px,3.1vw,60px)] text-center lg:w-[46%] lg:max-w-[734px] lg:shrink-0 lg:items-start lg:text-left">
          <div className="flex flex-col gap-5 lg:gap-8">
            <h1
              className="hero-fade-up text-[clamp(44px,4.7vw,90px)] font-extrabold leading-[1.15] tracking-[-0.04em] text-[#1d2826]"
              data-testid="text-hero-heading"
            >
              Tax Filing and Planning for <span className="text-[#28a291] lg:whitespace-nowrap">business owners</span>
            </h1>
            <p
              className="hero-fade-up text-[16px] font-medium leading-[30px] text-[#1d2826] sm:text-[18px] sm:leading-[36px]"
              data-testid="text-hero-subheading"
            >
              File your taxes and explore strategies to take control of your financial future.
              <br className="hidden sm:block" /> Expert CPAs. Modern software. Audit Guarantee. Faster
              Response.
            </p>
          </div>
          <TalkToExpertButton className="hero-fade-up" testId="button-hero-cta" />
        </div>

        <div className="relative -mx-5 h-[283px] w-[calc(100%+40px)] overflow-hidden sm:mx-0 sm:h-[420px] sm:w-full sm:rounded-[20px] lg:h-[clamp(420px,34.6vw,664px)] lg:flex-1">
          <img
            src={`${IMG}/hero-family.webp`}
            alt="A smiling family of four on a sofa, the parents and two young children waving"
            width={2400}
            height={907}
            {...{ fetchpriority: "high" }}
            decoding="async"
            className="absolute inset-0 size-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}
