// Stock Tax Ticker building blocks in the Figma "Lesser Tax Website" style
// (DES-13): white sections, ink #1d2826, teal #07695c, Parafina titles, 20px
// cards with a #eee border, pill buttons. Built from home-ui.tsx; follows the
// lesser-site-style skill. The other free tools (/tools/*) still use
// components/tools/*, which has the older look.
//
// Sizes: the ticker titles are long search phrases ("Tesla (TSLA) Stock Tax:
// What You Owe If You Sell Today"), so TK_H1 and TK_H2 are smaller than the
// home page's H1 and H2 (100px and 80px).

import type { ReactNode } from "react";
import { AlertCircle, ExternalLink, Info } from "lucide-react";
import SharedNavbar from "@/components/shared-navbar";
import { SiteFooter } from "@/components/site-footer";
import { FaqSection } from "@/components/home/faq-section";
import { COLUMN, DISPLAY, GUTTER, TalkToExpertButton } from "@/components/home/home-ui";
import type { Guide } from "@/components/related-guides";
import type { QuickFact, Source } from "@/components/quick-answer";
import { trackTool } from "@/lib/tool-analytics";
import { TAX_YEAR, TOOLS_FIGURES_CHECKED } from "@shared/tools/federal";
import { sanitizeNumber, type NumberRule } from "@shared/tax-ticker/validate";

export const TOOLS_HUB = "/tools";

export function signUpUrl(toolId: string) {
  return `https://lesser.tax/app/auth/sign-up?utm_source=tools&utm_medium=${toolId}&utm_campaign=growth-tools`;
}

/* ------------------------------------------------------------------ tokens */

/** Page title: 38px on phones up to 68px. */
export const TK_H1 = `${DISPLAY} text-[clamp(38px,calc(26px_+_2.6vw),68px)] lg:text-[length:max(41px,calc(68*var(--fx)))] leading-[1.18] text-[#1d2826] [text-wrap:balance]`;
/** Section title: 30px on phones up to 48px. */
export const TK_H2 = `${DISPLAY} text-[clamp(30px,calc(22px_+_1.7vw),48px)] lg:text-[length:max(29px,calc(48*var(--fx)))] leading-[1.25] text-[#1d2826] [text-wrap:balance]`;
/** Card title: 24px up to 30px. */
export const TK_CARD_TITLE = `${DISPLAY} text-[clamp(24px,2vw,30px)] lg:text-[length:max(20px,calc(30*var(--fx)))] leading-[1.3] text-[#1d2826]`;
/** Big number in the result card. */
export const TK_AMOUNT = `${DISPLAY} text-[clamp(30px,calc(20px_+_1.2vw),40px)] lg:text-[length:max(24px,calc(40*var(--fx)))] leading-[1.25]`;
export const TK_LEAD = "text-[16px] font-medium leading-[max(20px,calc(30*var(--fx)))] text-[#1d2826] sm:text-[length:max(16px,calc(18*var(--fx)))] sm:leading-[max(22px,calc(34*var(--fx)))]";
export const TK_TEXT = "text-[16px] font-medium leading-7 text-[#1d2826]";
export const TK_MUTED = "text-[#6b7280]";
/** White card: 20px radius, #eee border, soft offset shadow. */
export const TK_CARD = "rounded-[calc(20*var(--fx))] border border-[#eee] bg-white p-[calc(24*var(--fx))] shadow-[4px_4px_30px_rgba(0,0,0,0.05)] sm:p-[calc(32*var(--fx))]";
export const TK_FIELD =
  "h-[calc(52*var(--fx))] w-full rounded-xl border border-[#d9dedd] bg-white px-4 text-[16px] font-semibold leading-6 text-[#1d2826] transition-[border-color,box-shadow] placeholder:font-medium placeholder:text-[#9aa5a3] hover:border-[#b9c4c1] focus:border-[#07695c] focus:outline-none focus:ring-[3px] focus:ring-[#07695c]/15";
