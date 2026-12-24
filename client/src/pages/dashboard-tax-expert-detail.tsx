// An expert's profile with the day and time picker, then the details step.
// Serves both /dashboard/tax-experts/:id and /dashboard/passport-experts/:id.
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "wouter";
import { ArrowLeft } from "lucide-react";
import { CheckoutStep } from "@/components/consult/checkout-step";
import { ConsultLayout } from "@/components/consult/consult-layout";
import { CARD } from "@/components/consult/expert-list";
import { SlotPicker } from "@/components/consult/slot-picker";
import { ExpertAvatar } from "@/components/tax-expert-avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ApiError,
  expertsPath,
  fetchAvailability,
  fetchTaxExpert,
  flagFor,
  formatPrice,
  type ExpertType,
  type TaxExpertDetail,
} from "@/lib/tax-experts";

function Profile({ expert }: { expert: TaxExpertDetail }) {
  const facts = [
    expert.firmName && `Works at ${expert.firmName}`,
    [expert.qualification, expert.university].filter(Boolean).join(", "),
    expert.yearsOfExperience != null && `${expert.yearsOfExperience} years of experience`,
    expert.jurisdictions.length > 0 && `Services for ${expert.jurisdictions.map((j) => `${flagFor(j)} ${j}`).join(", ")}`,
  ].filter(Boolean) as string[];

  return (
    <section className={`${CARD} flex min-w-0 flex-1 flex-col gap-6 p-6 sm:p-8`}>
      <div className="flex items-center gap-5">
        <ExpertAvatar name={expert.name} photoUrl={expert.photoUrl} className="h-[104px] w-[104px] shrink-0 text-3xl" />
        <div className="min-w-0">
          <h1 className="font-display text-[30px] font-bold leading-tight sm:text-[36px]" data-testid="text-expert-name">
            {expert.name}
          </h1>
          {expert.role && <p className="mt-1 text-[16px] font-medium text-[#778491]">{expert.role}</p>}
        </div>
      </div>
      {expert.bio && <p className="text-[16px] font-medium leading-7">{expert.bio}</p>}
      {facts.length > 0 && (
        <ul className="flex flex-col gap-2 text-[15px] font-medium text-[#1d2826]">
          {facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-2 border-t border-[#eee] pt-5">
        {expert.services.map((s) => (
          <span key={s} className="rounded-full bg-[#ecfff5] px-3.5 py-1.5 text-[13px] font-semibold">
            {s}
          </span>
        ))}
      </div>
    </section>
  );
}

export default function DashboardTaxExpertDetailPage() {
  const { id } = useParams<{ id: string }>();
  // Back from Login with the slot they had picked: go on to the details step.
  const [start, setStart] = useState<string | null>(
    () => new URLSearchParams(window.location.search).get("start"),
  );
  const [step, setStep] = useState<"pick" | "details">(start ? "details" : "pick");
  const [pickError, setPickError] = useState(false);

  const { data: expert, isLoading, error } = useQuery({
    queryKey: ["tax-expert", id],
    queryFn: () => fetchTaxExpert(id),
  });
  const availability = useQuery({
    queryKey: ["tax-expert-availability", id],
    queryFn: () => fetchAvailability(id),
    enabled: !!expert,
  });

  const type: ExpertType = expert?.expertType ?? (window.location.pathname.includes("passport") ? "passport" : "tax");
  const slots = availability.data?.slots ?? [];
  const minutes = availability.data?.durationMinutes ?? expert?.durationMinutes ?? 30;

  const next = () => {
    if (!start || !slots.some((s) => s.start === start)) return setPickError(true);
    setStep("details");
    window.scrollTo(0, 0);
  };

  return (
    <ConsultLayout tab={type}>
      {isLoading ? (
        <Skeleton className="h-72 rounded-[20px]" />
      ) : !expert ? (
        <div className={`${CARD} flex flex-col items-start gap-4 p-8`}>
          <h1 className="font-display text-[26px] font-bold">
            {error instanceof ApiError && error.status === 404 ? "This expert isn't available" : "Couldn't load this expert"}
          </h1>
          <Link href={expertsPath(type)} className="rounded-full bg-[#07695c] px-6 py-3 text-[14px] font-extrabold text-white">
            See all experts
          </Link>
        </div>
      ) : step === "details" && start ? (
        <CheckoutStep
          expert={expert}
          type={type}
          start={start}
          durationMinutes={minutes}
          onBack={() => setStep("pick")}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <Link href={expertsPath(type)} className="flex items-center gap-2 self-start text-[14px] font-extrabold text-[#07695c]">
            <ArrowLeft className="h-4 w-4" /> {type === "passport" ? "Passport" : "US taxation"}
          </Link>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            <Profile expert={expert} />
            <section aria-label="Choose a call" className={`${CARD} flex flex-col gap-6 p-6 sm:p-8 lg:w-[440px] lg:shrink-0`}>
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-[16px] font-extrabold">{minutes} min call</p>
                <p className="font-display text-[32px] font-bold">{formatPrice(expert.priceCents)}</p>
              </div>
              {availability.isLoading ? (
                <Skeleton className="h-48" />
              ) : slots.length === 0 ? (
                <p className="font-semibold text-[#c13708]" data-testid="text-no-availability">
                  {availability.isError
                    ? "Couldn't load the open times. Refresh to try again."
                    : "No open times in the next two weeks. Email use@lesser.tax and we'll find one."}
                </p>
              ) : (
                <>
                  <SlotPicker
                    slots={slots}
                    value={start}
                    onChange={(v) => {
                      setStart(v);
                      setPickError(false);
                    }}
                  />
                  <div>
                    <button
                      type="button"
                      onClick={next}
                      className="min-h-[54px] w-full rounded-full bg-black text-[16px] font-extrabold text-white hover:bg-[#25312f]"
                      data-testid="button-book-consultation"
                    >
                      Continue with {formatPrice(expert.priceCents)}
                    </button>
                    {pickError && (
                      <p role="alert" className="mt-2 font-semibold text-[#c13708]">
                        Pick a day and a time first.
                      </p>
                    )}
                  </div>
                </>
              )}
            </section>
          </div>
        </div>
      )}
    </ConsultLayout>
  );
}
