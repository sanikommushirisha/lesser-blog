import type { CSSProperties } from "react";
import { IMG } from "./home-ui";

/**
 * Hero background shared by both home hero variants.
 *
 * Desktop (1024px and up): Figma "Frame 321" (455:325247 and 445:131043), 30
 * vertical bars of 73px (65px of colour and an 8px white gap), turned 17.76
 * degrees, with the frosted rectangle over them and the white "Layer Blur"
 * that fades the bottom. The Figma frame is 1920 x 1080; everything here is
 * written in those units and scaled with the page width (--u is one Figma
 * pixel), so the picture is the same at every desktop width, capped at 1920.
 * Bars 1-2 and 28-30 are plain white; the rest fade from light grey or mint
 * to lime.
 *
 * Below 1024px: the phone design's "Pattern" grid.
 */
const WHITE = "#fff";
const bars: { background: string; gap: number }[] = [
  { background: WHITE, gap: 1 },
  { background: WHITE, gap: 1 },
  ...[80.318, 80.318, 94.047, 88.433, 80.318, 74.093, 68.11, 62.97, 59.831, 59.563, 56.107, 49.7, 54.359, 61.343, 60.927, 61.387].map(
    (via) => ({ background: `linear-gradient(180deg,#fafafa 0%,#fafafa ${via}%,#bfff6b 100%)`, gap: 8 }),
  ),
  ...[0, 1, 2].map(() => ({
    background: "linear-gradient(180deg,#fafafa 0%,#fafafa 35.445%,#fff 61.172%,#fff 100%)",
    gap: 8,
  })),
  { background: "linear-gradient(180deg,#86ffbf 0%,#bfff6b 64.69%,#bfff6b 100%)", gap: 8 },
  { background: "linear-gradient(180deg,#86ffbf 0%,#86ffbf 23.924%,#bfff6b 54.462%,#bfff6b 100%)", gap: 8 },
  { background: "linear-gradient(180deg,#86ffbf 0%,#86ffbf 30.364%,#bfff6b 55.01%,#bfff6b 100%)", gap: 8 },
  { background: "linear-gradient(180deg,#86ffbf 0%,#fff 100%)", gap: 8 },
  { background: "linear-gradient(180deg,#c2fadc 0%,#fff 100%)", gap: 8 },
  { background: "linear-gradient(180deg,#ecfff5 0%,#fafafa 100%)", gap: 8 },
  { background: WHITE, gap: 1 },
  { background: WHITE, gap: 1 },
  { background: WHITE, gap: 1 },
];

/** n Figma pixels at the current width. */
const px = (n: number) => `calc(${n} * var(--u))`;

const canvas = {
  containerType: "inline-size",
  "--u": "calc(100cqw / 1920)",
} as CSSProperties;

export function HeroBackground() {
  return (
    <>
      <img
        src={`${IMG}/hero-pattern.svg`}
        alt=""
        aria-hidden="true"
        width={1920}
        height={1315}
        className="pointer-events-none absolute left-1/2 top-[calc(-235*var(--fx))] h-[calc(1315*var(--fx))] w-[calc(1920*var(--fx))] max-w-none -translate-x-1/2 max-sm:ml-[calc(70*var(--fx))] lg:hidden"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 hidden aspect-[1920/1080] w-full -translate-x-1/2 overflow-hidden lg:block"
        style={canvas}
        data-testid="hero-stripes"
      >
        <div
          className="absolute flex items-center justify-center"
          style={{ left: px(-379.23), top: px(-629.78), width: px(2329.098), height: px(2148.589) }}
        >
          <div
            className="flex flex-none items-center"
            style={{ width: px(1920), height: px(1641.14), transform: "rotate(17.76deg)" }}
          >
            {bars.map((b, i) => (
              <div
                key={i}
                className="shrink-0 border-solid border-white"
                style={{
                  width: px(73),
                  height: "100%",
                  boxSizing: "border-box",
                  background: b.background,
                  borderRightWidth: px(b.gap),
                }}
              />
            ))}
          </div>
        </div>
        {/* Figma "Rectangle 280": frosts the bars (backdrop blur over 10% white). */}
        <div
          className="absolute"
          style={{
            left: "calc(50% - 0.5 * var(--u))",
            top: px(540),
            width: px(2481),
            height: px(1402),
            transform: "translate(-50%, -50%)",
            background: "rgba(255,255,255,0.1)",
            backdropFilter: `blur(${px(10)})`,
            WebkitBackdropFilter: `blur(${px(10)})`,
          }}
        />
        {/* Figma "Layer Blur": fades the bars out toward the bottom. */}
        <div
          className="absolute inset-x-0 bg-white"
          style={{ top: px(921), height: px(394), filter: `blur(${px(90)})` }}
        />
      </div>
    </>
  );
}
