import "@fontsource-variable/dm-sans/opsz.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Search } from "lucide-react";
import type { IconType } from "react-icons";
import { BsFileEarmarkCheckFill } from "react-icons/bs";
import { MdOpenInNew, MdPeople, MdVerifiedUser } from "react-icons/md";
import { PiArrowsHorizontalBold } from "react-icons/pi";
import { RiPassportFill } from "react-icons/ri";
import SharedNavbar from "@/components/shared-navbar";
import AuthModal from "@/components/marketplace/auth-modal";
import {
  MARKETPLACE_SERVICES,
  type MarketplaceService,
} from "@/lib/marketplace-services";
import { appUrl, fetchPortalUser, type PortalUser } from "@/lib/portal";
import { openIntercomWithText } from "@shared/intercom-prefill";
import { SiteFooter } from "@/components/site-footer";
import { FaqSection } from "@/components/home/faq-section";
import { BODY, COLUMN, GUTTER, H2 } from "@/components/home/home-ui";

// The app's marketplace, on the public site. Live tools ask a signed-out
// visitor to sign in or sign up right here (AuthModal), then open the tool in
// the app; a visitor who is already signed in goes straight there.

// Figma "Lesser Tax Website", Marketplace page, frame 954:432819 (1920px).
const MEDIUM_TITLE = "[-webkit-text-stroke:0.0375em_#fff]";
const DM_SANS = "font-['DM_Sans_Variable'] [font-variation-settings:'opsz'_14]";
const CARD = "rounded-[calc(20*var(--fx))] border border-[#eee] bg-white p-[calc(24*var(--fx))]";
const CARD_TITLE = `${DM_SANS} text-[length:max(18px,calc(20*var(--fx)))] font-bold leading-[max(26px,calc(32*var(--fx)))] text-[#292f37]`;
const CARD_TEXT = `${DM_SANS} text-[14px] font-semibold leading-6 text-[#778491]`;
const PILL = "flex h-[max(44px,calc(52*var(--fx)))] items-center justify-center gap-2 rounded-[99px] border px-6 text-[14px] font-extrabold leading-6";

/** Filled page with a percent sign; the installed icon sets only have an outline one. */
const FilePercentIcon: IconType = (props) => (
  <svg viewBox="0 0 16 16" fill="currentColor" {...(props as React.SVGProps<SVGSVGElement>)}>
    <path d="M4 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.5L9.5 0H4Zm5.5 1.5 3 3h-2a1 1 0 0 1-1-1v-2Zm.9 6.2-4.7 4.7-.8-.8L9.6 6.9l.8.8ZM5.8 6.8a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Zm4.4 3.4a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z" />
  </svg>
);

/** The design's one-colour card icons, by service id. */
const SERVICE_ICONS: Record<string, IconType> = {
  "passport-renewal": RiPassportFill,
  "india-tax-filing": BsFileEarmarkCheckFill,
  "us-business-formation": MdPeople,
  "fund-repatriation": PiArrowsHorizontalBold,
  "lower-tds-property": FilePercentIcon,
  "gst-registration": MdVerifiedUser,
};

/** Has no tool in the app yet, but the design gives it "View details": it opens the chat. */
const ENQUIRY_ONLY = new Set(["us-business-formation"]);

const RELATED_LINKS: { href: string; title: string; desc: string }[] = [
  {
    href: "/nris",
    title: "U.S. tax filing for NRIs",
    desc: "FBAR, FATCA, PFIC and foreign tax credits on your U.S. return.",
  },
  {
    href: "/dashboard/tax-experts",
    title: "Talk to a tax expert",
    desc: "Book a one-on-one consultation with a Lesser CPA.",
  },
  {
    href: "/blog",
    title: "NRI tax and passport guides",
    desc: "Step-by-step articles from the Lesser team.",
  },
];

