import { OfferPage } from "@/components/offers/offer-page";
import { equityOffer } from "@/components/offers/equity-offer";

/** Banner photo of the company's office. */
const IMG = { src: "/images/offers/google-hero.webp", width: 980, height: 551, position: "45% center" };

const base = equityOffer({ slug: "google", company: "Google", image: IMG });

/** Google grants GSUs as well as RSUs. */
const content = {
  ...base,
  hero: {
    ...base.hero,
    subheading: "Reduce taxes on your salary, GSUs, RSUs, and capital gains, with proactive planning and expert execution.",
  },
  overview: {
    ...base.overview,
    breakdown: {
      ...base.overview.breakdown,
      items: base.overview.breakdown.items.map((item) => (item.title === "RSU vesting" ? { ...item, title: "GSU/RSU vesting" } : item)),
    },
  },
  faqs: base.faqs?.map((faq, index) =>
    index === 0
      ? { ...faq, answer: "Yes. We focus on equity-heavy tech professionals. Our CPAs understand the nuances of GSUs, RSUs, ESPPs, and the complex compensation structures common at companies like Google." }
      : faq,
  ),
};

export default function GooglePage() {
  return <OfferPage content={content} />;
}
