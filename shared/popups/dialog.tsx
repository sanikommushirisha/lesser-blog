// The two pop-up dialogs. Loaded on demand by site-popups.tsx (with their CSS and
// copy.tsx), so nothing here is in a page's first download.

import { useEffect, useId, useRef, useState, type FormEvent, type MutableRefObject, type ReactNode } from "react";
import type { SignupAnswers } from "../popup-answers";
import { POPUP_LEAD_PATH, type PopupLead } from "../popup-leads";
import { markSignedUp, rememberSignupPrefill } from "../popup-rules";
import { COPY, EXIT_PRICES } from "./copy";
import type { CopyId } from "./pages";
import "./popups.css";

const IMG = "/images/home-v2";
/** Relative on purpose: sign-up must open on this same address, because the hand-off sits in this tab's sessionStorage. */
const SIGNUP_PATH = "/app/auth/sign-up";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface Shared {
  /** What the visitor typed, kept if one pop-up takes the other's place. */
  email: MutableRefObject<string>;
  onClose: () => void;
  onSubmitting: (busy: boolean) => void;
  onSubmitted: (detail?: string) => void;
}

/**
 * Saves the email as a lead (admin Leads > Website pop-ups, and an email to the
 * team). Resolves to whether it was saved.
 */
async function saveLead(lead: PopupLead, timeoutMs: number): Promise<boolean> {
  const ctl = new AbortController();
  const timer = window.setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const res = await fetch(POPUP_LEAD_PATH, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...lead, pagePath: window.location.pathname }),
      keepalive: true,
      signal: ctl.signal,
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}

/** Hands the visitor to the app's sign-up with the email and the answers already given. */
function goToSignup(source: string, email: string, extra: { detail?: string; answers?: SignupAnswers; passport?: boolean } = {}) {
  markSignedUp();
  rememberSignupPrefill({ email, source, detail: extra.detail, answers: extra.answers });
  if (extra.passport) {
    // On the forms page, its own hand-off button also carries the details typed into the forms.
    const own = document.querySelector<HTMLAnchorElement>('[data-testid="passport-signup"]');
    if (own) return own.click();
  }
  const params = new URLSearchParams({ utm_source: "website", utm_medium: "popup", utm_campaign: source });
  if (extra.passport) params.set("service", "passport");
  window.location.href = `${SIGNUP_PATH}?${params}`;
}

type IntercomCall = (cmd: string, opts?: object) => void;

