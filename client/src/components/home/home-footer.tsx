import { FOOTER_COLUMNS, FOOTER_CONTACT, FOOTER_CTA, FOOTER_SOCIALS } from "@shared/footer-links";
import { GUTTER, IMG } from "./home-ui";

/**
 * The home page footer in the Figma style (component "Frame 174", 129:109676).
 * Links, contact details and social accounts are the site footer's
 * (shared/footer-links.ts), so nothing here can drift from the other pages;
 * only the look differs. Other pages and the blog keep shared/site-footer.tsx.
 */

const X_PATH =
  "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z";

const SOCIAL_ICONS: Record<string, string> = {
  Instagram: "instagram.svg",
  LinkedIn: "linkedin.svg",
};

const HEADING = "text-[14px] font-semibold leading-6 text-[#778491]";
const LINK = "text-[16px] font-medium leading-8 text-white transition-colors hover:text-[#02c2a9]";

/** "+1 209 884 2051" from the wa.me link. */
function whatsappNumber(href: string) {
  const d = href.replace(/\D/g, "");
  return d.length === 11 ? `+${d[0]} ${d.slice(1, 4)} ${d.slice(4, 7)} ${d.slice(7)}` : `+${d}`;
}

export function HomeFooter() {
  return (
    <footer className={`bg-[#1d2826] py-[clamp(60px,6.25vw,120px)] ${GUTTER}`} data-testid="section-footer">
      <div className="mx-auto flex w-full max-w-[1680px] flex-col gap-[clamp(48px,4.2vw,80px)]">
        <div
          className="relative flex flex-col items-center justify-center gap-5 overflow-hidden rounded-[32px] bg-[#07695c] px-8 py-[clamp(60px,6.25vw,120px)] text-center"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.04) 2px, transparent 2px)",
            backgroundSize: "8px 8px",
          }}
        >
          <img
            src={`${IMG}/footer-glow.svg`}
            alt=""
            width={1360}
            height={1280}
            loading="lazy"
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[1280px] w-[1360px] max-w-none -translate-x-1/2 -translate-y-1/2"
          />
          <p className="relative text-[clamp(28px,2.5vw,48px)] font-extrabold leading-[1.3] tracking-[-0.03em] text-white [text-wrap:balance]">
            {FOOTER_CONTACT.tagline}
          </p>
          <a
            href={FOOTER_CTA.href}
            className="relative inline-flex h-[52px] items-center gap-2 rounded-[99px] bg-white px-10 text-[14px] font-extrabold leading-6 text-[#07695c] transition-colors hover:bg-white/90"
            data-testid="button-footer-cta"
          >
            {FOOTER_CTA.label}
            <img src={`${IMG}/arrow-right-teal.svg`} alt="" width={16} height={16} className="size-4" />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-12 lg:grid-cols-4">
          {FOOTER_COLUMNS.map((col) => (
            <nav key={col.heading} aria-label={col.heading} className="flex flex-col gap-5">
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

        <address className="grid grid-cols-1 gap-x-8 gap-y-8 not-italic sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-5">
            <p className={HEADING}>Address</p>
            <p className="text-[14px] font-medium leading-6 text-white">
              {FOOTER_CONTACT.company} {FOOTER_CONTACT.address}
            </p>
          </div>
          <div className="flex flex-col gap-5">
            <p className={HEADING}>Email</p>
            <a href={`mailto:${FOOTER_CONTACT.email}`} className={`${LINK} text-[14px] leading-6`} data-testid="link-footer-email">
              {FOOTER_CONTACT.email}
            </a>
          </div>
          <div className="flex flex-col gap-5">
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
          <div className="flex flex-col gap-5">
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
                  {SOCIAL_ICONS[s.label] ? (
                    <img src={`${IMG}/${SOCIAL_ICONS[s.label]}`} alt="" width={20} height={20} className="size-5" />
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
            src={`${IMG}/lesser-logo-white.webp`}
            alt="Lesser Tax"
            width={170}
            height={40}
            loading="lazy"
            className="h-10 w-auto"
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
