/**
 * Top navigation menus, shared by the marketing site's navbar
 * (client/src/components/shared-navbar.tsx) and the blog's
 * (blog/src/components/Nav.tsx), so the two cannot drift apart.
 */
export const NAV_GROUPS = [
  {
    label: "Individual",
    items: [
      { name: "Personal Tax Filing", description: "For W-2 earners & equity compensation", href: "/" },
      { name: "NRI Tax Filing", description: "Cross-border U.S.–India tax services", href: "/nris" },
    ],
  },
  {
    label: "Business",
    items: [
      { name: "Business Tax Filing", description: "Form 1120, 1065, 1120-S", href: "/business" },
      { name: "Partnerships", description: "Form 1065 + K-1s for RE investors", href: "/business/partnerships" },
      { name: "Real Estate", description: "$100/entity for rental LLCs", href: "/business/realestate" },
      { name: "March 15 Deadline", description: "File in 24 hrs before the deadline", href: "/business/deadline" },
    ],
  },
  {
    label: "Offers",
    items: [
      { name: "Nextdoor", description: "Exclusive offer for Nextdoor employees", href: "/offers/nextdoor" },
      { name: "Broadcom", description: "Exclusive offer for Broadcom employees", href: "/offers/broadcom" },
      { name: "Coupa", description: "Exclusive offer for Coupa employees", href: "/offers/coupa" },
      { name: "Google", description: "Exclusive offer for Google employees", href: "/offers/google" },
      { name: "Infosys", description: "Exclusive offer for Infosys employees", href: "/offers/infosys" },
      { name: "River Island", description: "Tax services for River Island residents", href: "/offers/riverisland" },
    ],
  },
  {
    label: "Resources",
    items: [
      { name: "Blog", description: "Guides on U.S. taxes, NRI rules and passports", href: "/blog" },
      { name: "NRI Services", description: "India tax filing, passport renewal and more", href: "/marketplace" },
      { name: "Passport Forms", description: "Free Indian passport renewal forms, filled for you", href: "/tools/indian-passport-forms" },
      { name: "Tax Tools", description: "Free tax estimator, RSU and 401(k) calculators", href: "/tools" },
      { name: "Newsletter", description: "Lesser Weekly: a free weekly email on money and taxes", href: "/newsletters" },
    ],
  },
];
