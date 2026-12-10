import { BODY, GUTTER, H3_48, IMG, SectionIntro } from "./home-ui";

const TRADITIONAL = ["Generalist approach", "Manual back-and-forth", "File and forget", "Hourly billing, no cap"];
const LESSER = [
  "Built for equity & complexity",
  "Intelligent automation, zero friction",
  "Proactive year-round planning",
  "Flat annual fee",
];

function Card({ lesser }: { lesser: boolean }) {
  const items = lesser ? LESSER : TRADITIONAL;
  return (
    <div
      className={`flex flex-1 flex-col overflow-hidden rounded-[calc(20*var(--fx))] ${lesser ? "bg-[#07695c]" : "bg-[#25312f]"}`}
      data-testid={lesser ? "card-comparison-lesser" : "card-comparison-traditional"}
    >
      <div className="flex flex-col gap-[calc(32*var(--fx))] p-[calc(32*var(--fx))]">
        <h3
          className={`w-fit rounded-[calc(99*var(--fx))] bg-white px-2 py-1 text-center text-[14px] font-extrabold leading-6 sm:min-w-[calc(155*var(--fx))] ${
            lesser ? "text-[#07695c]" : "text-[#778491]"
          }`}
        >
          {lesser ? "The lesser way" : "Traditional CPA"}
        </h3>
        <ul className="flex flex-col gap-[calc(32*var(--fx))]">
          {items.map((t) => (
            <li key={t} className="flex items-center gap-2 text-[16px] font-semibold leading-8 text-white">
              <img
                src={`${IMG}/${lesser ? "check-circle-white" : "close-circle"}.svg`}
                alt=""
                width={28}
                height={28}
                className="size-7 shrink-0"
              />
              {t}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-auto flex items-center justify-between gap-4 border-t-[3px] border-dashed border-white p-[calc(32*var(--fx))]">
        <p className="text-[14px] font-extrabold leading-6 text-white">TAX STRATEGY</p>
        <p
          className={`${H3_48} ${
            lesser ? "text-white" : "text-[#ff3838]"
          }`}
        >
          {lesser ? "PROACTIVE" : "REACTIVE"}
        </p>
      </div>
    </div>
  );
}

/** Figma "Frame 161" (247:497653): dark section, Traditional CPA vs the Lesser way. */
export function ComparisonSection() {
  return (
    <section
      className={`bg-[#1d2826] py-[clamp(80px,6.25vw,120px)] ${GUTTER}`}
      aria-labelledby="comparison-heading"
      data-testid="section-comparison"
    >
      <div className="mx-auto flex w-full flex-col items-center gap-[calc(60*var(--fx))]">
        <SectionIntro
          id="comparison-heading"
          titleClassName="text-white"
          title={
            <>
              Why choose <span className="text-[#00ffdd]">Lesser?</span>
            </>
          }
        >
          <p className={`${BODY} text-white`}>
            See how we compare to a traditional CPA across the areas that matter most.
          </p>
        </SectionIntro>
        {/* Phones show the Lesser card first, as in the phone frame. */}
        <div className="flex w-full max-w-[calc(1058*var(--fx))] flex-col-reverse gap-[calc(40*var(--fx))] md:flex-row">
          <Card lesser={false} />
          <Card lesser />
        </div>
      </div>
    </section>
  );
}
