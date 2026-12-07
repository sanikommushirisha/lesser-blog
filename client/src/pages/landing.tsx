import SharedNavbar from "@/components/shared-navbar";
import { HeroSection } from "@/components/home/hero-section";
import { HeroSectionB } from "@/components/home/hero-section-b";
import { HandledSection } from "@/components/home/handled-section";
import { ComparisonSection } from "@/components/home/comparison-section";
import { PricingSection } from "@/components/home/pricing-section";
import { StepsSection } from "@/components/home/steps-section";
import { EquitySection } from "@/components/home/equity-section";
import { SecuritySection } from "@/components/home/security-section";
import { ReviewsSection } from "@/components/home/reviews-section";
import { SavingsSection } from "@/components/home/savings-section";
import { FaqSection } from "@/components/home/faq-section";
import { CtaSection } from "@/components/home/cta-section";
import { HomeFooter } from "@/components/home/home-footer";
import { GUTTER } from "@/components/home/home-ui";

/**
 * Home page, built from the Figma "Lesser Tax Website" file (desktop frame
 * 247:497595, phone frame 375:99984), in the design's section order.
 */
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <SharedNavbar
        variant="individual"
        sourcePage="/"
        // The logo file has ~14px of empty space on its left at this size;
        // pulling it back puts the visible mark on the content edge.
        containerClassName={`mx-auto w-full max-w-[1920px] ${GUTTER} [&>a:first-child]:-ml-[14px]`}
        mobilePanelClassName="mx-5 sm:mx-8"
      />
      <main>
        {/* Two heroes, one shown per visitor: client/index.html sets
            <html data-hero="a|b"> before the first paint and index.css hides
            the other. Both are always in the markup, so the server HTML and
            the first client render match. */}
        <div className="hero-a-only">
          <HeroSection />
        </div>
        <div className="hero-b-only">
          <HeroSectionB />
        </div>
        <HandledSection />
        <ComparisonSection />
        <PricingSection />
        <StepsSection />
        <EquitySection />
        <SecuritySection />
        <ReviewsSection />
        <SavingsSection />
        <FaqSection />
        <CtaSection />
      </main>
      <HomeFooter />
    </div>
  );
}
