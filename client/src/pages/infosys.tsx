import { OfferPage } from "@/components/offers/offer-page";
import { equityOffer } from "@/components/offers/equity-offer";

/** Banner photo of the company's office. */
const IMG = { src: "/images/offers/infosys-hero.webp", width: 850, height: 534, position: "65% center" };

const base = equityOffer({ slug: "infosys", company: "Infosys", image: IMG });

/** Infosys pays in RSUs and ESOPs, often with cross-border income. */
const content = {
  ...base,
  hero: {
    ...base.hero,
    subheading: "Reduce taxes on your salary, RSUs, ESOPs, and capital gains, with proactive planning and expert execution.",
  },
  overview: {
    ...base.overview,
    breakdown: {
      ...base.overview.breakdown,
      items: [
        { title: "Base salary", detail: <>W-2<br />reporting</> },
        { title: "RSU/ESOP vesting", detail: "Vesting events" },
        { title: "Bonuses", detail: "Performance bonuses" },
        { title: "ESOPs", detail: "Stock option exercises" },
        { title: "Foreign accounts", detail: "Cross-border income" },
        { title: "Capital gains", detail: "From equity sales" },
      ],
    },
  },
  strategies: {
    ...base.strategies,
    items: base.strategies.items.map((item) =>
      item.title === "RSU & ESPP Expertise"
        ? {
            title: "RSU & ESOP Expertise",
            description: "We reconcile W-2 and 1099-B reporting, prevent double taxation, optimize tax lots grant-by-grant, and handle ESOP exercise calculations. Every vest is accounted for correctly.",
          }
        : item,
    ),
  },
  steps: base.steps && {
    ...base.steps,
    items: base.steps.items.map((step, index) =>
      index === 1 ? { ...step, desc: "We analyze your RSUs, ESOPs, capital gains, and multi-state exposure, then deliver a plan tailored to your situation." } : step,
    ),
  },
  faqs: base.faqs?.map((faq, index) =>
    index === 0
      ? { ...faq, answer: "Yes. We focus on equity-heavy tech professionals. Our CPAs understand the nuances of RSUs, ESOPs, and the cross-border complexity common at companies like Infosys." }
      : faq,
  ),
};

export default function InfosysPage() {
  return <OfferPage content={content} />;
}
