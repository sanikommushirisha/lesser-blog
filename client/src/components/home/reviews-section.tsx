import { GOOGLE_PROFILE_LINK, GOOGLE_REVIEWS } from "@/components/google-reviews-section";
import { COLUMN, GUTTER, IMG, SectionIntro } from "./home-ui";

/** Avatar tints for the initials, in the design's pastel. */
const TINTS = ["#fbe6f8", "#e2f3ff", "#fff3d6", "#e3fbef", "#ece8ff", "#ffe6e1"];

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

function Stars({ size }: { size: number }) {
  return (
    <span className="flex items-center gap-1" role="img" aria-label="5 out of 5 stars">
      {[0, 1, 2, 3, 4].map((i) => (
        <img key={i} src={`${IMG}/star.svg`} alt="" width={size} height={size} style={{ width: size, height: size }} />
      ))}
    </span>
  );
}

/**
 * Figma "Frame 37" (247:497831): the same six Google reviews other pages show
 * (GOOGLE_REVIEWS), in the design's cards. The design's subtitle repeated
 * another section's copy, so it is left out.
 */
export function ReviewsSection({ description }: { description?: string } = {}) {
  return (
    <section
      className={`bg-white py-[60px] ${GUTTER}`}
      aria-labelledby="reviews-heading"
      data-testid="section-google-reviews"
    >
      <div className={`${COLUMN} flex flex-col items-center gap-[60px]`}>
        <SectionIntro id="reviews-heading" title="Trusted by Clients on Google">
          {description && <p>{description}</p>}
        </SectionIntro>

        <a
          href={GOOGLE_PROFILE_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="-mt-5 flex flex-col items-center gap-x-5 gap-y-3 text-[#1d2826] sm:flex-row"
          data-testid="link-google-rating"
        >
          <Stars size={32} />
          <span className="text-[16px] font-semibold leading-8 text-[#778491] underline-offset-4 hover:underline">
            Read all our reviews on Google
          </span>
        </a>

        <ul className="grid w-full grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
          {GOOGLE_REVIEWS.map((r, i) => (
            <li
              key={r.id}
              className="flex flex-col justify-between gap-10 rounded-[20px] border border-[#eee] bg-white p-8 shadow-[4px_4px_10px_rgba(0,0,0,0.06)]"
            >
              <div className="flex flex-col gap-5">
                <Stars size={24} />
                <blockquote className="text-[16px] font-medium leading-8 text-[#1d2826]">{r.quote}</blockquote>
              </div>
              <p className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-[99px] text-[12px] font-extrabold leading-5 text-[#1d2826]"
                  style={{ backgroundColor: TINTS[i % TINTS.length] }}
                >
                  {initials(r.name)}
                </span>
                <span className="text-[16px] font-extrabold leading-8 text-[#1d2826]">{r.name}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
