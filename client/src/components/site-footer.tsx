import { HomeFooter } from "@/components/home/home-footer";

/**
 * The marketing site's footer on every page: the Figma footer (HomeFooter,
 * shared/marketing-footer.tsx, also used by the blog). className adds space
 * around it, as the newsletter pages do.
 */
export function SiteFooter({ className }: { className?: string }) {
  if (!className) return <HomeFooter stackOnMobile />;
  return (
    <div className={className}>
      <HomeFooter stackOnMobile />
    </div>
  );
}