/** A field with a problem: red border and ring. */
export const TK_FIELD_ERROR = "!border-[#d92d20] hover:!border-[#d92d20] focus:!border-[#d92d20] focus:!ring-[#d92d20]/15";
/** Stock and company links: a pill. */
export const TK_CHIP =
  "inline-block rounded-[calc(99*var(--fx))] border border-[#e6e6e6] bg-white px-4 py-2 text-[14px] font-bold leading-[max(14px,calc(22*var(--fx)))] text-[#1d2826] transition-colors hover:border-[#07695c] hover:bg-[#ecfffc] hover:text-[#07695c]";
export const TK_LINK = "font-bold text-[#07695c] underline-offset-4 decoration-[#28a291] hover:underline";

/* ------------------------------------------------------------------ fields */

/** Small pill next to a field label, for example how old a live price is. */
export function Badge({ children }: { children: ReactNode }) {
  return (
    <span
      data-testid="price-badge"
      className="inline-flex items-center gap-1.5 rounded-[calc(99*var(--fx))] border border-[#dfffed] bg-[#ecfffc] px-2.5 py-px text-[12px] font-extrabold leading-5 text-[#07695c]"
    >
      <span className="size-1.5 rounded-full bg-[#28a291]" aria-hidden="true" />
      {children}
    </span>
  );
}

