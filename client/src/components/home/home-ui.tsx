import type { ReactNode } from "react";

/**
 * Shared pieces of the home page built from the Figma "Lesser Tax Website"
 * file (desktop frame 247:497595, phone frame 375:99984). Sizes are the
 * Figma values at 1920px wide and scale down with the screen through clamp().
 *
 * Titles and prices use the design's display font, Parafina Trial Bold S
 * (public/fonts); everything else is Plus Jakarta Sans.
 */

export const IMG = "/images/home-v2";
export const SIGNUP_URL = "https://lesser.tax/app/auth/sign-up";

/** Page gutter: 120px at 1920 (Figma), 20px on phones. */
export const GUTTER = "px-5 sm:px-8 lg:px-12 2xl:px-[120px]";
/** Content column: 1680px at 1920. */
export const COLUMN = "mx-auto w-full max-w-[1680px]";

/**
 * Display type: Parafina Trial Bold S, as in the Figma file. Sizes and line
 * heights are the Figma values at 1920px (desktop frame) and 440px (phone
 * frame), blended linearly in between and held outside that range.
 * fluid(min, max) = clamp(min, min - (max-min)/1480*440 + (max-min)/1480*100vw, max).
 */
export const DISPLAY = "font-display font-bold tracking-normal";
/** Hero title: 100px (phone 60px), automatic line height. */
export const H1 = `${DISPLAY} text-[clamp(60px,calc(48.108px_+_2.7027vw),100px)] leading-[1.3]`;
/** Section titles: 80px / 120px line (phone 48px / 80px). */
export const H2 = `${DISPLAY} text-[clamp(48px,calc(38.486px_+_2.1622vw),80px)] leading-[clamp(80px,calc(68.108px_+_2.7027vw),120px)]`;
/** Card and step titles: 48px / 80px line (phone 32px / 64px). */
export const H3_48 = `${DISPLAY} text-[clamp(32px,calc(27.243px_+_1.0811vw),48px)] leading-[clamp(64px,calc(59.243px_+_1.0811vw),80px)]`;
/** Plan and feature titles: 32px / 64px line on every screen. */
export const H3_32 = `${DISPLAY} text-[32px] leading-[64px]`;
/** Amounts in cards and tiles: 48px / 80px line on every screen. */
export const AMOUNT_48 = `${DISPLAY} text-[48px] leading-[80px]`;
/** Plan prices: 60px / 100px line on every screen. */
export const PRICE_60 = `${DISPLAY} text-[60px] leading-[100px]`;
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
  label = "Talk to an expert",
  className = "",
  testId,
  href = SIGNUP_URL,
  onClick,
}: {
  light?: boolean;
  /** Where the button goes; the sign-up screen unless a page passes its own (for example with UTM tags). */
  href?: string;
  onClick?: () => void;
  /** Button text; the design's default is "Talk to an expert". */
  label?: string;
  className?: string;
  testId?: string;
}) {
  return (
    <a
      href={href}
      onClick={onClick}
      data-testid={testId}
      className={`inline-flex h-[52px] items-center justify-center gap-2 rounded-[99px] px-10 text-[14px] font-extrabold leading-6 transition-colors ${
        light
          ? "bg-white text-[#07695c] hover:bg-white/90"
          : "bg-[#07695c] text-white hover:bg-[#055247]"
      } ${className}`}
    >
      {label}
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
