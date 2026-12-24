import "@fontsource-variable/dm-sans/opsz.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Loader2, Search } from "lucide-react";
import SharedNavbar from "@/components/shared-navbar";
import AuthModal from "@/components/marketplace/auth-modal";
import { ServiceIllustration } from "@/components/marketplace/service-illustration";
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

// Same look as the /tools hub (pages/tools-hub.tsx).
const MEDIUM_TITLE = "[-webkit-text-stroke:0.0375em_#fff]";
const DM_SANS = "font-['DM_Sans_Variable'] [font-variation-settings:'opsz'_14]";
const CARD = "rounded-[calc(20*var(--fx))] border border-[#eee] bg-white p-[calc(24*var(--fx))]";
const CARD_TITLE = `${DM_SANS} text-[length:max(18px,calc(20*var(--fx)))] font-bold leading-[max(26px,calc(32*var(--fx)))] text-[#292f37]`;
const CARD_TEXT = `${DM_SANS} text-[14px] font-semibold leading-6 text-[#778491]`;
const PILL = "flex h-[max(44px,calc(52*var(--fx)))] items-center justify-center gap-2 rounded-[99px] border px-6 text-[14px] font-extrabold leading-6";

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
    <section aria-labelledby="related-heading" className="flex flex-col gap-[calc(32*var(--fx))]">
      <div className="flex flex-col items-center gap-2 text-center">
        <h2 id="related-heading" className={`${CARD_TITLE} text-[length:max(22px,calc(32*var(--fx)))] leading-[1.3]`}>
          More help for NRIs in the United States
        </h2>
        <p className={`${BODY} max-w-[calc(1100*var(--fx))] min-w-0 text-[#1d2826]`}>
          Lesser handles both sides of life across the U.S. and India: your{" "}
          <a href="/nris" className="font-bold text-[#07695c] hover:underline">
            U.S. tax return as an NRI
          </a>
          , your Indian income tax return, and documents like your{" "}
          <a href="/tools/indian-passport-forms" className="font-bold text-[#07695c] hover:underline">
            Indian passport forms
          </a>
          .
        </p>
      </div>
      <ul className="grid gap-[calc(32*var(--fx))] sm:grid-cols-3">
        {RELATED_LINKS.map((l) => (
          <li key={l.href}>
            <a href={l.href} className={`${CARD} group flex h-full flex-col gap-2 hover:bg-[#ecfffc]`}>
              <span className="inline-flex items-center gap-2">
                <span className={CARD_TITLE}>{l.title}</span>
                <ArrowRight className="size-4 shrink-0 text-[#07695c] transition-transform group-hover:translate-x-0.5" />
              </span>
              <span className={CARD_TEXT}>{l.desc}</span>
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
    <div className="flex flex-col items-center gap-[calc(20*var(--fx))] text-center text-[#1d2826]">
      <h1 className={`${H2} ${MEDIUM_TITLE} hero-fade-up [text-wrap:balance]`}>
        Expert Services for Global Indians
      </h1>
      <p className={`${BODY} hero-fade-up max-w-[calc(1426*var(--fx))]`}>
        Renew your Indian passport, file your India tax return and get expert
        help with documentation and legal matters, all online from the U.S. Our
        verified professionals guide NRIs through every step.
      </p>
      <div className="relative w-full max-w-[560px]">
        <Search className="pointer-events-none absolute left-5 top-1/2 size-[18px] -translate-y-1/2 text-[#778491]" />
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search all services..."
          aria-label="Search all services"
          className="h-[52px] w-full rounded-[99px] border border-[#eee] bg-white pl-12 pr-5 text-[16px] text-[#1d2826] placeholder:text-[#778491] focus:border-[#07695c] focus:outline-none focus:ring-2 focus:ring-[#07695c]/20"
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
  const comingSoon = !service.appPath;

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
            <ServiceIllustration id={service.id} className="size-8" />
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
        <span className={`${PILL} border-[#eee] text-[#778491]`}>Coming soon</span>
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
          className={`pb-[calc(60*var(--fx))] pt-[max(104px,calc(240*var(--fx)))] ${GUTTER}`}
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
          <FaqSection testId="section-marketplace-faq" titleClassName={`${MEDIUM_TITLE} xl:whitespace-nowrap xl:tracking-[-0.03em]`} />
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
