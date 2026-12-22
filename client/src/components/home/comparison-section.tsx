import { BODY, GUTTER, IMG, SectionIntro } from "./home-ui";

const ROWS = [
  { area: "Tax expertise", cpa: "Generalist approach", lesser: "Built for equity & complexity", tools: "Misses complex equity details" },
  { area: "Process", cpa: "Manual back-and-forth", lesser: "Intelligent automation, zero friction", tools: "No proactive planning" },
  { area: "Ongoing support", cpa: "File and forget", lesser: "Proactive year-round planning", tools: "High risk of costly errors" },
  { area: "Pricing", cpa: "Hourly billing, no cap", lesser: "Flat annual fee", tools: "Limited expert support" },
  { area: "Tax strategy", cpa: "Reactive", lesser: "Proactive", tools: "Reactive" },
];

const CELL = "px-3 lg:px-[calc(32*var(--fx))]";
/** The two other columns are boxed by a teal outline; on phones they move below the table. */
const CPA = `hidden md:table-cell border-l-4 border-[#28a291] ${CELL}`;
const TOOLS = `hidden md:table-cell border-r-4 border-[#28a291] ${CELL}`;
const LESSER = `bg-[#07695c] ${CELL} max-md:px-4`;

function Point({ good, children }: { good?: boolean; children: string }) {
  return (
    <span className="flex items-center gap-2">
      <img src={`${IMG}/${good ? "check-circle-white" : "close-circle"}.svg`} alt="" width={24} height={24} className="size-6 shrink-0" />
      {children}
    </span>
  );
}

function Pill({ children }: { children: string }) {
  return (
    <span className="inline-block min-w-[155px] rounded-[99px] bg-white/10 px-3 py-2 text-center text-white text-[14px] font-bold leading-6 md:min-w-0 lg:min-w-[calc(155*var(--fx))]">
      {children}
    </span>
  );
}

/** Figma "Frame 181" (851:118397): Lesser against a traditional CPA and generic tax tools. */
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

        <div className="w-full max-w-[max(900px,calc(1380*var(--fx)))] text-white" data-testid="table-comparison">
          <table className="w-full table-fixed border-separate border-spacing-0 text-left text-[16px] font-semibold leading-8">
            <colgroup>
              <col className="w-[40%] md:w-[15%]" />
              <col className="hidden md:table-column" />
              <col />
              <col className="hidden md:table-column" />
            </colgroup>
            <thead>
              {/* The Lesser column starts and ends outside the outline. */}
              <tr aria-hidden="true" className="h-8 lg:h-[calc(48*var(--fx))]">
                <td />
                <td className="hidden md:table-cell" />
                <td className="rounded-t-[20px] bg-[#07695c] md:rounded-none" />
                <td className="hidden md:table-cell" />
              </tr>
              <tr className="align-middle">
                <th scope="col" className="pb-[calc(28*var(--fx))] pt-8 lg:pt-[calc(24*var(--fx))] font-bold">Approach</th>
                <th scope="col" className={`${CPA} border-t-4 pb-[calc(28*var(--fx))] pt-8 lg:pt-[calc(24*var(--fx))]`}>
                  <Pill>Traditional CPA</Pill>
                </th>
                <th scope="col" className={`${LESSER} pb-[calc(28*var(--fx))] pt-8 lg:pt-[calc(24*var(--fx))]`}>
                  <img src={`${IMG}/lesser-logo-white.webp`} alt="Lesser" width={512} height={121} loading="lazy" className="h-auto w-[136px]" />
                </th>
                <th scope="col" className={`${TOOLS} border-t-4 pb-[calc(28*var(--fx))] pt-8 lg:pt-[calc(24*var(--fx))]`}>
                  <Pill>Generic tax tools</Pill>
                </th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.area}>
                  <th scope="row" className="py-4 lg:py-[calc(10*var(--fx))] pr-2 font-bold">{r.area}</th>
                  <td className={`${CPA} py-4 lg:py-[calc(10*var(--fx))]`}><Point>{r.cpa}</Point></td>
                  <td className={`${LESSER} py-4 lg:py-[calc(10*var(--fx))]`}><Point good>{r.lesser}</Point></td>
                  <td className={`${TOOLS} py-4 lg:py-[calc(10*var(--fx))]`}><Point>{r.tools}</Point></td>
                </tr>
              ))}
              <tr aria-hidden="true" className="h-4">
                <td />
                <td className={`${CPA} border-b-4`} />
                <td className="bg-[#07695c]" />
                <td className={`${TOOLS} border-b-4`} />
              </tr>
              <tr aria-hidden="true" className="h-8 lg:h-[calc(48*var(--fx))]">
                <td />
                <td className="hidden md:table-cell" />
                <td className="rounded-b-[20px] bg-[#07695c] md:rounded-none" />
                <td className="hidden md:table-cell" />
              </tr>
            </tbody>
          </table>

          {/* Phones: the other two options under the Lesser column, as in the phone frame. */}
          <div className="ml-[40%] flex flex-col gap-8 px-4 pt-8 text-[16px] font-semibold leading-8 md:hidden">
            {(["cpa", "tools"] as const).map((key) => (
              <div key={key} className="flex flex-col gap-8">
                <h3><Pill>{key === "cpa" ? "Traditional CPA" : "Generic tax tools"}</Pill></h3>
                <ul className="flex flex-col gap-8">
                  {ROWS.map((r) => (
                    <li key={r.area}>
                      <span className="sr-only">{r.area}: </span>
                      <Point>{r[key]}</Point>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
