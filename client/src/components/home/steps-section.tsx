import { BODY, COLUMN, GUTTER, H3_48, IMG, SectionIntro } from "./home-ui";

const STEPS = [
  {
    title: "Upload your tax forms",
    body: "Snap a pic or upload your tax forms into Lesser. We'll parse your forms and start prepping your return!",
    img: "step-1.webp",
    w: 1310,
    h: 942,
    alt: "Upload screen with a W-2 and a prior-year return parsed and a 1099 being read",
  },
  {
    title: "Maximize your tax savings",
    body: "We scan your financials and uncover every deduction and credit you're entitled to, strategies most filers miss.",
    img: "step-2.webp",
    w: 1330,
    h: 826,
    alt: "Savings found card showing $8,734 across three strategies, including real estate depreciation and a home office deduction",
  },
  {
    title: "Expert review & file",
    body: "A dedicated CPA reviews every detail, answers your questions, and files with the IRS, guaranteed accurate.",
    img: "step-3.webp",
    w: 1400,
    h: 949,
    alt: "Return filed with the IRS: CPA review, e-file and acceptance dates, with the reviewing CPA's name",
  },
];

/**
 * Figma "Frame 163" (247:497706): three numbered steps, text beside a mint
 * card with the woven pattern (step-pattern.webp is the design's tile and
 * its 90 degree turn, at 5% opacity) and a product screenshot.
 */
export function StepsSection() {
  return (
    <section
      id="how-it-works"
      className={`bg-white py-[calc(60*var(--fx))] ${GUTTER}`}
      aria-labelledby="steps-heading"
      data-testid="section-how-it-works"
    >
      <div className={`${COLUMN} flex flex-col gap-[calc(60*var(--fx))]`}>
        <SectionIntro
          id="steps-heading"
          className="mx-auto max-w-[calc(1240*var(--fx))]"
          title="Modern tech + human experts, so you file with confidence"
        >
          <p className="text-[#1d2826]">
            Join tens of thousands of happy filers getting expert-quality returns with zero hassle.
          </p>
        </SectionIntro>

        <ol className="flex flex-col gap-[calc(60*var(--fx))]">
          {STEPS.map((s, i) => {
            const imageFirst = i === 1;
            return (
              <li
                key={s.title}
                className={`flex flex-col gap-[calc(32*var(--fx))] lg:items-center lg:gap-[clamp(48px,6.25vw,120px)] ${
                  imageFirst ? "lg:flex-row-reverse" : "lg:flex-row"
                }`}
                data-testid={`step-${i + 1}`}
              >
                <div className="flex flex-col gap-[calc(32*var(--fx))] lg:w-[32%] lg:max-w-[calc(540*var(--fx))] lg:shrink-0">
                  <span
                    aria-hidden="true"
                    className="flex size-[calc(60*var(--fx))] items-center justify-center rounded-[calc(99*var(--fx))] bg-[#f6f6f6] text-[16px] font-extrabold leading-7 text-[#778491]"
                  >
                    {i + 1}
                  </span>
                  <div className="flex flex-col gap-2 text-[#1d2826]">
                    <h3 className={H3_48}>{s.title}</h3>
                    <p className={BODY}>{s.body}</p>
                  </div>
                </div>

                <div
                  className="order-first flex h-[calc(300*var(--fx))] flex-1 items-center justify-center overflow-hidden rounded-[calc(20*var(--fx))] bg-[#dfffed] bg-[length:270px_135px] bg-repeat px-[calc(24*var(--fx))] py-[calc(24*var(--fx))] sm:h-[calc(460*var(--fx))] lg:order-none lg:h-[clamp(460px,34.4vw,660px)] lg:px-[clamp(40px,6.25vw,120px)] lg:py-[calc(60*var(--fx))]"
                  style={{ backgroundImage: `url(${IMG}/step-pattern.webp)`, backgroundPosition: "-30px -204px" }}
                >
                  <img
                    src={`${IMG}/${s.img}`}
                    alt={s.alt}
                    width={s.w}
                    height={s.h}
                    loading="lazy"
                    decoding="async"
                    className="h-auto max-h-full w-auto max-w-full"
                  />
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
