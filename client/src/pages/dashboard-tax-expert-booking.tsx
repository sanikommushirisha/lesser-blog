// After payment: confirm it, show the booked call, or ask for another time.
import { useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "wouter";
import { Loader2, Video } from "lucide-react";
import { Banner, ConsultLayout } from "@/components/consult/consult-layout";
import { CARD } from "@/components/consult/expert-list";
import { SlotPicker, whenLabel } from "@/components/consult/slot-picker";
import { ExpertAvatar } from "@/components/tax-expert-avatar";
import {
  ApiError,
  expertsPath,
  fetchAvailability,
  fetchBooking,
  formatPrice,
  pickTime,
  type ConsultationBooking,
} from "@/lib/tax-experts";

// Stripe's webhook can land a few seconds after the redirect, and the booking
// only flips to "booked" once the scheduler confirms, so poll until settled.
const POLL_MS = { pending_payment: 3000, paid: 5000 } as const;

const BUTTON = "inline-flex min-h-[48px] items-center gap-2 self-start rounded-full px-6 text-[14px] font-extrabold";

function Panel({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <section className={`${CARD} flex flex-col gap-4 p-7 sm:p-8`}>
      <h1 className="font-display text-[28px] font-bold leading-tight" data-testid="text-booking-status">
        {title}
      </h1>
      {children}
    </section>
  );
}

function Who({ booking }: { booking: ConsultationBooking }) {
  return (
    <div className="flex items-center gap-4">
      <ExpertAvatar name={booking.expert.name} photoUrl={booking.expert.photoUrl} className="h-16 w-16 shrink-0" />
      <div>
        <p className="font-display text-[22px] font-bold">{booking.expert.name}</p>
        {booking.expert.role && <p className="font-medium text-[#778491]">{booking.expert.role}</p>}
      </div>
    </div>
  );
}

function Booked({ booking }: { booking: ConsultationBooking }) {
  const meeting = booking.meeting!;
  const passport = booking.expert.type === "passport";
  const prep = [
    { title: "Your Lesser account", text: "New to Lesser? Set your password with the link we emailed you, to add documents. Keep your confirmation email for the call details.", href: "/app/auth/forgot-password", link: "Email me a password link" },
    {
      title: "Add your documents",
      text: passport ? "A copy of your current passport and any forms you have filled." : "Last year's return, W-2s and any IRS letters.",
      href: "/app/documents",
      link: "Add files",
    },
    { title: "Questions before the call?", text: "Write to us and we'll pass it to your expert.", href: "mailto:use@lesser.tax", link: "Email us" },
  ];
  return (
    <>
      <Banner title="Your call is booked" line={`Your confirmation and call invite are on their way to ${booking.customerEmail ?? "your email"}.`} />
      <article className={`${CARD} flex flex-wrap items-center gap-6 p-7`}>
        <div className="min-w-[240px] flex-1">
          <Who booking={booking} />
        </div>
        <div className="min-w-[240px] flex-1">
          <p className="text-[18px] font-extrabold">{whenLabel(meeting.start)}</p>
          <p className="font-medium text-[#778491]">
            {booking.durationMinutes} min, {formatPrice(booking.amountCents)} paid
          </p>
        </div>
        {meeting.meetingUrl && (
          <a href={meeting.meetingUrl} target="_blank" rel="noopener noreferrer" className={`${BUTTON} bg-[#07695c] text-white`} data-testid="link-meeting">
            <Video className="h-4 w-4" /> Join meeting
          </a>
        )}
      </article>
      <section aria-labelledby="before-call">
        <h2 id="before-call" className="font-display text-[26px] font-bold">Before the call</h2>
        <div className="mt-4 grid gap-6 md:grid-cols-3">
          {prep.map((p) => (
            <div key={p.title} className={`${CARD} flex flex-col gap-2 p-6`}>
              <h3 className="text-[17px] font-extrabold">{p.title}</h3>
              <p className="flex-1 font-medium text-[#778491]">{p.text}</p>
              <a href={p.href} className={`${BUTTON} mt-2 border border-[#07695c] text-[#07695c]`}>
                {p.link}
              </a>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

/** The picked time was taken while they paid: choose another. */
function PickAnother({ booking, sessionId }: { booking: ConsultationBooking; sessionId: string }) {
  const queryClient = useQueryClient();
  const [start, setStart] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const availability = useQuery({
    queryKey: ["tax-expert-availability", booking.expert.id],
    queryFn: () => fetchAvailability(booking.expert.id),
  });
  const slots = availability.data?.slots ?? [];

  const book = async () => {
    if (sending) return;
    if (!start) return setError("Pick a day and a time first.");
    setSending(true);
    setError(null);
    try {
      queryClient.setQueryData(["tax-expert-booking", sessionId], await pickTime(sessionId, start));
    } catch (err) {
      setError(err instanceof ApiError && err.message ? err.message : "Couldn't book that time. Please try again.");
      await availability.refetch();
    } finally {
      setSending(false);
    }
  };

  return (
    <Panel title="Payment received. Pick your time">
      <Who booking={booking} />
      <p className="font-medium">The time you chose is no longer open. Pick another; you are not charged again.</p>
      {slots.length > 0 ? (
        <>
          <SlotPicker slots={slots} value={start} onChange={(v) => { setStart(v); setError(null); }} />
          <button type="button" onClick={book} aria-busy={sending} className={`${BUTTON} bg-black text-white`}>
            {sending && <Loader2 className="h-4 w-4 animate-spin" />}
            {sending ? "Booking…" : "Book this time"}
          </button>
        </>
      ) : (
        !availability.isLoading && <FallbackLink booking={booking} />
      )}
      {error && (
        <p role="alert" className="font-semibold text-[#c13708]">
          {error}
        </p>
      )}
    </Panel>
  );
}

function FallbackLink({ booking }: { booking: ConsultationBooking }) {
  return booking.schedulingUrl ? (
    <a href={booking.schedulingUrl} target="_blank" rel="noopener noreferrer" className={`${BUTTON} border border-[#07695c] text-[#07695c]`}>
      Pick a time on the expert's calendar
    </a>
  ) : (
    <p className="font-medium">
      Email <a href="mailto:use@lesser.tax" className="font-bold text-[#07695c]">use@lesser.tax</a> and we'll set your time.
    </p>
  );
}

export default function DashboardTaxExpertBookingPage() {
  const { id } = useParams<{ id: string }>();
  const sessionId = new URLSearchParams(window.location.search).get("session_id");

  const { data: booking, isLoading, isError } = useQuery({
    queryKey: ["tax-expert-booking", sessionId],
    queryFn: () => fetchBooking(sessionId!),
    enabled: !!sessionId,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === "pending_payment" || status === "paid" ? POLL_MS[status] : false;
    },
    refetchIntervalInBackground: true,
  });

  const type = booking?.expert.type ?? (window.location.pathname.includes("passport") ? "passport" : "tax");
  const back = (
    <Link href={`${expertsPath(type)}/${id}`} className={`${BUTTON} bg-[#07695c] text-white`}>
      Back to the expert
    </Link>
  );

  let body: ReactNode;
  if (!sessionId || isError) {
    body = (
      <Panel title="We couldn't find this booking">
        <p className="font-medium">
          If you were charged, email <a href="mailto:use@lesser.tax" className="font-bold text-[#07695c]">use@lesser.tax</a> and
          we'll sort it out.
        </p>
        {back}
      </Panel>
    );
  } else if (isLoading || !booking || booking.status === "pending_payment") {
    body = (
      <Panel title="Confirming your payment…">
        <p className="flex items-center gap-2 font-medium">
          <Loader2 className="h-4 w-4 animate-spin text-[#07695c]" /> This usually takes a few seconds.
        </p>
      </Panel>
    );
  } else if (booking.status === "cancelled") {
    body = <Panel title="This booking was cancelled">{back}</Panel>;
  } else if (booking.meeting) {
    body = <Booked booking={booking} />;
  } else if (booking.needsTime) {
    body = <PickAnother booking={booking} sessionId={sessionId} />;
  } else {
    body = (
      <Panel title="Payment received. Booking your time…">
        <Who booking={booking} />
        <p className="flex items-center gap-2 font-medium">
          <Loader2 className="h-4 w-4 animate-spin text-[#07695c]" /> This takes a few seconds.
        </p>
        <p className="font-medium text-[#778491]">
          Still here after a minute? Your payment is safe. Choose a time another way:
        </p>
        <FallbackLink booking={booking} />
      </Panel>
    );
  }

  return <ConsultLayout tab={type}>{body}</ConsultLayout>;
}
