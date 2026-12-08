import { OfferPage } from "@/components/offers/offer-page";
import { equityOffer } from "@/components/offers/equity-offer";

const content = {
  ...equityOffer({
    slug: "nextdoor",
    company: "Nextdoor",
    heroTitle: "Tax Filing & Planning for",
    image: { src: "/images/nextdoor/hero.webp", width: 2560, height: 1588 },
  }),
  // The Nextdoor design shows the home page FAQs.
  faqs: undefined,
};

export default function NextdoorPage() {
  return <OfferPage content={content} />;
}