function RelatedLinks() {
  return (
    <section aria-labelledby="related-heading" className="flex flex-col gap-[calc(60*var(--fx))] pt-[calc(60*var(--fx))]">
      <div className="flex flex-col items-center gap-[calc(20*var(--fx))] text-center text-[#1d2826]">
        <h2 id="related-heading" className={`${H2} ${MEDIUM_TITLE} max-w-[calc(720*var(--fx))] max-lg:max-w-none max-lg:[text-wrap:balance]`}>
          More help for NRIs in the United States
        </h2>
        <p className={`${BODY} max-w-[max(680px,calc(760*var(--fx)))]`}>
          Lesser handles both sides of life across the U.S. and India: your{" "}
          <a href="/nris" className="hover:underline">
            U.S. tax return as an NRI
          </a>
          , your Indian income tax return, and documents like your{" "}
          <a href="/tools/indian-passport-forms" className="hover:underline">
            Indian passport forms
          </a>
          .
        </p>
      </div>
      <ul className="grid gap-[calc(20*var(--fx))] md:grid-cols-3">
        {RELATED_LINKS.map((l) => (
          <li key={l.href}>
            <a
              href={l.href}
              className="flex h-full flex-col gap-[calc(24*var(--fx))] rounded-[calc(20*var(--fx))] border border-[#eee] bg-[#fafafa] px-[max(20px,calc(24*var(--fx)))] py-[max(20px,calc(28*var(--fx)))] text-[#1d2826] transition-colors hover:bg-[#ecfffc]"
            >
              <span className="flex items-center justify-between gap-3">
                <span className="text-[length:max(16px,calc(18*var(--fx)))] font-bold leading-[max(24px,calc(32*var(--fx)))]">
                  {l.title}
                </span>
                <MdOpenInNew aria-hidden className="size-5 shrink-0 text-[#07695c]" />
              </span>
              <span className="text-[14px] font-medium leading-6">{l.desc}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function MarketplaceHeader({
  query,
  onQueryChange,
}: {
  query: string;
  onQueryChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col items-center text-center text-[#1d2826]">
      <h1 className={`${H2} ${MEDIUM_TITLE} hero-fade-up [text-wrap:balance]`}>
        Expert Services for Global Indians
      </h1>
      <p className={`${BODY} hero-fade-up mt-[calc(8*var(--fx))] max-w-[max(1020px,calc(1150*var(--fx)))]`}>
        Renew your Indian passport, file your India tax return and get expert
        help with documentation and legal matters, all online from the U.S. Our
        verified professionals guide NRIs through every step.
      </p>
      <div className="relative mt-[max(16px,calc(20*var(--fx)))] w-full max-w-[max(360px,calc(496*var(--fx)))]">
        <Search className="pointer-events-none absolute left-5 top-1/2 size-[18px] -translate-y-1/2 text-[#778491]" />
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search all services"
          aria-label="Search all services"
          className={`${DM_SANS} h-[max(48px,calc(58*var(--fx)))] w-full rounded-[99px] border border-[#eee] bg-white pl-12 pr-5 text-[16px] lg:text-[14px] text-[#1d2826] placeholder:text-[#778491] focus:border-[#07695c] focus:outline-none focus:ring-2 focus:ring-[#07695c]/20`}
          data-testid="input-search-marketplace"
        />
      </div>
    </div>
  );
}

function ServiceCard({
  service,
  opening,
  onOpen,
}: {
  service: MarketplaceService;
  opening: boolean;
  onOpen: (s: MarketplaceService) => void;
}) {
  const comingSoon = !service.appPath && !ENQUIRY_ONLY.has(service.id);
  const Icon = SERVICE_ICONS[service.id];

  return (
    <div
      // The whole card opens the tool on click, like the portal's; the
      // "View details" button is the keyboard and screen-reader path to it.
      onClick={comingSoon || opening ? undefined : () => onOpen(service)}
      className={`${CARD} group flex h-full flex-col gap-[calc(32*var(--fx))] text-left ${comingSoon ? "" : "cursor-pointer"}`}
      data-testid={`card-tool-${service.id}`}
    >
      <div className="flex flex-1 flex-col gap-[calc(20*var(--fx))]">
        <div className="flex items-start justify-between gap-3">
          <span className="flex size-[max(48px,calc(60*var(--fx)))] items-center justify-center rounded-full bg-[#ecfffc]">
            {Icon && <Icon aria-hidden className="size-[max(20px,calc(24*var(--fx)))] text-[#07695c]" />}
          </span>
          {service.learnMore && (
            // Opens the chat with the question already typed; the visitor adds details and sends.
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                askAboutService(service.title);
              }}
              className={`${CARD_TEXT} underline-offset-2 hover:text-[#07695c] hover:underline`}
              data-testid={`link-learn-more-${service.id}`}
            >
              Learn more<span className="sr-only"> about {service.title}</span>
            </button>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <h3 className={CARD_TITLE}>{service.title}</h3>
          <p className={CARD_TEXT}>{service.description}</p>
        </div>
      </div>
      {comingSoon ? (
        <span className={`${PILL} border-[#778491] text-[#778491]`}>Coming soon</span>
      ) : (
        <button
          type="button"
          disabled={opening}
          onClick={(e) => {
            e.stopPropagation();
            onOpen(service);
          }}
          className={`${PILL} border-[#07695c] text-[#07695c] transition-colors group-hover:bg-[#ecfffc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#07695c]/40`}
          aria-label={`View details: ${service.title}`}
        >
          {opening ? "Opening…" : "View details"}
          {opening ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <img src="/images/home-v2/arrow-right-teal.svg" alt="" width={16} height={16} className="size-4" />
          )}
        </button>
      )}
    </div>
  );
}

/** Opens the chat with "I'd like to know more about <service>" typed in the box (not sent). */
function askAboutService(title: string) {
  openIntercomWithText(`Hi, I'd like to know more about ${title}.`);
}

export default function MarketplacePage() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<MarketplaceService | null>(null);
  const [opening, setOpening] = useState<string | null>(null);
  const [otpEmail, setOtpEmail] = useState<string | null>(null);
  // Who is signed in to the app, looked up once; a click waits for it if needed.
  const userRef = useRef<Promise<PortalUser | null> | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    userRef.current = fetchPortalUser();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return MARKETPLACE_SERVICES;
    return MARKETPLACE_SERVICES.filter((s) =>
      `${s.title} ${s.description}`.toLowerCase().includes(q),
    );
  }, [query]);

  const goToTool = (s: MarketplaceService) => {
    setOpening(s.id);
    window.location.href = appUrl(s.appPath!);
  };

  const openTool = async (s: MarketplaceService) => {
    if (!s.appPath) {
      askAboutService(s.title);
      return;
    }
    setOpening(s.id);
    // Re-asked on every click: the visitor may have signed in or out in another tab.
    const user = await (userRef.current = fetchPortalUser());
    if (user?.emailVerified) {
      goToTool(s);
      return;
    }
    setOpening(null);
    setOtpEmail(user ? user.email : null);
    setSelected(s);
  };

  return (
    <>

      <SharedNavbar variant="individual" sourcePage="/marketplace" />

      <main className="bg-white">
        <section
          aria-labelledby="services-heading"
          className={`pb-[calc(120*var(--fx))] pt-[max(104px,calc(234*var(--fx)))] ${GUTTER}`}
        >
          <div className={`${COLUMN} flex flex-col gap-[calc(60*var(--fx))]`}>
            <MarketplaceHeader query={query} onQueryChange={setQuery} />
            <h2 id="services-heading" className="sr-only">
              {query.trim() ? `Services matching “${query.trim()}”` : "All services for NRIs"}
            </h2>
            {filtered.length === 0 ? (
              <div className={`${CARD} py-16 text-center`} data-testid="text-no-tools">
                <p className={CARD_TITLE}>No services found</p>
                <p className={CARD_TEXT}>Try a different search term.</p>
              </div>
            ) : (
              <div className="grid gap-[calc(32*var(--fx))] sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((s) => (
                  <ServiceCard key={s.id} service={s} opening={opening === s.id} onOpen={openTool} />
                ))}
              </div>
            )}
            <RelatedLinks />
          </div>
        </section>
        <div className="pb-[calc(60*var(--fx))]">
          <FaqSection testId="section-marketplace-faq" titleClassName={MEDIUM_TITLE} />
        </div>
      </main>
      <SiteFooter />

      {selected && (
        <AuthModal
          open
          onOpenChange={(open) => !open && setSelected(null)}
          toolName={selected.title}
          appPath={selected.appPath!}
          initialOtpEmail={otpEmail}
          onDone={() => goToTool(selected)}
        />
      )}
    </>
  );
}
