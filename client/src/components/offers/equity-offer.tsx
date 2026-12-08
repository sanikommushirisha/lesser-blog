import type { OfferContent } from "./offer-page";

/** Generic office photo for the offer pages that have no photo of their own. */
export const OFFICE_HERO = { src: "/images/offers/office-hero.webp", width: 1408, height: 768 };

/**
 * The copy shared by the equity-compensation offer pages (Nextdoor, Broadcom,
 * Coupa, Google, Infosys). Each page fills in the company and overrides what
 * differs, such as GSUs at Google or ESOPs at Infosys.
 */
export function equityOffer({
  slug,
  company,
  image = OFFICE_HERO,
  heroTitle = "Tax Filing & Strategic Planning for",
}: {
  slug: string;
  company: string;
  image?: OfferContent["hero"]["image"];
  heroTitle?: string;
}): OfferContent {
  return {
    slug,
    sourcePage: `/offers/${slug}`,
    hero: {
      title: heroTitle,
      emphasis: `${company} Employees`,
      subheading: "Reduce taxes on your salary, RSUs, and capital gains, with proactive planning and expert execution.",
      image,
    },
    overview: {
      title: "Your Income Isn't Just a Paycheck.",
      intro: `At ${company}, your compensation is complex. We built our practice to handle every piece of it.`,
      breakdown: {
        title: "Your Compensation Package",
        subtitle: "Multiple income streams require specialized handling",
        items: [
          { title: "Base salary", detail: <>W-2<br />reporting</> },
          { title: "RSU vesting", detail: "Quarterly events" },
          { title: "ESPP", detail: "Discount taxation" },
          { title: "Bonuses", detail: "Plus deferred comp" },
          { title: "Brokerage gains", detail: "From stock sales" },
          { title: "Crypto, foreign", detail: "Possible accounts" },
        ],
      },
      risk: {
        title: "Your biggest risk",
        subtitle: "Concentration and tax inefficiency",
        meter: true,
        items: [
          "Too much net worth in one stock",
          "Unnecessary taxes on RSU vesting",
          "Missed capital gains optimization",
          "No year-round equity planning",
        ],
      },
      plan: {
        title: "What we do about it",
        subtitle: "Proactive, equity-aware tax strategy",
        steps: [
          { title: "Map exposure", detail: "Your real after-tax picture" },
          { title: "Diversify smartly", detail: "Reduce single-stock risk" },
          { title: "Time the gains", detail: "Optimize across events" },
          { title: "Plan year-round", detail: "An equity tax roadmap" },
        ],
      },
      result: {
        title: "The Result",
        subtitle: "Measurable outcomes for your finances",
        items: [
          "Lower effective tax rate on equity",
          "Strategic timing of sales and vesting",
          "Multi-state filing handled correctly",
          "IRS-compliant filings, peace of mind",
        ],
      },
    },
    strategies: {
      title: "Built for Equity-Heavy Professionals",
      intro: "Advanced Equity Strategies",
      items: [
        {
          title: "Diversify Without a Giant Tax Bill",
          description: "Use Exchange Funds to reduce single-stock concentration while deferring capital gains taxes. Rebalance intelligently, without triggering a massive tax event.",
        },
        {
          title: "Sell During Blackout Periods, Legally",
          description: "Set up 10b5-1 trading plans to automate stock sales, even during restricted windows. Execute diversification on your schedule, not the company's.",
        },
        {
          title: "Optimize Large Capital Gains",
          description: "Use strategic timing and tools like CRTs (Charitable Remainder Trusts) to reduce the tax impact of major liquidity events. Keep more of what you earn.",
        },
        {
          title: "RSU & ESPP Expertise",
          description: "We reconcile W-2 and 1099-B reporting, prevent double taxation, optimize tax lots grant-by-grant, and handle ESPP lookback calculations. Every vest is accounted for correctly.",
        },
        {
          title: "Multi-State Filing",
          description: "Moved mid-year? Working remotely? We allocate income accurately across states, avoiding costly overpayments or compliance risks.",
        },
        {
          title: "Foreign Reporting & Cross-Border Compliance",
          description: "From FBAR to FATCA to foreign investments, we ensure proper disclosures and minimize risk. Stay compliant across jurisdictions.",
        },
      ],
    },
    steps: {
      title: <>Simple. Structured. <span className="text-[#28a291]">Proactive.</span></>,
      intro: "From document upload to year-round advisory, we handle every step.",
      items: [
        {
          title: "Share your returns and equity details",
          desc: "Upload your prior tax return and equity statements. We'll parse your documents and start analyzing your compensation structure.",
          alt: "Example of a compensation breakdown from uploaded tax, RSU, and ESPP documents",
        },
        {
          title: "Receive a personalized tax plan",
          desc: "We analyze your RSUs, ESPP, capital gains, and multi-state exposure, then deliver a plan tailored to your situation.",
          alt: "Example tax plan with four actions and estimated savings",
        },
        {
          title: "Expert execution and year-round support",
          desc: "Your CPA implements the strategy, files your returns, and stays available year-round for ongoing planning and questions.",
          alt: "Example annual timeline for filing, withholding adjustments, and equity reviews",
        },
      ],
    },
    faqs: [
      {
        question: `Do you specialize in ${company} employees?`,
        answer: `Yes. We focus on equity-heavy tech professionals. Our CPAs understand the nuances of RSUs, ESPPs, and the complex compensation structures common at companies like ${company}.`,
      },
      {
        question: "Are these strategies compliant?",
        answer: "All planning and filing is CPA-reviewed and IRS-compliant. We follow best practices and stay current with tax law changes to ensure your returns are accurate and defensible.",
      },
      {
        question: "Can you coordinate with my financial advisor?",
        answer: "Yes, we frequently collaborate to align tax and investment strategy. We can work directly with your advisor to ensure your tax plan and financial plan work together.",
      },
      {
        question: "What makes you different from a traditional CPA?",
        answer: "We specialize in proactive equity compensation planning, not just year-end filing. We combine Big Four expertise with modern technology to deliver year-round tax strategy, not just a once-a-year return.",
      },
    ],
  };
}
