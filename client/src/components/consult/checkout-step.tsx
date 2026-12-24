// Step two: the visitor's name, email and note, then Stripe for phone and card.
// An email that already has an account is asked to log in instead.
import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Loader2 } from "lucide-react";
import { ExpertAvatar } from "@/components/tax-expert-avatar";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  ApiError,
  authUrl,
  expertsPath,
  fetchMe,
  formatPrice,
  startCheckout,
  type ExpertType,
  type TaxExpertDetail,
} from "@/lib/tax-experts";
import { CARD } from "./expert-list";
import { whenLabel } from "./slot-picker";

const INPUT = "w-full rounded-[12px] border border-[#778491] bg-white px-4 text-[16px] font-medium";

export function CheckoutStep({
  expert,
  type,
  start,
  durationMinutes,
  onBack,
}: {
  expert: TaxExpertDetail;
  type: ExpertType;
  start: string;
  durationMinutes: number;
  onBack: () => void;
}) {
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [registered, setRegistered] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const { data: session } = useQuery({ queryKey: ["consult-me"], queryFn: fetchMe });
  // A staff or partner login is not who the call is for: ask for details.
  const me = session && session.isClient !== false ? session : null;
  const returnPath = `${expertsPath(type)}/${expert.id}?start=${encodeURIComponent(start)}`;

  const pay = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    if (!me && !name.trim()) {
      setNameError("Enter your name.");
      document.getElementById("consult-name")?.focus();
      return;
    }
    if (!me && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setEmailError(email.trim() ? "Enter a valid email, like name@example.com." : "Enter your email.");
      document.getElementById("consult-email")?.focus();
      return;
    }
    setSending(true);
    setError(null);
    try {
      window.location.href = await startCheckout({
        id: expert.id,
        type,
        start,
        name: me ? undefined : name.trim(),
        email: me ? undefined : email.trim().toLowerCase(),
        notes: notes.trim(),
      });
    } catch (err) {
      if (err instanceof ApiError && err.code === "account_exists") {
        // Already signed in as staff or partner with that address: logging in won't help.
        if (session?.email.toLowerCase() === email.trim().toLowerCase()) {
          setEmailError("That is your staff or partner account. Use a different email.");
        } else {
          setRegistered(true);
        }
        setSending(false);
        return;
      }
      if (err instanceof ApiError && err.code === "email_undeliverable") {
        setEmailError(err.message);
        setSending(false);
        return;
      }
      setError(
        err instanceof ApiError && err.message ? err.message : "Couldn't start payment. Please try again.",
      );
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <button type="button" onClick={onBack} className="flex items-center gap-2 self-start text-[14px] font-extrabold text-[#07695c]">
        <ArrowLeft className="h-4 w-4" /> Change the time
      </button>
      <h1 className="font-display text-[30px] font-bold leading-tight sm:text-[36px]">Your details and payment</h1>
      <div className="flex flex-col-reverse gap-6 lg:flex-row lg:items-start">
        <form onSubmit={pay} noValidate className={`${CARD} flex flex-1 flex-col gap-5 p-6 sm:p-8`}>
          {me ? (
            <p className="break-words font-medium">
              Booking as <strong>{me.email}</strong>. Your call invite and confirmation go there.
            </p>
          ) : (
            <>
            <label className="flex flex-col gap-2 text-[14px] font-bold">
              Full name
              <input
                id="consult-name"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setNameError(null);
                }}
                aria-invalid={!!nameError}
                className={`${INPUT} h-[52px] ${nameError ? "!border-[#c13708]" : ""}`}
                data-testid="input-consult-name"
              />
              {nameError && (
                <span role="alert" className="font-semibold text-[#c13708]">
                  {nameError}
                </span>
              )}
            </label>
            <label className="flex flex-col gap-2 text-[14px] font-bold">
              Email
              <input
                id="consult-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailError(null);
                }}
                aria-invalid={!!emailError}
                className={`${INPUT} h-[52px] ${emailError ? "!border-[#c13708]" : ""}`}
                data-testid="input-consult-email"
              />
              {emailError ? (
                <span role="alert" className="font-semibold text-[#c13708]">
                  {emailError}
                </span>
              ) : (
                <span className="font-medium text-[#778491]">Check it: your call invite and confirmation go here.</span>
              )}
            </label>
            </>
          )}
          <label className="flex flex-col gap-2 text-[14px] font-bold">
            What would you like help with? (optional)
            <textarea
              rows={3}
              maxLength={1000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={`${INPUT} py-3`}
            />
          </label>
          <p className="text-[14px] font-medium text-[#1d2826]">
            Next you add your phone and card on Stripe's secure page.
          </p>
          <button
            type="submit"
            aria-busy={sending}
            className="flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-black px-8 text-[16px] font-extrabold text-white hover:bg-[#25312f]"
            data-testid="button-pay-consultation"
          >
            {sending && <Loader2 className="h-4 w-4 animate-spin" />}
            {sending ? "Opening payment…" : `Pay ${formatPrice(expert.priceCents)} and book`}
          </button>
          {error && (
            <p role="alert" className="font-semibold text-[#c13708]">
              {error}
            </p>
          )}
          <p className="text-[13px] font-medium text-[#778491]">
            By paying you agree to Lesser's <a href="/terms" className="underline">terms</a>
            {me ? "." : " and to an account being created with your email."}
            {!me && (
              <>
                {" "}
                Already have one?{" "}
                <a href={authUrl("login", returnPath)} className="font-bold text-[#07695c]">
                  Login
                </a>
              </>
            )}
          </p>
        </form>
        <aside aria-label="Your call" className="flex flex-col gap-4 rounded-[20px] bg-[#07695c] p-7 text-white lg:w-[330px]">
          <div className="flex items-center gap-3">
            <ExpertAvatar name={expert.name} photoUrl={expert.photoUrl} className="h-14 w-14 shrink-0" />
            <div className="min-w-0">
              <p className="font-display text-[21px] font-bold leading-tight">{expert.name}</p>
              {expert.role && <p className="text-[14px] font-medium">{expert.role}</p>}
            </div>
          </div>
          <div>
            <p className="text-[17px] font-extrabold">{whenLabel(start)}</p>
            <p className="font-medium">{durationMinutes} min call</p>
          </div>
          <div className="flex items-baseline justify-between border-t border-white/30 pt-4 font-semibold">
            <span>Total</span>
            <span className="font-display text-[34px] font-bold">{formatPrice(expert.priceCents)}</span>
          </div>
        </aside>
      </div>
      <Dialog open={registered} onOpenChange={setRegistered}>
        <DialogContent className="max-w-[440px] gap-0 rounded-[20px] border-[#eee] bg-white p-8 text-center text-[#1d2826] sm:rounded-[20px]">
          <DialogTitle className="font-display text-[28px] font-bold leading-tight">You already have an account</DialogTitle>
          <DialogDescription className="mt-3 break-words text-[16px] font-medium text-[#1d2826]">
            <strong>{email.trim().toLowerCase()}</strong> is registered with Lesser. Log in to schedule your call. We keep the
            time you picked.
          </DialogDescription>
          <a
            href={authUrl("login", returnPath)}
            className="mt-6 flex min-h-[52px] items-center justify-center rounded-full bg-black px-8 text-[16px] font-extrabold text-white hover:bg-[#25312f]"
            data-testid="link-popup-login"
          >
            Log in now
          </a>
          <button
            type="button"
            onClick={() => {
              setRegistered(false);
              setEmail("");
            }}
            className="mt-3 min-h-[52px] rounded-full border border-[#07695c] px-8 text-[14px] font-extrabold text-[#07695c] hover:bg-[#ecfff5]"
          >
            Use a different email
          </button>
          <a href="/app/auth/forgot-password" className="mt-4 text-[14px] font-bold text-[#07695c] hover:underline">
            No password yet? Email me a link
          </a>
        </DialogContent>
      </Dialog>
    </div>
  );
}
