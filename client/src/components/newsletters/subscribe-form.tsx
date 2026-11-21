import { useState, type FormEvent } from "react";
import { useLocation } from "wouter";
import { api, loadIdentity, saveIdentity } from "@/lib/newsletter-client";
import { BTN, INPUT } from "./nl-layout";

/**
 * Email box for Lesser Weekly. On success it remembers who subscribed (and the
 * token that lets this browser manage the subscription) and opens the
 * "You're on the list" page. The consent line sits right under the box.
 */
export function SubscribeForm({ id, className = "" }: { id: string; className?: string }) {
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [trap, setTrap] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    const v = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      setError("Enter a valid email address, like name@email.com.");
      return;
    }
    setError("");
    setBusy(true);
    const res = await api.subscribe(v, undefined, trap);
    setBusy(false);
    if (!res.ok) {
      setError(res.data.error ?? "Something went wrong. Please try again.");
      return;
    }
    // Signing up again with the same address must not lose the token this browser already holds.
    const prev = loadIdentity();
    const same = prev?.email === v ? prev : undefined;
    saveIdentity({
      email: v,
      token: res.data.token ?? same?.token,
      confirmed: res.data.status === "confirmed",
      hasDetails: same?.hasDetails,
    });
    navigate("/newsletters/welcome");
  }

  return (
    <div className={className}>
      <form className="flex flex-col gap-3 sm:flex-row" onSubmit={submit} noValidate>
        <input
          id={`${id}-email`}
          type="email"
          placeholder="you@email.com"
          aria-label="Email address"
          aria-describedby={`${id}-msg`}
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`${INPUT} sm:flex-1`}
          data-testid={`input-newsletter-${id}`}
        />
        {/* Honeypot: people never see it, form bots fill it in. */}
        <input
          type="text"
          name="lsr_trap"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={trap}
          onChange={(e) => setTrap(e.target.value)}
          className="absolute -left-[9999px] h-px w-px opacity-0"
        />
        <button className={`${BTN} whitespace-nowrap`} type="submit" disabled={busy} data-testid={`button-newsletter-${id}`}>
          {busy ? "Subscribing..." : "Subscribe free"}
        </button>
      </form>
      <p id={`${id}-msg`} role="status" className={`mt-2 min-h-5 text-sm ${error ? "text-red-600" : "text-muted-foreground"}`}>
        {error || (
          <>
            We will email you Lesser Weekly. Unsubscribe anytime. See our{" "}
            <a href="/privacy" className="text-primary underline-offset-2 hover:underline">privacy policy</a>.
          </>
        )}
      </p>
    </div>
  );
}
