import type { ReactNode } from "react";

/**
 * Shared pieces of the home page built from the Figma "Lesser Tax Website"
 * file (desktop frame 247:497595, phone frame 375:99984). Sizes are the
 * Figma values at 1920px wide and scale down with the screen through clamp().
 *
 * The design's display font (Parafina) is not licensed for the site, so
 * titles use Plus Jakarta Sans ExtraBold, the site's existing display face.
 */

export const IMG = "/images/home-v2";
export const SIGNUP_URL = "https://lesser.tax/app/auth/sign-up";

/** Page gutter: 120px at 1920 (Figma), 20px on phones. */
export const GUTTER = "px-5 sm:px-8 lg:px-12 2xl:px-[120px]";
/** Content column: 1680px at 1920. */
export const COLUMN = "mx-auto w-full max-w-[1680px]";

/** 80px section titles in Figma ("80 Parafina Bold"). */
export const H2 =
  "font-extrabold tracking-[-0.035em] text-[clamp(36px,4.17vw,80px)] leading-[1.2]";
/** 48px titles ("48 Parafina Bold"). */
export const H3_48 = "font-extrabold tracking-[-0.03em] text-[clamp(28px,2.5vw,48px)] leading-[1.25]";
/** 32px titles ("32 Parafina Bold"). */
export const H3_32 = "font-extrabold tracking-[-0.03em] text-[clamp(22px,1.67vw,32px)] leading-[1.4]";
/** Body text ("18 Medium", 36px line height). */
export const BODY = "font-medium text-[16px] leading-[30px] sm:text-[18px] sm:leading-[36px]";

export function SectionIntro({
  title,
  children,
  align = "center",
  className = "",
  titleClassName = "text-[#1d2826]",
  id,
}: {
  title: ReactNode;
  children?: ReactNode;
  align?: "center" | "left";
  className?: string;
  titleClassName?: string;
  id?: string;
}) {
  const centered = align === "center";
  return (
    <div className={`flex flex-col gap-5 ${centered ? "items-center text-center" : "items-start"} ${className}`}>
      <h2 id={id} className={`${H2} ${titleClassName} [text-wrap:balance]`}>
        {title}
      </h2>
      {children && <div className={`${BODY} ${centered ? "max-w-[1426px]" : ""}`}>{children}</div>}
    </div>
  );
}

/** "Buttons" component: teal pill, 52px tall, arrow icon. */
export function TalkToExpertButton({
  light = false,
  className = "",
  testId,
}: {
  light?: boolean;
  className?: string;
  testId?: string;
}) {
  return (
    <a
      href={SIGNUP_URL}
      data-testid={testId}
      className={`inline-flex h-[52px] items-center justify-center gap-2 rounded-[99px] px-10 text-[14px] font-extrabold leading-6 transition-colors ${
        light
          ? "bg-white text-[#07695c] hover:bg-white/90"
          : "bg-[#07695c] text-white hover:bg-[#055247]"
      } ${className}`}
    >
      Talk to an expert
      <img
        src={`${IMG}/${light ? "arrow-right-teal" : "arrow-right"}.svg`}
        alt=""
        width={16}
        height={16}
        className="size-4"
      />
    </a>
  );
}
