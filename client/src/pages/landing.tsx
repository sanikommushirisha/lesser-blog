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
import { SIGNUP_URL } from "@/components/home/home-ui";

/**
 * Home page, built from the Figma "Lesser Tax Website" file. Client results,
 * "handled", comparison, equity, security and the closing banner follow frames
 * 728:280937 (desktop) and 833:89674 (phone); the other sections follow
 * 247:497595 and 375:99984.
 */
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <SharedNavbar
        variant="individual"
        sourcePage="/"
        transparentTop
        cta={{ label: "Get started", href: SIGNUP_URL }}
      />
      <main className="home-lines">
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
        {/* Everything under the hero is fitted to the screen (index.css). */}
        <div className="home-fit">
          <SavingsSection />
          <HandledSection />
          <ComparisonSection />
          <PricingSection />
          <StepsSection />
          <EquitySection />
          <SecuritySection />
          <ReviewsSection />
          <FaqSection />
          <CtaSection />
        </div>
      </main>
      <HomeFooter stackOnMobile />
    </div>
  );
}
