import type { ReactNode } from "react";
import SharedNavbar from "@/components/shared-navbar";
import PageBackdrop from "@/components/page-backdrop";
import { SiteFooter } from "@/components/site-footer";

/**
 * Page frame for every /newsletters screen: site navbar, faint green backdrop,
 * content and the shared site footer. The frame is a full-height column and the
 * content grows (flex-1), so the footer sits at the very bottom of the screen
 * however little content a page has, exactly like the blog.
 */
export function NlLayout({ children, sourcePage }: { children: ReactNode; sourcePage: string }) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SharedNavbar variant="individual" sourcePage={sourcePage} />
      <div id="main" className="relative flex-1">
        <PageBackdrop />
        <main className="relative pt-28 pb-16">{children}</main>
      </div>
      <SiteFooter className="mt-20" />
    </div>
  );
}


export const WRAP = "mx-auto max-w-6xl px-6";
export const NARROW = "mx-auto max-w-3xl px-6";
export const EYEBROW = "mb-3 text-xs font-semibold uppercase tracking-wider text-primary";
export const H1 = "hero-fade-up mb-4 text-4xl font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground md:text-5xl";
export const H2 = "text-2xl font-extrabold tracking-[-0.03em] text-foreground md:text-3xl";
export const CARD =
  "rounded-[20px] border border-[#e0e8e5] bg-white p-6 shadow-[0_1px_3px_0_rgb(2_6_23/0.04),0_1px_2px_-1px_rgb(2_6_23/0.06)]";
export const BTN =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#023d35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-60";
export const BTN_GHOST =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#e0e8e5] bg-white px-5 py-3 text-sm font-bold text-primary transition-colors hover:bg-[#f3f6f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-60";
export const INPUT =
  "w-full rounded-xl border border-[#e0e8e5] bg-white px-4 py-3 text-[15px] text-foreground placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30";
