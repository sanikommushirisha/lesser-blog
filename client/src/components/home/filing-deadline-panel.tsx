import { COLUMN, H2, IMG, TalkToExpertButton } from "./home-ui";

export function FilingDeadlinePanel({
  headingId,
  buttonTestId,
  buttonLabel,
}: {
  headingId: string;
  buttonTestId: string;
  /** Replaces "Talk to an expert" (the real estate page says "Start your return"). */
  buttonLabel?: string;
}) {
  return (
    <div className={`${COLUMN} relative isolate flex min-h-[clamp(880px,237.5vw,1045px)] flex-col items-center overflow-hidden rounded-[calc(32*var(--fx))] bg-[#1d2826] px-[clamp(24px,6.25vw,120px)] pt-[clamp(70px,27.27vw,120px)] text-center text-white lg:min-h-[clamp(360px,38.23vw,734px)] lg:justify-center lg:bg-[#25312f] lg:py-[calc(64*var(--fx))]`}>
      <img
        src={`${IMG}/cta-topographic.svg`}
        alt=""
        width={821}
        height={1071}
        loading="lazy"
        className="pointer-events-none absolute -right-[30%] bottom-0 -z-10 h-[85%] w-auto max-w-none lg:-top-[13.96%] lg:-right-[3.45%] lg:h-[145.7%] lg:w-[48.8%]"
      />
      <div className="flex w-full max-w-[calc(1440*var(--fx))] flex-col gap-[calc(20*var(--fx))]">
        <h2 id={headingId} data-testid="text-deadline-heading" className={`${H2} text-white`}>Don't miss your filing deadline</h2>
        <p className="flex flex-col justify-center gap-[calc(20*var(--fx))] text-lg lg:text-[length:max(16px,calc(18*var(--fx)))] font-medium leading-9 lg:flex-row lg:flex-wrap">
          <span>Calendar-year partnerships and S corporations generally file by March 15.</span>
          <span>Calendar-year C corporations generally file by April 15. Start now to file on time.</span>
        </p>
      </div>
      <TalkToExpertButton label={buttonLabel} className="mt-[calc(40*var(--fx))] shrink-0 lg:mt-[clamp(32px,3.125vw,60px)]" testId={buttonTestId} />
      <img
        src={`${IMG}/cta-woman.webp`}
        alt=""
        width={940}
        height={788}
        loading="lazy"
        className="mt-auto w-[calc(100%+112px)] max-w-[calc(464*var(--fx))] self-center lg:hidden"
      />
    </div>
  );
}
