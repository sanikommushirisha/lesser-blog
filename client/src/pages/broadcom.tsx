import { OfferPage } from "@/components/offers/offer-page";
import { equityOffer } from "@/components/offers/equity-offer";

/** Banner photo of the company's office. */
const IMG = { src: "/images/offers/broadcom-hero.webp", width: 1530, height: 860, position: "30% center" };

const content = equityOffer({ slug: "broadcom", company: "Broadcom", image: IMG });

export default function BroadcomPage() {
  return <OfferPage content={content} />;
}
