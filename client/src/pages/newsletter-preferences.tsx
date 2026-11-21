// /newsletters/preferences: add or edit a subscriber's details. Details are
// saved in the Lesser portal database (through /api/newsletters/preferences),
// with the same ranges kept in Kit as custom fields. Nothing is pre-filled for
// a new subscriber; every field is checked when they press the button, and each
// problem is shown in red under its field. A subscriber who already saved details
// sees them loaded and gets "Edit your details".

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocation } from "wouter";
import { NlLayout, WRAP, EYEBROW, H1, CARD, BTN, INPUT } from "@/components/newsletters/nl-layout";
import { useToast } from "@/hooks/use-toast";
import { api, loadIdentity, saveIdentity, updateIdentity, type Identity } from "@/lib/newsletter-client";
import {
  INCOMES, INCOME_LABEL, INTERESTS, INTEREST_LABEL, PAUSE_DAYS, US_STATES, WORKS, WORK_HINT, WORK_LABEL,
  validateDetails, type DetailsErrors, type Interest, type Preferences,
} from "@shared/newsletters";

const LABEL = "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground";
const ERROR = "mt-1.5 text-sm font-medium text-red-600";

function pauseDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + PAUSE_DAYS);
  return d.toISOString().slice(0, 10);
}
const today = () => new Date().toISOString().slice(0, 10);

interface Form {
  work: string;
  income: string;
  state: string;
  interests: Interest[];
  pausedUntil: string | null;
}
const EMPTY: Form = { work: "", income: "", state: "", interests: [], pausedUntil: null };

