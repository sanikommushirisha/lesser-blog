import { MarketingFooter } from "@shared/marketing-footer";
import { GUTTER, H3_48, IMG } from "./home-ui";

export function HomeFooter({ stackOnMobile = false }: { stackOnMobile?: boolean } = {}) {
  return (
    <MarketingFooter
      gutterClassName={GUTTER}
      titleClassName={H3_48}
      stackOnMobile={stackOnMobile}
      images={{
        arrow: `${IMG}/arrow-right-teal.svg`,
        glow: `${IMG}/footer-glow.svg`,
        instagram: `${IMG}/instagram.svg`,
        linkedin: `${IMG}/linkedin.svg`,
        logo: `${IMG}/lesser-logo-white.webp`,
      }}
    />
  );
}
