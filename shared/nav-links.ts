/**
 * Top navigation menus, shared by the marketing site's navbar
 * (client/src/components/shared-navbar.tsx) and the blog's
 * (blog/src/components/Nav.tsx), so the two cannot drift apart.
 */
export interface NavItem {
  name: string;
  /** Left out for an entry that only opens its own list. */
  href?: string;
  description: string;
  /** Shown greyed out and goes nowhere. */
  disabled?: boolean;
  /** A second list, shown to the right on hover. */
  items?: (NavItem & { href: string })[];
}

export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Products",
    items: [
      { name: "Personal US Tax Filing", description: "For W-2 earners & equity compensation", href: "/" },
      { name: "Expert Consultation", description: "Talk to a Lesser tax expert", href: "/dashboard/tax-experts" },
    ],
  },
  {
    label: "Marketplace",
    items: [
      { name: "Indian Tax Filing", description: "File your Indian return from the U.S.", disabled: true },
      { name: "Indian Passport Renewal", description: "Renew or re-issue from abroad", disabled: true },
      { name: "Tax Planning", description: "Cross-border U.S.-India planning", href: "/nris" },
    ],
  },
  {
    label: "Resources",
    items: [
      { name: "Blogs", description: "Guides on U.S. taxes, NRI rules and passports", href: "/blog" },
      { name: "Passport Forms", description: "Free Indian passport renewal forms, filled for you", href: "/tools/indian-passport-forms" },
      {
        name: "Tax Tools",
        description: "Free tax estimator, RSU and 401(k) calculators",
        href: "/tools",
        items: [
          { name: "Tax Estimator", description: "Estimate your federal and state tax", href: "/tools/tax-estimator" },
          { name: "RSU Calculator", description: "Tax on your vesting shares", href: "/tools/rsu-calculator" },
          { name: "401(k) Calculator", description: "Contributions and growth", href: "/tools/401k-calculator" },
          { name: "Tax Glossary", description: "Tax terms in plain English", href: "/tools/tax-glossary" },
          { name: "Stock Tax Ticker", description: "Tax view of popular stocks", href: "/tax-ticker" },
        ],
      },
      {
        name: "Offers",
        description: "Pricing for partner employers",
        items: [
          { name: "Nextdoor", description: "Exclusive offer for Nextdoor employees", href: "/offers/nextdoor" },
          { name: "Broadcom", description: "Exclusive offer for Broadcom employees", href: "/offers/broadcom" },
          { name: "Coupa", description: "Exclusive offer for Coupa employees", href: "/offers/coupa" },
          { name: "Google", description: "Exclusive offer for Google employees", href: "/offers/google" },
          { name: "Infosys", description: "Exclusive offer for Infosys employees", href: "/offers/infosys" },
          { name: "River Island", description: "Tax services for River Island residents", href: "/offers/riverisland" },
        ],
      },
    ],
  },
];

/** Pages whose sub-pages (a post, one passport form) still belong to the menu entry. */
const WITH_CHILD_PAGES = ["/blog", "/tools/indian-passport-forms", "/dashboard/tax-experts", "/tax-ticker"];

/**
 * Is this entry, or anything in its side list, the page being viewed?
 * `here` is the path plus the #anchor, read in the browser after first render.
 */
export function isActive(item: NavItem, here: string): boolean {
  if (item.items?.some((child) => isActive(child, here))) return true;
  if (!item.href || !here) return false;
  const [path, hash] = here.split("#");
  const [to, anchor] = item.href.split("#");
  const page = path.replace(/(.)\/$/, "$1");
  if (anchor) return page === to && hash === anchor;
  return page === to || (WITH_CHILD_PAGES.includes(to) && page.startsWith(`${to}/`));
}
