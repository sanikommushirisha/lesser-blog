import { SiteFooter } from '../../../shared/site-footer'

/**
 * The blog's footer: the same shared footer the marketing site uses
 * (shared/site-footer.tsx), with the blog's logo and a top margin.
 */
export function Footer() {
  return <SiteFooter logoSrc={`${import.meta.env.BASE_URL}logo.png`} className="mt-20" />
}
