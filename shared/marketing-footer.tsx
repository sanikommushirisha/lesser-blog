import { FOOTER_COLUMNS, FOOTER_CONTACT, FOOTER_CTA, FOOTER_SOCIALS } from "./footer-links";
type FooterImages = {
  arrow: string;
  glow: string;
  instagram: string;
  linkedin: string;
  logo: string;
};

const X_PATH =
  "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z";

const HEADING = "text-[14px] font-semibold leading-6 text-[#778491]";
const LINK = "text-[16px] font-medium leading-8 text-white transition-colors hover:text-[#02c2a9]";

/** "+1 209 884 2051" from the wa.me link. */
function whatsappNumber(href: string) {
  const d = href.replace(/\D/g, "");
  return d.length === 11 ? `+${d[0]} ${d.slice(1, 4)} ${d.slice(4, 7)} ${d.slice(7)}` : `+${d}`;
}

export function MarketingFooter({
  gutterClassName,
  titleClassName,
  images,
  stackOnMobile = false,
}: {
  gutterClassName: string;
  titleClassName: string;
  images: FooterImages;
  stackOnMobile?: boolean;
}) {
  const socialIcons: Record<string, string> = {
    Instagram: images.instagram,
    LinkedIn: images.linkedin,
  };
  return (
    <footer className={`bg-[#1d2826] ${stackOnMobile ? "py-[calc(120*var(--fx))] sm:py-[clamp(60px,6.25vw,120px)]" : "py-[clamp(60px,6.25vw,120px)]"} ${gutterClassName}`} data-testid="section-footer">
      <div className="mx-auto flex w-full flex-col gap-[clamp(48px,4.2vw,80px)]">
        <div
          className={`relative flex flex-col items-center justify-center gap-[calc(20*var(--fx))] overflow-hidden rounded-[calc(32*var(--fx))] bg-[#07695c] px-[calc(32*var(--fx))] text-center ${stackOnMobile ? "py-[calc(120*var(--fx))] sm:py-[clamp(60px,6.25vw,120px)]" : "py-[clamp(60px,6.25vw,120px)]"}`}
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.04) 2px, transparent 2px)",
            backgroundSize: "8px 8px",
          }}
        >
          <img
            src={images.glow}
            alt=""
            width={1360}
            height={1280}
            loading="lazy"
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[calc(1280*var(--fx))] w-[calc(1360*var(--fx))] max-w-none -translate-x-1/2 -translate-y-1/2"
          />
          <p className={`relative ${titleClassName} text-white ${stackOnMobile ? "sm:[text-wrap:balance]" : "[text-wrap:balance]"}`}>
            {FOOTER_CONTACT.tagline}
          </p>
          <a
            href={FOOTER_CTA.href}
            className="relative inline-flex h-[max(40px,calc(52*var(--fx)))] items-center gap-2 rounded-[calc(99*var(--fx))] bg-white px-[calc(40*var(--fx))] text-[14px] font-extrabold leading-6 text-[#07695c] transition-colors hover:bg-white/90"
            data-testid="button-footer-cta"
          >
            {FOOTER_CTA.label}
            <img src={images.arrow} alt="" width={16} height={16} className="size-4" />
          </a>
        </div>

        <div className={`grid gap-x-[calc(32*var(--fx))] gap-y-[calc(48*var(--fx))] lg:grid-cols-4 ${stackOnMobile ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2"}`}>
          {FOOTER_COLUMNS.map((col) => (
            <nav key={col.heading} aria-label={col.heading} className="flex flex-col gap-[calc(20*var(--fx))]">
              <p className={HEADING}>{col.heading}</p>
              <ul className="flex flex-col gap-4">
                {col.links.map((l) => (
                  <li key={l.href + l.name}>
                    <a href={l.href} className={LINK}>
                      {l.name}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <address className="grid grid-cols-1 gap-x-[calc(32*var(--fx))] gap-y-[calc(32*var(--fx))] not-italic sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-[calc(20*var(--fx))]">
            <p className={HEADING}>Address</p>
            <p className="text-[14px] font-medium leading-6 text-white">
              {FOOTER_CONTACT.company} {FOOTER_CONTACT.address}
            </p>
          </div>
          <div className="flex flex-col gap-[calc(20*var(--fx))]">
            <p className={HEADING}>Email</p>
            <a href={`mailto:${FOOTER_CONTACT.email}`} className={`${LINK} text-[14px] leading-6`} data-testid="link-footer-email">
              {FOOTER_CONTACT.email}
            </a>
          </div>
          <div className="flex flex-col gap-[calc(20*var(--fx))]">
            <p className={HEADING}>Whatsapp</p>
            <a
              href={FOOTER_CONTACT.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`${LINK} text-[14px] leading-6`}
            >
              {whatsappNumber(FOOTER_CONTACT.whatsappHref)}
            </a>
          </div>
          <div className="flex flex-col gap-[calc(20*var(--fx))]">
            <p className={HEADING}>Follow us</p>
            <div className="flex items-center gap-4">
              {FOOTER_SOCIALS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="transition-opacity hover:opacity-80"
                  data-testid={`link-social-${s.label.split(" ")[0].toLowerCase()}`}
                >
                  {socialIcons[s.label] ? (
                    <img src={socialIcons[s.label]} alt="" width={20} height={20} className="size-5" />
                  ) : (
                    <svg className="size-5 text-white" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d={X_PATH} />
                    </svg>
                  )}
                </a>
              ))}
            </div>
          </div>
        </address>

        <a href="/" aria-label="Lesser Tax home" className="w-fit">
          <img
            src={images.logo}
            alt="Lesser Tax"
            width={170}
            height={40}
            loading="lazy"
            className="h-[calc(40*var(--fx))] w-auto"
            data-testid="img-footer-logo"
          />
        </a>

        <div className="flex flex-col gap-3 text-[14px] font-medium leading-6 text-[#778491] sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; <span suppressHydrationWarning>{new Date().getFullYear()}</span> Lesser. All rights reserved. Tax
            planning &amp; preparation service. Not legal or financial advice.
          </p>
          <p className="flex items-center gap-3">
            <a href="/privacy" className="hover:text-white">
              Privacy policy
            </a>
            <span aria-hidden="true">|</span>
            <a href="/terms" className="hover:text-white">
              Legal terms
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
