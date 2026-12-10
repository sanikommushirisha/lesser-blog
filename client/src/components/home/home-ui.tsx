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
export const GUTTER = "px-5 sm:px-8 lg:px-[calc(120*var(--fx))]";
/** Content column: 1680px at 1920. */
export const COLUMN = "mx-auto w-full";

/**
 * Display type: Parafina Trial Bold S, as in the Figma file. Sizes and line
 * heights are the Figma values at 1920px (desktop frame) and 440px (phone
 * frame). Below 1024px they blend linearly between the two frames:
 * fluid(min, max) = clamp(min, min - (max-min)/1480*440 + (max-min)/1480*100vw, max).
 * From 1024px up they follow the Figma pixel (see --fx in index.css), so a
 * laptop shows the 1920 design scaled down, with a floor to stay readable.
 */
export const DISPLAY = "font-display font-bold tracking-normal";
/** Hero title: 100px (phone 60px), automatic line height. */
export const H1 = `${DISPLAY} text-[clamp(60px,calc(48.108px_+_2.7027vw),100px)] leading-[1.3] lg:text-[length:max(56px,calc(100*var(--fx)))]`;
/** Section titles: 80px / 120px line (phone 48px / 80px). */
export const H2 = `${DISPLAY} text-[clamp(48px,calc(38.486px_+_2.1622vw),80px)] leading-[clamp(80px,calc(68.108px_+_2.7027vw),120px)] lg:text-[length:max(48px,calc(80*var(--fx)))] lg:leading-[max(78px,calc(120*var(--fx)))]`;
/** Card and step titles: 48px / 80px line (phone 32px / 64px). */
export const H3_48 = `${DISPLAY} text-[clamp(32px,calc(27.243px_+_1.0811vw),48px)] leading-[clamp(64px,calc(59.243px_+_1.0811vw),80px)] lg:text-[length:max(29px,calc(48*var(--fx)))] lg:leading-[max(52px,calc(80*var(--fx)))]`;
/** Plan and feature titles: 32px / 64px line on every screen. */
export const H3_32 = `${DISPLAY} text-[length:max(19px,calc(32*var(--fx)))] leading-[max(42px,calc(64*var(--fx)))]`;
/** Amounts in cards and tiles: 48px / 80px line on every screen. */
export const AMOUNT_48 = `${DISPLAY} text-[length:max(29px,calc(48*var(--fx)))] leading-[max(52px,calc(80*var(--fx)))]`;
/** Plan prices: 60px / 100px line on every screen. */
export const PRICE_60 = `${DISPLAY} text-[length:max(36px,calc(60*var(--fx)))] leading-[max(65px,calc(100*var(--fx)))]`;
/** Body text ("18 Medium", 36px line height). */
export const BODY = "font-medium text-[16px] leading-[max(20px,calc(30*var(--fx)))] sm:text-[length:max(16px,calc(18*var(--fx)))] sm:leading-[max(23px,calc(36*var(--fx)))]";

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
    <div className={`flex flex-col gap-[calc(20*var(--fx))] ${centered ? "items-center text-center" : "items-start"} ${className}`}>
      <h2 id={id} className={`${H2} ${titleClassName} [text-wrap:balance]`}>
        {title}
      </h2>
      {children && <div className={`${BODY} ${centered ? "max-w-[calc(1426*var(--fx))]" : ""}`}>{children}</div>}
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
      className={`inline-flex h-[max(40px,calc(52*var(--fx)))] items-center justify-center gap-2 rounded-[calc(99*var(--fx))] px-[calc(40*var(--fx))] text-[14px] font-extrabold leading-6 transition-colors ${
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