/** The problem with a field, under it. Announced to screen readers when it appears. */
export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" data-testid={id} className="mt-1.5 flex items-start gap-1.5 text-[13px] font-semibold leading-5 text-[#b42318]">
      <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

export function Field({
  id, label, hint, badge, error, children,
}: { id: string; label: string; hint?: string; badge?: string; error?: string | null; children: ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <label htmlFor={id} className="block text-[14px] font-bold leading-6 text-[#1d2826]">
          {label}
        </label>
        {badge && <Badge>{badge}</Badge>}
      </div>
      {children}
      {error ? (
        <FieldError id={`${id}-error`}>{error}</FieldError>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1.5 text-[13px] font-medium leading-5 text-[#6b7280]">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export function NumberField({
  id, label, value, onChange, onBlur, prefix, suffix, hint, badge, error, rule, placeholder = "0", testId,
}: {
  id: string; label: string; value: string; onChange: (v: string) => void; onBlur?: () => void;
  prefix?: string; suffix?: string; hint?: string; badge?: string; error?: string | null;
  /** What may be typed: decimals, integer digits, and whether a minus sign is allowed. */
  rule: NumberRule; placeholder?: string; testId?: string;
}) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <Field id={id} label={label} hint={hint} badge={badge} error={error}>
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[16px] font-semibold text-[#6b7280]" aria-hidden="true">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="text"
          inputMode={rule.allowNegative ? "text" : "decimal"}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={24}
          value={value}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          data-testid={testId ?? `input-${id}`}
          // Whatever is typed or pasted is cleaned to digits, one dot, and (if allowed) a leading minus.
          onChange={(e) => onChange(sanitizeNumber(e.target.value, rule))}
          onBlur={onBlur}
          className={`${TK_FIELD} ${error ? TK_FIELD_ERROR : ""} ${prefix ? "pl-[calc(32*var(--fx))]" : ""} ${suffix ? "pr-[calc(40*var(--fx))]" : ""}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[16px] font-semibold text-[#6b7280]" aria-hidden="true">
            {suffix}
          </span>
        )}
      </div>
    </Field>
  );
}

export const MoneyField = (p: Omit<Parameters<typeof NumberField>[0], "prefix">) => <NumberField {...p} prefix="$" />;

/* ------------------------------------------------------------------ cards */

export function Panel({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`${TK_CARD} ${className}`}>
      {title && <h2 className={`${TK_CARD_TITLE} mb-[calc(18*var(--fx))]`}>{title}</h2>}
      {children}
    </section>
  );
}

/** The featured card: solid teal with white text, like the middle plan on the home page. */
export function ResultCard({ eyebrow, amount, note, children, footnote }: { eyebrow: string; amount: ReactNode; note?: ReactNode; children?: ReactNode; footnote?: ReactNode }) {
  return (
    <section className="rounded-[calc(20*var(--fx))] bg-[#07695c] p-[calc(24*var(--fx))] text-white shadow-[4px_4px_30px_rgba(0,0,0,0.2)] sm:p-[calc(32*var(--fx))]">
      <p className="text-[13px] font-extrabold uppercase leading-5 tracking-[0.04em] text-white/80">{eyebrow}</p>
      <p className={`${TK_AMOUNT} mt-1.5`} data-testid="tax-now">
        {amount}
      </p>
      {note && <p className="mt-1 text-[15px] font-medium leading-6 text-white">{note}</p>}
      {children}
      {footnote}
    </section>
  );
}

export function ResultRow({ label, value, strong, tone }: { label: string; value: ReactNode; strong?: boolean; tone?: "good" }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 py-2.5 ${strong ? "" : "border-t border-white/20 first:border-t-0"}`}>
      <dt className={`text-[14px] leading-6 ${strong ? "font-extrabold text-white" : "font-medium text-white/90"}`}>{label}</dt>
      <dd className={`text-right tabular-nums ${strong ? "text-[length:max(16px,calc(20*var(--fx)))] font-extrabold" : "text-[14px] font-bold"} ${tone === "good" ? "text-[#86ffbf]" : "text-white"}`}>{value}</dd>
    </div>
  );
}

/**
 * A note the visitor must read. "sample" (default): strong mint card with a teal border and an icon,
 * above the result card. "warn": the same shape in red, for a problem such as an unknown symbol.
 */
export function Notice({ title, tone = "sample", children }: { title?: string; tone?: "sample" | "warn"; children: ReactNode }) {
  const warn = tone === "warn";
  return (
    <div
      role="note"
      data-testid={warn ? "notice-warn" : "notice-sample"}
      className={`flex items-start gap-3 rounded-[calc(20*var(--fx))] border-2 p-4 ${
        warn
          ? "border-[#ff3838] bg-[#fff1f0] shadow-[4px_4px_30px_rgba(255,56,56,0.12)]"
          : "border-[#07695c] bg-[#dfffed] shadow-[4px_4px_30px_rgba(7,105,92,0.18)]"
      }`}
    >
      <span className={`mt-0.5 flex size-[calc(32*var(--fx))] shrink-0 items-center justify-center rounded-full text-white ${warn ? "bg-[#d92d20]" : "bg-[#07695c]"}`}>
        {warn ? <AlertCircle className="size-[calc(18*var(--fx))]" aria-hidden="true" /> : <Info className="size-[calc(18*var(--fx))]" aria-hidden="true" />}
      </span>
      <div>
        {title && <p className="font-display text-[length:max(16px,calc(19*var(--fx)))] leading-[1.3] text-[#1d2826]">{title}</p>}
        <p className={`${title ? "mt-0.5" : ""} text-[14px] font-semibold leading-[max(14px,calc(22*var(--fx)))] text-[#1d2826]`}>{children}</p>
      </div>
    </div>
  );
}

export function ToolDisclaimer() {
  return (
    <p className="rounded-2xl border border-[#eee] bg-[#fafafa] px-4 py-3 text-[13px] font-medium leading-[max(14px,calc(22*var(--fx)))] text-[#6b7280]" data-testid="tool-disclaimer">
      <strong className="font-extrabold text-[#1d2826]">Estimates only, not tax advice.</strong> This tool gives general
      information for planning. It is not a tax return, and it uses {TAX_YEAR} federal figures that the IRS and states can
      change. Your result depends on what you enter and on details this tool leaves out. Talk to a CPA before you act on it.
      The numbers you enter stay in your browser.
    </p>
  );
}

/** Mint card under the result: the free account unlocks the exact tax. */
export function MintCard({ children }: { children: ReactNode }) {
  return <section className="rounded-[calc(20*var(--fx))] bg-[#dfffed] p-[calc(24*var(--fx))] text-[#1d2826] sm:p-[calc(32*var(--fx))]">{children}</section>;
}

/** Dark green card: talk to a CPA. */
export function BookCallCta({ toolId, heading, body }: { toolId: string; heading: string; body: string }) {
  return (
    <section className="rounded-[calc(32*var(--fx))] bg-[#1a342f] px-[calc(24*var(--fx))] py-[calc(32*var(--fx))] text-white sm:px-[calc(56*var(--fx))] sm:py-[calc(48*var(--fx))]" aria-labelledby={`cta-${toolId}`}>
      <h2 id={`cta-${toolId}`} className={`${DISPLAY} text-[clamp(28px,calc(20px_+_1.5vw),44px)] lg:text-[length:max(26px,calc(44*var(--fx)))] leading-[1.25] text-white [text-wrap:balance]`}>
        {heading}
      </h2>
      <p className="mt-3 max-w-2xl text-[16px] font-medium leading-7 text-white/85">{body}</p>
      <TalkToExpertButton
        light
        label="Talk to a CPA"
        href={signUpUrl(toolId)}
        testId={`cta-book-${toolId}`}
        onClick={() => trackTool("cta_clicked", { tool: toolId, cta: "book_a_call" })}
        className="mt-[calc(24*var(--fx))]"
      />
    </section>
  );
}

/* ------------------------------------------------------------------ sections */

/** The "answer first" panel: the question as an h2, a short answer, the 2026 facts as a table, official sources. */
export function AboutPanel({
  id, question, answer, facts, factsCaption, sources, updated = TOOLS_FIGURES_CHECKED,
}: {
  id: string; question: string; answer: ReactNode; facts?: QuickFact[]; factsCaption?: string; sources?: Source[]; updated?: string;
}) {
  const headingId = `${id}-heading`;
  return (
    <section className={`bg-white py-[calc(60*var(--fx))] ${GUTTER}`} aria-labelledby={headingId} data-testid={`section-${id}`}>
      <div className={COLUMN}>
        <div className="rounded-[calc(24*var(--fx))] border border-[#eee] bg-white p-[calc(24*var(--fx))] shadow-[4px_4px_30px_rgba(0,0,0,0.045)] sm:p-[calc(40*var(--fx))]">
          <h2 id={headingId} className={`${TK_H2} mb-4`}>
            {question}
          </h2>
          <p className={`${TK_LEAD} max-w-4xl`}>{answer}</p>
          {facts && facts.length > 0 && (
            <div className="mt-[calc(32*var(--fx))] overflow-x-auto">
              <table className="w-full border-collapse text-left text-[15px] sm:text-[16px]">
                {factsCaption && (
                  <caption className="mb-3 text-left text-[13px] font-extrabold uppercase leading-5 tracking-[0.04em] text-[#07695c]">{factsCaption}</caption>
                )}
                <tbody>
                  {facts.map((f) => (
                    <tr key={f.label} className="border-t border-[#eee] align-top">
                      <th scope="row" className="py-3 pr-[calc(24*var(--fx))] font-extrabold text-[#07695c] sm:whitespace-nowrap">
                        {f.label}
                      </th>
                      <td className="py-3 font-medium text-[#1d2826]">{f.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="mt-[calc(32*var(--fx))] flex flex-col gap-3 text-[14px] font-medium text-[#6b7280] sm:flex-row sm:items-start sm:justify-between">
            {sources && sources.length > 0 && (
              <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="font-extrabold text-[#1d2826]">Official sources:</span>
                {sources.map((s) => (
                  <a key={s.href} href={s.href} target="_blank" rel="noopener" className={`inline-flex items-center gap-1 ${TK_LINK}`}>
                    {s.label}
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                ))}
              </p>
            )}
            <p className="shrink-0">Updated {updated}. General information, not advice for your situation.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Links to blog guides: real anchors in the prerendered HTML. */
export function TickerGuides({ heading, guides }: { heading: string; guides: Guide[] }) {
  return (
    <section className={`bg-white py-[calc(60*var(--fx))] ${GUTTER}`} aria-labelledby="related-guides-heading" data-testid="section-related-guides">
      <div className={COLUMN}>
        <div className="mb-[calc(32*var(--fx))] flex flex-wrap items-end justify-between gap-4">
          <h2 id="related-guides-heading" className={TK_H2}>
            {heading}
          </h2>
          <a href="/blog" className={`text-[14px] ${TK_LINK}`}>
            All tax guides
          </a>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map((g) => (
            <li key={g.slug}>
              <a
                href={`/blog/${g.slug}`}
                className="group flex h-full items-start justify-between gap-3 rounded-[calc(20*var(--fx))] border border-[#eee] bg-white p-[calc(24*var(--fx))] shadow-[4px_4px_30px_rgba(0,0,0,0.04)] transition-all hover:-translate-y-0.5 hover:border-[#07695c]/50"
              >
                <span className="text-[16px] font-bold leading-[1.45] text-[#1d2826]">{g.title}</span>
                <span aria-hidden="true" className="text-[#07695c] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ page frame */

export function Crumbs({ trail, current }: { trail: { name: string; href: string }[]; current: string }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-[calc(20*var(--fx))] text-[14px] font-semibold leading-6 text-[#6b7280]">
      {trail.map((t) => (
        <span key={t.href}>
          <a href={t.href} className="hover:text-[#07695c]">
            {t.name}
          </a>
          <span className="mx-2" aria-hidden="true">
            /
          </span>
        </span>
      ))}
      <span aria-current="page" className="text-[#1d2826]">
        {current}
      </span>
    </nav>
  );
}

/** The h1, with the part after the first colon in the accent green. */
export function TickerTitle({ children }: { children: string }) {
  const i = children.indexOf(": ");
  return (
    <h1 className={`hero-fade-up ${TK_H1} mb-[calc(20*var(--fx))] max-w-[calc(1100*var(--fx))]`}>
      {i === -1 ? (
        children
      ) : (
        <>
          {children.slice(0, i + 2)}
          <span className="text-[#28a291]">{children.slice(i + 2)}</span>
        </>
      )}
    </h1>
  );
}

/** Page shell for the ticker pages: navbar, hero, children, footer. */
export function TickerShell({ path, children }: { path: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-white">
      <SharedNavbar variant="individual" sourcePage={path} />
      {children}
      <SiteFooter />
    </div>
  );
}

export type TickerFrameProps = {
  path: string;
  toolId: string;
  name: string;
  trail?: { name: string; href: string }[];
  h1: string;
  answer: ReactNode;
  children: ReactNode;
  about: { question: string; answer: ReactNode; facts: QuickFact[]; factsCaption: string; sources: Source[] };
  faq: [string, string][];
  guides: { heading: string; items: Guide[] };
};

/** Same inputs as the older ToolFrame, so each page passes its own copy and calculator. */
export default function TickerFrame(p: TickerFrameProps) {
  return (
    <TickerShell path={p.path}>
      <main className="pt-[calc(84px+24px)] lg:pt-[calc(max(64px,calc(100*var(--fx)))+calc(36*var(--fx)))]">
        <section className={`pb-[clamp(40px,4vw,60px)] ${GUTTER}`}>
          <div className={COLUMN}>
            <Crumbs trail={[{ name: "Free tax tools", href: TOOLS_HUB }, ...(p.trail ?? [])]} current={p.name} />
            <TickerTitle>{p.h1}</TickerTitle>
            <p className={`${TK_LEAD} mb-2 max-w-[calc(880*var(--fx))]`}>{p.answer}</p>
            <p className="mb-[calc(32*var(--fx))] text-[14px] font-semibold leading-6 text-[#6b7280]">
              Free, no sign-up. {TAX_YEAR} figures, checked {TOOLS_FIGURES_CHECKED}.
            </p>
            {p.children}
            <div className="mt-[calc(24*var(--fx))]">
              <ToolDisclaimer />
            </div>
          </div>
        </section>

        <AboutPanel
          id={`about-${p.toolId}`}
          question={p.about.question}
          answer={p.about.answer}
          facts={p.about.facts}
          factsCaption={p.about.factsCaption}
          sources={p.about.sources}
        />

        <FaqSection items={p.faq.map(([question, answer]) => ({ question, answer }))} testId="section-faq" />

        <section className={`pb-[calc(24*var(--fx))] ${GUTTER}`}>
          <div className={COLUMN}>
            <BookCallCta
              toolId={p.toolId}
              heading="Want a CPA to check your numbers?"
              body="A Big Four-trained CPA at Lesser Tax can review your real situation, find what this estimate leaves out and file your return for a flat fee."
            />
          </div>
        </section>
      </main>
      <TickerGuides heading={p.guides.heading} guides={p.guides.items} />
    </TickerShell>
  );
}
