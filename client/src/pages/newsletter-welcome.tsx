// /newsletters/welcome: shown right after subscribing. The email comes from
// this browser's saved sign-up, read in an effect so the prerender matches.

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { NlLayout, NARROW, H1, CARD, BTN, BTN_GHOST } from "@/components/newsletters/nl-layout";
import { loadIdentity } from "@/lib/newsletter-client";

export default function NewsletterWelcomePage() {
  const [email, setEmail] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [hasDetails, setHasDetails] = useState(false);
  useEffect(() => {
    const id = loadIdentity();
    setEmail(id?.email ?? "");
    setConfirmed(Boolean(id?.confirmed));
    setHasDetails(Boolean(id?.hasDetails));
  }, []);

  const steps = [
    { done: true, title: "Subscribed", text: "Your address is saved." },
    confirmed
      ? { done: true, title: "Email already confirmed", text: "You've already confirmed this email address, so there is nothing more to do." }
      : { now: true, title: "Confirm your email", text: "Open the message from Lesser Weekly and tap Confirm. Nothing arrives? Check your spam folder." },
    {
      title: hasDetails ? "Your details" : "Add your details",
      text: hasDetails ? "Your work type, income range, state and interests are saved. You can change them any time." : "Work type, income range, state and interests, saved as ranges and categories.",
      action: <a className={BTN} href="/newsletters/preferences">{hasDetails ? "Edit details" : "Add details"}</a>,
    },
    { title: "See published editions", text: "Everything we have sent to the web is listed on the newsletter page.", action: <a className={BTN_GHOST} href="/newsletters">View editions</a> },
  ];

  return (
    <NlLayout sourcePage="/newsletters/welcome">
      <section className={NARROW}>
        <div className="flex flex-col items-center text-center">
          <span className="mb-5 grid h-16 w-16 place-items-center rounded-full bg-[#e8f5f3] text-primary"><Check className="h-8 w-8" strokeWidth={2.4} aria-hidden="true" /></span>
          <h1 className={H1}>You&apos;re on the list</h1>
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
            {confirmed ? (
              <>{email ? <b className="text-foreground">{email}</b> : "This email"} is already confirmed, so you will keep receiving Lesser Weekly. There is nothing more to do.</>
            ) : (
              <>{email ? <>Check the inbox of <b className="text-foreground">{email}</b> for a confirmation email from Lesser Weekly.</> : <>Check your inbox for a confirmation email from Lesser Weekly.</>} Confirm it to start receiving the newsletter.</>
            )}
          </p>
        </div>
        <ol className={`${CARD} mt-10 divide-y divide-[#e0e8e5] !p-0`}>
          {steps.map((s, i) => (
            <li key={s.title} className="grid grid-cols-[36px_1fr] items-center gap-4 p-5 sm:grid-cols-[36px_1fr_auto]">
              <span className={`grid h-8 w-8 place-items-center rounded-full border-2 text-sm font-bold ${s.done ? "border-primary bg-primary text-white" : s.now ? "border-primary text-primary" : "border-[#e0e8e5] text-muted-foreground"}`}>
                {s.done ? <Check className="h-4 w-4" aria-hidden="true" /> : i + 1}
              </span>
              <div>
                <h2 className="text-base font-bold text-foreground">{s.title}</h2>
                <p className="text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </div>
              {s.action && <div className="col-start-2 sm:col-start-auto">{s.action}</div>}
            </li>
          ))}
        </ol>
      </section>
    </NlLayout>
  );
}
