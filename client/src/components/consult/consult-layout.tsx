// The shell of the "Talk to an expert" pages (LD-206): a sidebar with US
// taxation, Passport and Marketplace, which becomes a top bar on phones.
import type { ReactNode } from "react";
import { FileText, LogIn, Search, Stamp, Store, type LucideIcon } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";

const SIGN_IN_URL = "https://lesser.tax/app/auth/sign-in";

export type ConsultTab = "tax" | "passport";

const TABS: { id: ConsultTab | "market"; href: string; label: string; icon: LucideIcon }[] = [
  { id: "tax", href: "/dashboard/tax-experts", label: "US taxation", icon: FileText },
  { id: "passport", href: "/dashboard/passport-experts", label: "Passport", icon: Stamp },
  { id: "market", href: "/marketplace", label: "Marketplace", icon: Store },
];

function Logo() {
  return (
    <a href="/" className="shrink-0" data-testid="link-logo">
      <img src="/images/lesser-logo.webp" alt="Lesser Tax" width={512} height={121} className="h-auto w-[112px]" />
    </a>
  );
}

function Login({ className = "" }: { className?: string }) {
  return (
    <a
      href={SIGN_IN_URL}
      className={`flex items-center justify-center gap-2 rounded-full bg-[#07695c] text-[14px] font-extrabold text-white hover:bg-[#055247] ${className}`}
      data-testid="link-consult-login"
    >
      <LogIn className="h-4 w-4" /> Login
    </a>
  );
}

export function ConsultLayout({
  tab,
  search,
  children,
}: {
  tab: ConsultTab;
  /** Shown on the two expert lists, which it filters. */
  search?: { value: string; onChange: (v: string) => void };
  children: ReactNode;
}) {
  const links = (compact: boolean) =>
    TABS.map(({ id, href, label, icon: Icon }) => (
      <a
        key={id}
        href={href}
        aria-current={id === tab ? "page" : undefined}
        className={`flex items-center rounded-[14px] ${
          compact ? "flex-1 flex-col gap-1 px-1 py-2 text-[13px]" : "gap-3 px-4 py-3.5 text-[16px]"
        } ${id === tab ? "bg-[#ecfff5] font-extrabold text-[#07695c]" : "font-semibold text-[#1d2826] hover:bg-[#ecfff5]"}`}
        data-testid={`tab-consult-${id}`}
      >
        <Icon className="h-5 w-5 shrink-0" />
        {label}
      </a>
    ));

  const searchBox = search && (
    <label className="flex h-12 items-center gap-2 rounded-[14px] border border-[#eee] bg-white px-4 focus-within:ring-2 focus-within:ring-[#07695c]/30">
      <Search className="h-4 w-4 shrink-0 text-[#07695c]" />
      <input
        type="search"
        aria-label="Search experts"
        placeholder="Search experts"
        value={search.value}
        onChange={(e) => search.onChange(e.target.value)}
        className="w-full min-w-0 bg-transparent text-[15px] outline-none"
        data-testid="input-expert-search"
      />
    </label>
  );

  return (
    <div className="min-h-screen bg-white text-[#1d2826]">
      <div className="flex flex-col lg:flex-row">
        <header className="bg-white shadow-[0_4px_20px_rgba(0,0,0,0.05)] lg:hidden">
          <div className="flex h-16 items-center justify-between px-4">
            <Logo />
            <Login className="h-10 px-5" />
          </div>
          <nav aria-label="Consultations" className="flex gap-1 border-t border-[#eee] px-2 py-1.5">
            {links(true)}
          </nav>
          {searchBox && <div className="px-4 pb-3">{searchBox}</div>}
        </header>

        <aside className="hidden w-[272px] shrink-0 bg-white shadow-[4px_0_30px_rgba(0,0,0,0.05)] lg:block">
          <div className="sticky top-0 flex h-screen flex-col px-5 pb-6">
            <div className="flex h-20 shrink-0 items-center border-b border-[#eee]">
              <Logo />
            </div>
            <div className="pt-5">{searchBox}</div>
            <nav aria-label="Consultations" className="mt-3 flex flex-col gap-1">
              {links(false)}
            </nav>
            <Login className="mt-auto h-[52px]" />
          </div>
        </aside>

        <main className="[&_:is(h2,h3)]:text-[#1d2826] [&_h1]:[color:inherit] min-w-0 flex-1 px-4 py-5 pb-16 sm:px-8 lg:px-10 lg:py-9">
          <div className="mx-auto flex max-w-[1180px] flex-col gap-7">{children}</div>
        </main>
      </div>
      <SiteFooter />
    </div>
  );
}

export function Banner({ title, line }: { title: string; line: string }) {
  return (
    // The teal dotted panel that closes the home page (shared/marketing-footer.tsx).
    <section
      className="relative overflow-hidden rounded-[20px] bg-[#07695c] px-6 py-8 text-center text-white sm:px-10 sm:py-10"
      style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.04) 2px, transparent 2px)", backgroundSize: "8px 8px" }}
    >
      <img
        src="/images/home-v2/footer-glow.svg"
        alt=""
        width={1360}
        height={1280}
        className="pointer-events-none absolute left-1/2 top-1/2 w-[760px] max-w-none -translate-x-1/2 -translate-y-1/2"
      />
      <div className="relative mx-auto max-w-[680px]">
        <h1 className="font-display text-[34px] font-bold leading-[1.15] text-white [text-wrap:balance] sm:text-[44px]">{title}</h1>
        <p className="mt-2.5 text-[16px] font-medium text-white">{line}</p>
      </div>
    </section>
  );
}
