import { SiteFooter } from '../../../shared/site-footer'
import { MarketingFooter } from '../../../shared/marketing-footer'
import arrow from '../../../client/public/images/home-v2/arrow-right-teal.svg?url'
import glow from '../../../client/public/images/home-v2/footer-glow.svg?url'
import instagram from '../../../client/public/images/home-v2/instagram.svg?url'
import linkedin from '../../../client/public/images/home-v2/linkedin.svg?url'
import logo from '../../../client/public/images/home-v2/lesser-logo-white.webp?url'

/**
 * The archive uses the marketing design's footer. Article and video pages
 * use the standard site footer.
 */
export function Footer({ archive = false }: { archive?: boolean }) {
  if (archive) {
    return (
      <MarketingFooter
        gutterClassName="px-5 sm:px-8 lg:px-[clamp(48px,6.25vw,120px)]"
        titleClassName="font-parafina text-[clamp(30px,2.5vw,48px)] leading-[clamp(42px,4.167vw,80px)]"
        images={{ arrow, glow, instagram, linkedin, logo }}
      />
    )
  }

  return <SiteFooter logoSrc={`${import.meta.env.BASE_URL}logo.png`} className="mt-20" />
}
