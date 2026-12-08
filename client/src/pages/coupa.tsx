import { OfferPage } from "@/components/offers/offer-page";
import { equityOffer } from "@/components/offers/equity-offer";

/** Banner photo of the company's office. */
const IMG = { src: "/images/offers/coupa-hero.webp", width: 1280, height: 960, position: "center 55%" };

const content = equityOffer({ slug: "coupa", company: "Coupa", image: IMG });

export default function CoupaPage() {
  return <OfferPage content={content} />;
}
