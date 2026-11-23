// /newsletters/unsubscribe: one click, no login, when this browser created the
// subscription. Anyone else uses the unsubscribe link Kit puts in every email.

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { NlLayout, NARROW, H1, CARD, BTN, BTN_GHOST } from "@/components/newsletters/nl-layout";
import { useToast } from "@/hooks/use-toast";
import { api, loadIdentity, type Identity } from "@/lib/newsletter-client";

export default function NewsletterUnsubscribePage() {
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { toast } = useToast();
  useEffect(() => setIdentity(loadIdentity()), []);

  const manage = identity?.token ? { email: identity.email, token: identity.token } : null;

  async function unsubscribe() {
    if (!manage) return;
    setBusy(true);
    setError("");
    const res = await api.unsubscribe(manage);
    setBusy(false);
    if (!res.ok) return setError(res.data.error ?? "Something went wrong. Please try again.");
    setDone(true);
  }
  async function again() {
    if (!manage) return;
    setBusy(true);
    const res = await api.resubscribe(manage);
    setBusy(false);
    if (!res.ok) return setError(res.data.error ?? "Something went wrong. Please try again.");
    setDone(false);
    toast({ title: "Welcome back", description: "Check your email to confirm." });
  }

  return (
    <NlLayout sourcePage="/newsletters/unsubscribe">
      <section className={NARROW}>
        <div className={`${CARD} flex flex-col items-center gap-3 px-6 py-10 text-center sm:px-12`}>
          {done ? (
            <>
              <span className="grid h-16 w-16 place-items-center rounded-full bg-[#e8f5f3] text-primary"><Check className="h-8 w-8" strokeWidth={2.4} aria-hidden="true" /></span>
              <h1 className={H1}>You&apos;re unsubscribed</h1>
              <p className="text-muted-foreground">No more emails from Lesser Weekly. It can take a few minutes to take effect.</p>
              <div className="mt-3 flex flex-wrap justify-center gap-3">
                <button className={BTN} type="button" onClick={again} disabled={busy}>Oops, subscribe me again</button>
                <a className={BTN_GHOST} href="/newsletters">Back to the newsletter page</a>
              </div>
            </>
          ) : (
            <>
              <h1 className={H1}>Sorry to see you go</h1>
              {manage ? (
                <>
                  <p className="text-muted-foreground">You will stop getting Lesser Weekly at <b className="text-foreground">{manage.email}</b>.</p>
                  <div className="mt-3 flex flex-wrap justify-center gap-3">
                    <button className="inline-flex items-center justify-center rounded-xl bg-red-600 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-red-700 disabled:opacity-60" type="button" onClick={unsubscribe} disabled={busy}>
                      {busy ? "Unsubscribing..." : "Unsubscribe"}
                    </button>
                    <a className={BTN_GHOST} href="/newsletters/preferences">Pause or change preferences instead</a>
                  </div>
                </>
              ) : (
                <p className="max-w-md text-muted-foreground">
                  To stop Lesser Weekly, use the unsubscribe link at the bottom of any edition. It works in one click, with no login. Want fewer emails instead? Change your{" "}
                  <a href="/newsletters/preferences" className="font-semibold text-primary hover:underline">preferences</a>.
                </p>
              )}
              <p role="status" className={`min-h-5 text-sm ${error ? "text-red-600" : ""}`}>{error}</p>
            </>
          )}
        </div>
      </section>
    </NlLayout>
  );
}
