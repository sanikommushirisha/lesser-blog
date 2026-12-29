// Which sign-up pop-up a page shows. Only ids here: the words and pictures are
// in copy.tsx, which loads with the dialog, so a page that never opens a pop-up
// stays light.
//
// Every page not listed has no pop-up at all, not even the 20% one: the business
// pages (we are not selling business filing right now), privacy, terms, a booking
// in progress, newsletter preferences and the Studio.

import type { PopupId } from "../popup-rules";

export type CopyId =
  | "home" | "nris" | "marketplace" | "experts"
  | "nextdoor" | "google" | "broadcom" | "coupa" | "infosys" | "riverislands"
  | "tools" | "estimator" | "rsu" | "k401" | "ticker" | "glossary" | "passport"
  | "blog-rsu" | "blog-accounts" | "blog-back" | "blog-itr" | "blog-passport" | "blog"
  | "webinars" | "newsletters";

/** `id` is what "filled in" and "already shown in this tab" count by. All articles share one, but on the blog
 *  "shown" counts by page (site-popups.tsx), so each guide shows it once. */
export interface PagePopup {
  id: PopupId;
  copy: CopyId;
}

const EXACT: Record<string, PagePopup> = {
  "/": { id: "home", copy: "home" },
  "/nris": { id: "nris", copy: "nris" },
  "/marketplace": { id: "marketplace", copy: "marketplace" },
  "/dashboard": { id: "home", copy: "home" },
  "/dashboard/taxation": { id: "home", copy: "home" },
  "/dashboard/investments": { id: "home", copy: "home" },
  "/dashboard/marketplace": { id: "marketplace", copy: "marketplace" },
  "/dashboard/tax-experts": { id: "experts", copy: "experts" },
  "/dashboard/passport-experts": { id: "passport", copy: "passport" },
  "/offers/nextdoor": { id: "offers", copy: "nextdoor" },
  "/offers/google": { id: "offers", copy: "google" },
  "/offers/broadcom": { id: "offers", copy: "broadcom" },
  "/offers/coupa": { id: "offers", copy: "coupa" },
  "/offers/infosys": { id: "offers", copy: "infosys" },
  // River Islands is a town in California, not an employer.
  "/offers/riverisland": { id: "offers", copy: "riverislands" },
  "/tools": { id: "tools", copy: "tools" },
  "/tools/tax-estimator": { id: "estimator", copy: "estimator" },
  "/tools/rsu-calculator": { id: "rsu", copy: "rsu" },
  "/tools/401k-calculator": { id: "k401", copy: "k401" },
  "/tools/tax-glossary": { id: "glossary", copy: "glossary" },
  "/newsletters": { id: "newsletters", copy: "newsletters" },
};

const PATTERNS: [RegExp, PagePopup][] = [
  [/^\/tax-ticker(\/[^/]+)?$/, { id: "ticker", copy: "ticker" }],
  [/^\/tools\/indian-passport-forms(\/[^/]+)?$/, { id: "passport", copy: "passport" }],
  [/^\/webinars(\/[^/]+)?$/, { id: "webinars", copy: "webinars" }],
  [/^\/dashboard\/tax-experts\/[^/]+$/, { id: "experts", copy: "experts" }],
  [/^\/dashboard\/passport-experts\/[^/]+$/, { id: "passport", copy: "passport" }],
];

/** Article topics, read from the slug, so new posts get the right pop-up on their own. First match wins. */
const TOPICS: [RegExp, CopyId][] = [
  [/passport|\boci\b|\bvfs\b|annexure|tatkaal|police-verification/, "blog-passport"],
  [/moving-back|moved-back|back-india|returning-nri|rnor|moving-to-india|relocate-india|might-leave-the-us|exit-tax/, "blog-back"],
  [/\brsus?\b|\bespp\b|\bisos?\b|\bnsos?\b|\bnqdc\b|\b83b\b|10b5|\bipo\b|lockup|tender-offer|stock-option|vested|concentrated-stock|startup-stock|supplemental-wage|\bqsbs\b/, "blog-rsu"],
  [/\bitr\b|\btds\b|dtaa|treaty|\bpan-|section-54|advance-tax|15ca|173b|(sell|sells)-(inherited-)?property/, "blog-itr"],
  [/fbar|fatca|8938|8621|pfic|mutual-fund|demat|gold-bond|\bppf\b|\bulip\b|\bnro\b|fast-ds|streamlined|voluntary-disclosure|india-accounts|parents-account|nri-india-income|3520/, "blog-accounts"],
];

export function blogCopy(slug: string): CopyId {
  return TOPICS.find(([re]) => re.test(slug))?.[1] ?? "blog";
}

/** The pop-up for a path on lesser.tax, blog included ("/blog/..."), or null for none. */
export function popupFor(rawPath: string): PagePopup | null {
  const path = rawPath.replace(/\/+$/, "") || "/";
  const blog = /^\/blog(?:\/(.*))?$/.exec(path);
  if (blog) {
    const rest = blog[1] ?? "";
    if (rest.startsWith("studio")) return null;
    return { id: "blog", copy: blogCopy(rest) };
  }
  return EXACT[path] ?? PATTERNS.find(([re]) => re.test(path))?.[1] ?? null;
}