function Shell({ label, onClose, exit, side, children }: { label: string; onClose: () => void; exit?: boolean; side: ReactNode; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const root = document.documentElement;
    const overflow = root.style.overflow;
    const before = document.activeElement as HTMLElement | null;
    root.style.overflow = "hidden";

    // With a mouse, start in the email field. On phones that would throw the keyboard over the pop-up.
    const typing = window.matchMedia("(hover: hover)").matches;
    ((typing && box.current?.querySelector<HTMLElement>("input")) || box.current)?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close.current();
      if (e.key !== "Tab" || !box.current) return;
      const stops = box.current.querySelectorAll<HTMLElement>("button:not(:disabled), input");
      const first = stops[0];
      const last = stops[stops.length - 1];
      const at = document.activeElement;
      if (e.shiftKey ? at === first || at === box.current : at === last) {
        e.preventDefault();
        (e.shiftKey ? last : first)?.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    // The chat sits above everything on the page: put it away while the pop-up is open.
    const chat = (show: boolean) => {
      try {
        const ic = (window as unknown as { Intercom?: IntercomCall }).Intercom;
        if (!show) ic?.("hide");
        ic?.("update", { hide_default_launcher: !show });
      } catch {
        // No chat on this page.
      }
    };
    chat(false);
    return () => {
      root.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      chat(true);
      before?.focus?.({ preventScroll: true });
    };
  }, []);

  return (
    <div className="ltp" data-lt-popup={exit ? "exit" : "signup"}>
      {/* A stray click outside must not cost the visitor the 20%: that one closes with X, "No thanks" or Esc. */}
      <div className="ltp-shade" onClick={exit ? undefined : onClose} aria-hidden="true" />
      <div ref={box} className={`ltp-box${exit ? " ltp-exit" : ""}`} role="dialog" aria-modal="true" aria-label={label} data-lt-popup="" tabIndex={-1}>
        {side}
        {children}
        <button type="button" className="ltp-x" aria-label="Close" onClick={onClose}>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}

/** Title, words, email and button. `send` returns an error to show, or nothing when the visitor is on the way to sign-up. */
function EmailForm(props: Shared & { title: string; intro: string; button: string; fine: string; send: (email: string) => Promise<string | void>; children?: ReactNode; after?: ReactNode }) {
  const { email, title, intro, button, fine, send, children, after } = props;
  const [value, setValue] = useState(email.current);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const id = useId();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const clean = value.trim().toLowerCase();
    if (!EMAIL_RE.test(clean)) return setError("Enter a valid email address.");
    setBusy(true);
    setError("");
    props.onSubmitting(true);
    const problem = await send(clean);
    if (!problem) return; // the browser is on its way to sign-up: keep the button busy
    props.onSubmitting(false);
    setBusy(false);
    setError(problem);
  };

  return (
    <form className="ltp-main" onSubmit={submit} noValidate>
      <h2>{title}</h2>
      <p>{intro}</p>
      {children}
      <label htmlFor={id}>Email</label>
      <input
        id={id}
        type="email"
        autoComplete="email"
        placeholder="you@email.com"
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(e) => {
          setValue(e.target.value);
          email.current = e.target.value;
          setError("");
        }}
      />
      {error && (
        <p id={`${id}-error`} className="ltp-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="ltp-btn" disabled={busy}>
        {button}
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {after}
      <small>{fine}</small>
    </form>
  );
}

export function SignupDialog({ copy: copyId, label, ...shared }: Shared & { copy: CopyId; label?: string }) {
  const copy = COPY[copyId];
  const [picked, setPicked] = useState(0);
  const option = copy.ask?.options[picked];

  return (
    <Shell label={copy.title} onClose={shared.onClose} side={<div className="ltp-art">{copy.art}</div>}>
      <EmailForm
        {...shared}
        title={copy.title}
        // After a passport form download, say which one it was.
        intro={label ? `${label} is downloaded. ${copy.intro}` : copy.intro}
        button="Create my free account"
        fine={copy.fine ?? "Free to sign up. No payment required."}
        send={async (email) => {
          shared.onSubmitted(option?.label);
          // A lead that does not save is lost, but never the visitor's sign-up.
          await saveLead({ email, popup: copy.lead.popup, choice: option?.lead ?? copy.lead.choice }, 2500);
          goToSignup(copyId, email, {
            detail: option?.label,
            answers: option?.answers ?? copy.answers,
            passport: option?.passport ?? copy.passport,
          });
        }}
      >
        {copy.ask && (
          <fieldset className="ltp-ask">
            <legend>{copy.ask.label}</legend>
            {copy.ask.options.map((o, i) => (
              <button key={o.label} type="button" aria-pressed={i === picked} onClick={() => setPicked(i)}>
                {o.label}
              </button>
            ))}
          </fieldset>
        )}
      </EmailForm>
    </Shell>
  );
}

/**
 * How a 20% lead is marked. The portal does not know an "exit" pop-up yet and
 * refuses ids it does not know, but "offers" takes any lowercase word as its
 * choice, so the 20% arrives as an offer with this choice.
 */
const EXIT_LEAD = { popup: "offers", choice: "exittwentyoff" } as const;

export function ExitDialog(shared: Shared) {
  return (
    <Shell
      exit
      label="20% off before you go"
      onClose={shared.onClose}
      side={
        <div className="ltp-off">
          <img src={`${IMG}/cta-topographic.svg`} alt="" />
          <strong>20%</strong>
          <span>off</span>
          <small>your first year with Lesser Tax</small>
        </div>
      }
    >
      <EmailForm
        {...shared}
        title="Before you go"
        intro="Create your account from this window and take 20% off. Close it and the discount is gone."
        button="Sign up with 20% off"
        fine="We save the 20% to this email, so sign up with the same one."
        send={async (email) => {
          // Unlike the sign-up pop-ups, this one makes a promise: no sign-up until it is on record.
          if (!(await saveLead({ email, ...EXIT_LEAD }, 8000))) return "We could not save your 20% just now. Please try again.";
          shared.onSubmitted();
          goToSignup("exit-20", email);
        }}
        after={
          <button type="button" className="ltp-no" onClick={shared.onClose}>
            No thanks
          </button>
        }
      >
        <div className="ltp-prices">
          {EXIT_PRICES.map(([plan, price, withOffer]) => (
            <div key={plan}>
              {plan}
              <b>{withOffer}</b>
              <s>{price}</s>
            </div>
          ))}
        </div>
      </EmailForm>
    </Shell>
  );
}
