import { MarketingFooter } from '../../../shared/marketing-footer'
import arrow from '../../../client/public/images/home-v2/arrow-right-teal.svg?url'
import glow from '../../../client/public/images/home-v2/footer-glow.svg?url'
import instagram from '../../../client/public/images/home-v2/instagram.svg?url'
import linkedin from '../../../client/public/images/home-v2/linkedin.svg?url'
import logo from '../../../client/public/images/home-v2/lesser-logo-white.webp?url'

/**
 * Every blog page uses the marketing site's Figma footer. spaced adds the
 * 80px gap that articles and video pages had above the old footer.
 */
export function Footer({ spaced = false }: { spaced?: boolean }) {
  const footer = (
    <MarketingFooter
      gutterClassName="px-5 sm:px-8 lg:px-[clamp(48px,6.25vw,120px)]"
      titleClassName="font-parafina text-[clamp(30px,2.5vw,48px)] leading-[clamp(42px,4.167vw,80px)]"
      stackOnMobile
      images={{ arrow, glow, instagram, linkedin, logo }}
    />
  )
  return spaced ? <div className="mt-20">{footer}</div> : footer
}
