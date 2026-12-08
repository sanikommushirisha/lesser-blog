import { OfferPage, type OfferContent } from "@/components/offers/offer-page";

/** River Islands (Lathrop, CA): U.S.-India cross-border tax for NRI families. */
const content: OfferContent = {
  slug: "riverisland",
  sourcePage: "/offers/riverisland",
  hero: {
    title: "Your U.S.–India taxes,",
    emphasis: "handled correctly",
    subheading: (
      <>
        Living in River Islands with Indian bank accounts, mutual funds, or rental income? Most CPAs miss these. <strong className="font-extrabold">We don't.</strong>
      </>
    ),
    image: { src: "/images/offers/riverisland-hero.webp", width: 900, height: 599, position: "60% center" },
  },
  overview: {
    title: (
      <>
        If You Have <span className="text-[#28a291]">ANY</span> of These...
      </>
    ),
    intro: "You likely have cross-border reporting requirements. Missing them can trigger penalties.",
    breakdown: {
      title: "Do any of these apply?",
      subtitle: "If you're unsure, it's better to review early.",
      items: [
        { title: "NRE or NRO accounts" },
        { title: "Indian mutual funds" },
        { title: "Rental income in India" },
        { title: "Plans to move back to India" },
        { title: "Green Card or H1B status" },
      ],
    },
    risk: {
      title: "Your biggest risk",
      subtitle: "Missed cross-border reporting",
      items: [
        "Foreign reporting penalties are real.",
        "PFIC mistakes compound over time.",
        "Unfiled FBARs can create serious exposure.",
      ],
    },
    plan: {
      title: "What we do about it",
      subtitle: "Our team understands both U.S. and Indian compliance frameworks.",
      steps: [
        { title: "FBAR", detail: "Foreign bank reporting" },
        { title: "FATCA", detail: "Form 8938" },
        { title: "PFIC", detail: "Indian mutual funds" },
        { title: "RNOR", detail: "Returning to India" },
      ],
    },
    result: {
      title: "The Result",
      subtitle: "One flat fee.",
      items: ["Flat-fee pricing", "No hourly billing", "India–U.S. treaty aware", "We recommend the right plan after reviewing your case"],
    },
  },
  strategies: {
    title: (
      <>
        Core Areas of <span className="text-[#28a291]">Cross-Border Tax Compliance</span>
      </>
    ),
    intro: "Our team understands both U.S. and Indian compliance frameworks.",
    items: [
      {
        title: "FBAR (Foreign Bank Reporting)",
        description: "If your Indian accounts exceeded $10,000 at any point, FBAR may be required. Most people don't know this.",
        highlight: "We handle it properly.",
      },
      {
        title: "FATCA (Form 8938)",
        description: "Certain foreign assets must be reported to the IRS. We calculate thresholds and file accurately.",
        highlight: "We report every asset that has to be reported.",
      },
      {
        title: "PFIC (Indian Mutual Funds)",
        description: "Most Indian mutual funds trigger PFIC rules. Handled incorrectly, they can increase taxes dramatically, create IRS exposure, and require Form 8621 filings.",
        highlight: "We prepare PFIC filings correctly.",
      },
      {
        title: "RNOR Planning (Returning to India)",
        description: "Without RNOR strategy, you may pay unnecessary taxes, miss favorable timing windows, and create avoidable compliance issues.",
        highlight: "We help structure your transition.",
      },
    ],
  },
  faqs: [
    {
      question: "Do you specialize in cross-border NRI tax filing?",
      answer: "Yes. Our CPAs and IRS Enrolled Agents are experienced in FBAR, FATCA, PFIC (Form 8621), Indian rental income, Foreign Tax Credits, and RNOR planning. We've handled hundreds of cross-border filings.",
    },
    {
      question: "I have NRE/NRO accounts, do I need to file anything?",
      answer: "Likely yes. If the aggregate value of all your foreign accounts exceeds $10,000 at any point during the year, you must file an FBAR (FinCEN 114). FATCA filing (Form 8938) may also apply based on your asset thresholds. Penalties for non-filing can be severe.",
    },
    {
      question: "What happens if I have Indian mutual funds?",
      answer: "Most Indian mutual funds are classified as PFICs (Passive Foreign Investment Companies) under U.S. tax law. Without proper Form 8621 filings, gains can be taxed at punitive rates with compounding interest penalties. We handle these filings correctly.",
    },
    {
      question: "I'm planning to move back to India. Can you help?",
      answer: "Yes. We specialize in RNOR (Resident but Not Ordinarily Resident) planning to help you transition tax-efficiently. This includes timing of stock sales, repatriation of U.S. assets, and structuring your move to minimize double taxation.",
    },
    {
      question: "How does pricing work?",
      answer: "We charge a flat annual fee based on your situation. No hourly billing, no surprise charges. We'll review your case and recommend the right plan before you commit.",
    },
  ],
};

export default function RiverIslandPage() {
  return <OfferPage content={content} />;
}
