// The expert cards on /dashboard/tax-experts and /dashboard/passport-experts.
import { useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowRight, Check, RefreshCw } from "lucide-react";
import { ExpertAvatar } from "@/components/tax-expert-avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { expertsPath, fetchTaxExperts, formatPrice, type ExpertType, type TaxExpert } from "@/lib/tax-experts";
import { Banner, ConsultLayout } from "./consult-layout";

export const CARD = "rounded-[20px] border border-[#eee] bg-white";

function ExpertCard({ expert, type }: { expert: TaxExpert; type: ExpertType }) {
  return (
    <Link
      href={`${expertsPath(type)}/${expert.id}`}
      className={`${CARD} flex h-full flex-col p-6 transition-shadow hover:shadow-[0_20px_50px_-20px_rgba(0,0,0,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#07695c]/40`}
      data-testid={`card-expert-${expert.id}`}
    >
      <div className="flex items-center gap-4 pb-5">
        <div className="flex w-[76px] shrink-0 flex-col items-center">
          <ExpertAvatar name={expert.name} photoUrl={expert.photoUrl} className="h-[72px] w-[72px] text-xl" />
          {expert.yearsOfExperience != null && (
            <span className="relative -mt-2.5 whitespace-nowrap rounded-full bg-[#bfff6b] px-2.5 py-0.5 text-[13px] font-extrabold">
              {expert.yearsOfExperience} yrs
            </span>
          )}
        </div>
        <div className="min-w-0">
          <h3 className="font-display text-[23px] font-bold leading-tight">{expert.name}</h3>
          {expert.role && <p className="mt-0.5 text-[15px] font-medium text-[#778491]">{expert.role}</p>}
        </div>
      </div>
      <div className="flex flex-1 flex-wrap content-start gap-2 border-t border-[#eee] py-5">
        {expert.services.map((s) => (
          <span key={s} className="rounded-full bg-[#ecfff5] px-3.5 py-1.5 text-[13px] font-semibold">
            {s}
          </span>
        ))}
      </div>
      <div className="flex items-end justify-between border-t border-[#eee] pt-4">
        <div>
          <p className="text-[13px] font-medium text-[#778491]">Per call</p>
          <p className="font-display text-[28px] font-bold leading-tight">{formatPrice(expert.priceCents)}</p>
        </div>
        <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-full bg-[#07695c] text-white">
          <ArrowRight className="h-5 w-5" />
        </span>
      </div>
    </Link>
  );
}

function PassportFormsCard() {
  return (
    <section className="flex flex-col justify-between gap-6 rounded-[20px] bg-gradient-to-b from-[#ecfff5] to-[#fafafa] p-7 md:col-span-2">
      <div>
        <h2 className="font-display text-[27px] font-bold leading-tight">Would you rather fill the forms yourself?</h2>
        <p className="mt-2 max-w-lg text-[16px] font-medium">
          Lesser's passport forms are free. Answer a few questions and we fill them in for you.
        </p>
      </div>
      <ul className="flex flex-col gap-3 text-[16px] font-semibold">
        {["Passport renewal", "Lost passport", "Name or address change"].map((t) => (
          <li key={t} className="flex items-center gap-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#07695c] text-white">
              <Check className="h-3.5 w-3.5" />
            </span>
            {t}
          </li>
        ))}
      </ul>
      <a
        href="/tools/indian-passport-forms"
        className="inline-flex h-12 items-center self-start rounded-full bg-black px-7 text-[14px] font-extrabold text-white hover:bg-[#25312f]"
      >
        Open the free passport forms
      </a>
    </section>
  );
}

export function ExpertListPage({
  type,
  title,
  line,
  children,
}: {
  type: ExpertType;
  title: string;
  line: string;
  /** The page's own copy, under the cards: what search engines read. */
  children?: ReactNode;
}) {
  const [query, setQuery] = useState("");
  const { data: experts, isLoading, isError, refetch } = useQuery({
    queryKey: ["experts", type],
    queryFn: () => fetchTaxExperts(type),
  });
  const q = query.trim().toLowerCase();
  const shown = (experts ?? []).filter(
    (e) => !q || [e.name, e.role ?? "", ...e.services].join(" ").toLowerCase().includes(q),
  );

  return (
    <ConsultLayout tab={type} search={{ value: query, onChange: setQuery }}>
      <Banner title={title} line={line} />
      <section aria-label="Experts" className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {isLoading ? (
          [0, 1, 2].map((i) => <Skeleton key={i} className="h-64 rounded-[20px]" />)
        ) : !experts?.length ? (
          <div className={`${CARD} flex flex-col items-start gap-3 p-7`}>
            <h2 className="font-display text-[23px] font-bold" data-testid="text-no-experts">
              {isError ? "Couldn't load experts" : "No experts are taking calls right now"}
            </h2>
            <p className="font-medium text-[#778491]">
              {isError ? "Something went wrong on our side." : "Check back soon, or email use@lesser.tax."}
            </p>
            {isError && (
              <button
                type="button"
                onClick={() => refetch()}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#07695c] px-6 text-[14px] font-extrabold text-white"
                data-testid="button-retry-experts"
              >
                <RefreshCw className="h-4 w-4" /> Try again
              </button>
            )}
          </div>
        ) : (
          shown.map((e) => <ExpertCard key={e.id} expert={e} type={type} />)
        )}
        {type === "passport" && <PassportFormsCard />}
      </section>
      {!!experts?.length && !shown.length && (
        <p className="font-medium">No expert matches that search. Try a name or a topic.</p>
      )}
      {children}
    </ConsultLayout>
  );
}
