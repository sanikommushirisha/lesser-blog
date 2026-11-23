import lesserLogo from "@assets/lesser_logo_wordmark.png";
import { SiteFooter as SharedSiteFooter } from "@shared/site-footer";

/**
 * The marketing site's footer: the shared footer (shared/site-footer.tsx, also
 * used by the blog) with this app's logo. Every page uses this one component.
 */
export function SiteFooter({ className }: { className?: string }) {
  return <SharedSiteFooter logoSrc={lesserLogo} className={className} />;
}
