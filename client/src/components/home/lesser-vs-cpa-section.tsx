import { Check, X } from "lucide-react";
import { COLUMN, GUTTER, IMG, SectionIntro } from "./home-ui";

export type LesserVsCpaRow = { feature: string; lesser: string | boolean; traditional: string | boolean };

/**
 * "Lesser vs Traditional CPA" on the dark band (#1d2826): the Figma comparison
 * table used by the business pages. Rows are passed in by each page; true and
 * false show the white tick and the red cross.
 */
export function LesserVsCpaSection({
  rows,
  headingId,
  testId,
  className = "",
}: {
  rows: LesserVsCpaRow[];
  headingId: string;
  testId: string;
  /** Extra classes for the section, such as the page's vertical padding. */
  className?: string;
}) {
  return (
    <section className={`${GUTTER} bg-[#1d2826] text-white ${className}`} aria-labelledby={headingId} data-testid={testId}>
      <div className={`${COLUMN} flex flex-col items-center gap-[calc(60*var(--fx))]`}>
        <SectionIntro id={headingId} titleClassName="text-white" title={<><span className="text-[#00ffdd]">Lesser</span> vs Traditional CPA</>}>
          <p className="text-lg lg:text-[length:max(16px,calc(18*var(--fx)))] font-medium leading-9">See why thousands of businesses are switching.</p>
        </SectionIntro>
        <div className="w-full max-w-[calc(1110*var(--fx))] overflow-hidden rounded-[calc(20*var(--fx))] bg-[#25312f]">
          <table className="w-full table-fixed border-collapse text-center">
            <colgroup>
              <col className="w-[34%] sm:w-[27%] md:w-[24%]" />
              <col />
              <col />
            </colgroup>
            <thead>
              <tr className="h-[calc(72*var(--fx))] border-b border-white/10">
                <th scope="col"><span className="sr-only">Feature</span></th>
                <th scope="col" className="bg-[#07695c] px-2">
                  <img src={`${IMG}/lesser-logo-white.webp`} alt="Lesser" width={86} height={20} loading="lazy" className="mx-auto h-auto" />
                </th>
                <th scope="col" className="px-2 text-base font-extrabold">Others</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ feature, lesser, traditional }) => (
                <tr key={feature} className="h-[clamp(90px,6.25vw,120px)] border-b border-white/10 last:border-0">
                  <th scope="row" className="px-2 text-left sm:px-3 text-sm font-extrabold leading-6 md:text-center">{feature}</th>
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