export default function NewsletterPreferencesPage() {
  const [form, setForm] = useState<Form>(EMPTY);
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<DetailsErrors & { email?: string }>({});
  const [formError, setFormError] = useState("");
  const [loadError, setLoadError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();
  const [, navigate] = useLocation();

  // A subscriber this browser knows: fill the form with whatever they saved before.
  // The copy this browser kept shows at once; if there is a token, the server's copy
  // (the record) replaces it. A server answer of "nothing saved" never blanks the form.
  useEffect(() => {
    const id = loadIdentity();
    setIdentity(id);
    const fill = (d: Preferences) => {
      setForm({ work: d.work, income: d.income, state: d.state, interests: d.interests, pausedUntil: d.pausedUntil && d.pausedUntil >= today() ? d.pausedUntil : null });
      setEditing(true);
    };
    if (id?.details) fill(id.details);
    if (!id?.token) {
      setLoading(false);
      return;
    }
    let live = true;
    api.details({ email: id.email, token: id.token }).then((res) => {
      if (!live) return;
      if (!res.ok) setLoadError("We could not load your saved details right now. You can enter them again below.");
      const d = res.ok ? res.data.details : null;
      if (d) {
        fill(d);
        updateIdentity({ hasDetails: true, details: d });
      }
      setLoading(false);
    });
    return () => {
      live = false;
    };
  }, []);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined })); // the red message clears as soon as the field is fixed
  };
  const toggleInterest = (i: Interest) => set("interests", form.interests.includes(i) ? form.interests.filter((x) => x !== i) : [...form.interests, i]);

  function focusFirstError(errs: Record<string, string | undefined>) {
    const order = ["email", "work", "income", "state", "interests"];
    const first = order.find((k) => errs[k]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setFormError("");
    const checked = validateDetails(form);
    const errs: DetailsErrors & { email?: string } = checked.ok ? {} : { ...checked.errors };
    const addr = (identity?.email ?? email).trim().toLowerCase();
    if (!identity) {
      if (!addr) errs.email = "Enter your email address.";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr)) errs.email = "Enter a valid email address, like name@email.com.";
    }
    setErrors(errs);
    if (!checked.ok || errs.email) {
      setFormError("Please fix the errors below.");
      focusFirstError(errs);
      return;
    }

    setBusy(true);
    if (identity?.token) {
      const res = await api.preferences({ email: identity.email, token: identity.token }, checked.value);
      setBusy(false);
      if (!res.ok) {
        if (res.data.fieldErrors) {
          setErrors(res.data.fieldErrors);
          focusFirstError(res.data.fieldErrors);
        }
        return setFormError(res.data.error ?? "We could not save your details. Please try again.");
      }
      updateIdentity({ hasDetails: true, details: checked.value });
      setEditing(true);
      toast({ title: "Details saved", description: checked.value.pausedUntil ? `Emails are marked as paused for ${PAUSE_DAYS / 7} weeks.` : "Your answers are saved." });
      navigate("/newsletters");
      return;
    }
    // No saved subscription in this browser: subscribe with these details.
    const res = await api.subscribe(addr, checked.value as Preferences);
    setBusy(false);
    if (!res.ok) {
      if (res.data.fieldErrors) {
        setErrors(res.data.fieldErrors);
        focusFirstError(res.data.fieldErrors);
      }
      return setFormError(res.data.error ?? "Something went wrong. Please try again.");
    }
    const id: Identity = { email: addr, token: res.data.token, confirmed: res.data.status === "confirmed", hasDetails: Boolean(res.data.detailsSaved), details: res.data.detailsSaved ? checked.value : undefined };
    saveIdentity(id);
    setIdentity(id);
    setEditing(true);
    toast({ title: "You are subscribed", description: id.confirmed ? "Your details are saved." : "Check your email to confirm. Your details are saved." });
    navigate("/newsletters");
  }

  const paused = form.pausedUntil !== null;

  return (
    <NlLayout sourcePage="/newsletters/preferences">
      <section className={WRAP}>
        <p className={EYEBROW}>Your details</p>
        <h1 className={`${H1} max-w-3xl`}>{editing ? "Edit your details" : "Add your details"}</h1>
        <p className="mb-10 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Every answer is required. We save ranges and categories, never exact figures, and we do not sell or share them.
        </p>

        {loading ? (
          <p className="text-muted-foreground" role="status">Loading your details...</p>
        ) : (
          <form ref={formRef} onSubmit={submit} noValidate className="max-w-3xl space-y-5">
            {loadError && <p role="alert" className="text-sm font-medium text-red-600" data-testid="load-error">{loadError}</p>}
            <div className={`${CARD} space-y-5`}>
              <h2 className="text-lg font-bold text-foreground">About you</h2>

              <fieldset aria-describedby={errors.work ? "err-work" : undefined}>
                <legend className={LABEL}>Work type</legend>
                <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Work type">
                  {WORKS.map((w, i) => (
                    <label key={w} className="relative cursor-pointer">
                      <input
                        type="radio" name="work" value={w} checked={form.work === w} onChange={() => set("work", w)}
                        data-field={i === 0 ? "work" : undefined} aria-invalid={Boolean(errors.work)}
                        className="peer absolute inset-0 opacity-0"
                      />
                      <span className={`flex flex-col rounded-2xl border-[1.5px] bg-white p-4 font-bold text-foreground transition-colors peer-checked:border-primary peer-checked:bg-[#e8f5f3] peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 ${errors.work ? "border-red-500" : "border-[#e0e8e5]"}`}>
                        {WORK_LABEL[w]}
                        <small className="mt-0.5 text-xs font-medium text-muted-foreground">{WORK_HINT[w]}</small>
                      </span>
                    </label>
                  ))}
                </div>
                {errors.work && <p id="err-work" role="alert" className={ERROR}>{errors.work}</p>}
              </fieldset>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL} htmlFor="selInc">Income range</label>
                  <select
                    id="selInc" data-field="income" className={`${INPUT} ${errors.income ? "!border-red-500" : ""}`} value={form.income}
                    onChange={(e) => set("income", e.target.value)} aria-invalid={Boolean(errors.income)} aria-describedby={errors.income ? "err-income" : undefined}
                  >
                    <option value="">Select income range</option>
                    {INCOMES.map((i) => <option key={i} value={i}>{INCOME_LABEL[i]}</option>)}
                  </select>
                  {errors.income && <p id="err-income" role="alert" className={ERROR}>{errors.income}</p>}
                </div>
                <div>
                  <label className={LABEL} htmlFor="selSt">State</label>
                  <select
                    id="selSt" data-field="state" className={`${INPUT} ${errors.state ? "!border-red-500" : ""}`} value={form.state}
                    onChange={(e) => set("state", e.target.value)} aria-invalid={Boolean(errors.state)} aria-describedby={errors.state ? "err-state" : undefined}
                  >
                    <option value="">Select state</option>
                    {US_STATES.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
                  </select>
                  {errors.state && <p id="err-state" role="alert" className={ERROR}>{errors.state}</p>}
                </div>
              </div>
            </div>

            <div className={`${CARD} space-y-4`}>
              <h2 className="text-lg font-bold text-foreground">What do you want more of?</h2>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Interests" aria-describedby={errors.interests ? "err-interests" : undefined}>
                {INTERESTS.map((i, n) => (
                  <button
                    key={i} type="button" aria-pressed={form.interests.includes(i)} onClick={() => toggleInterest(i)}
                    data-field={n === 0 ? "interests" : undefined}
                    className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${form.interests.includes(i) ? "border-primary bg-primary text-white" : errors.interests ? "border-red-500 bg-white text-foreground" : "border-[#e0e8e5] bg-white text-foreground hover:border-primary"}`}
                  >
                    {INTEREST_LABEL[i]}
                  </button>
                ))}
              </div>
              {errors.interests && <p id="err-interests" role="alert" className={ERROR}>{errors.interests}</p>}
            </div>

            <div className={`${CARD} space-y-4`}>
              <h2 className="text-lg font-bold text-foreground">Delivery</h2>
              <label className="flex cursor-pointer items-center justify-between gap-4">
                <span>
                  <b className="block text-foreground">Pause emails for {PAUSE_DAYS / 7} weeks</b>
                  <span className="text-sm text-muted-foreground">Optional. Saved on your subscriber record so emails can be held back.</span>
                </span>
                <input type="checkbox" checked={paused} onChange={(e) => set("pausedUntil", e.target.checked ? pauseDate() : null)} className="h-5 w-5 flex-none accent-[#034f46]" />
              </label>
            </div>

            {!identity && (
              <div className={`${CARD} space-y-3`}>
                <h2 className="text-lg font-bold text-foreground">Your email</h2>
                <p className="text-sm text-muted-foreground">We have no subscription saved in this browser. Add your email and we will subscribe you and save these details.</p>
                <div>
                  <input
                    type="email" data-field="email" aria-label="Email address" placeholder="you@email.com" autoComplete="email"
                    className={`${INPUT} ${errors.email ? "!border-red-500" : ""}`} value={email}
                    onChange={(e) => { setEmail(e.target.value); setErrors((x) => ({ ...x, email: undefined })); }}
                    aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "err-email" : undefined}
                  />
                  {errors.email && <p id="err-email" role="alert" className={ERROR}>{errors.email}</p>}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4">
              <button className={BTN} type="submit" disabled={busy} data-testid="button-save-preferences">
                {busy ? "Saving..." : editing ? "Save changes" : identity ? "Save details" : "Subscribe and save details"}
              </button>
            </div>
            <p role="alert" className={`min-h-5 text-sm font-medium ${formError ? "text-red-600" : ""}`} data-testid="form-error">{formError}</p>
          </form>
        )}
      </section>
    </NlLayout>
  );
}
