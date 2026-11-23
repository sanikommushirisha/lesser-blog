// /newsletters: the Lesser Weekly publication page. Newsletter only. Every
// issue and number on it is read from Kit (through /api/newsletters/issues);
// where Kit has nothing yet, the page says so instead of showing sample content.

import { ArrowUpRight, Check } from "lucide-react";
import { NlLayout, WRAP, EYEBROW, H1, H2, CARD } from "@/components/newsletters/nl-layout";
import { SubscribeForm } from "@/components/newsletters/subscribe-form";
import { useIssues } from "@/lib/newsletter-client";
import { SUBSCRIBER_COUNT_FLOOR, type PublicIssue } from "@shared/newsletters";

function formatDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
}

function NoData({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${CARD} border-dashed text-center text-sm text-muted-foreground`} data-testid="newsletter-no-data">
      {children}
    </div>
  );
}

function IssueRow({ issue, first }: { issue: PublicIssue; first: boolean }) {
  return (
    <li className="border-b border-[#e0e8e5] last:border-b-0">
      <a
        href={issue.url}
        target="_blank"
        rel="noopener"
        className="group grid gap-1 py-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:grid-cols-[190px_1fr_auto] sm:gap-6"
        data-testid={`issue-${issue.id}`}
      >
        <span className="text-sm text-muted-foreground">
          {formatDate(issue.publishedAt)}
          {first && <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-white">Latest</span>}
        </span>
        <span>
          <span className="block text-lg font-bold leading-snug tracking-[-0.02em] text-foreground group-hover:text-primary">{issue.subject}</span>
          {issue.preview && <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{issue.preview}</span>}
        </span>
        <ArrowUpRight className="hidden h-5 w-5 text-muted-foreground transition-colors group-hover:text-primary sm:block" aria-hidden="true" />
      </a>
    </li>
  );
}

export default function NewslettersPage() {
  const state = useIssues();
  const count = state.status === "ready" ? state.data.subscriberCount : null;
  const showCount = count !== null && count >= SUBSCRIBER_COUNT_FLOOR;

  return (
    <NlLayout sourcePage="/newsletters">
      <section className={WRAP}>
        <div className="max-w-2xl">
          <p className={EYEBROW}>From Lesser Tax</p>
          <h1 className={H1}>Lesser Weekly</h1>
          <p className="mb-6 text-lg leading-relaxed text-muted-foreground">A weekly email from Lesser Tax.</p>
          <SubscribeForm id="hero" />
          <p className="mt-3 inline-flex items-center gap-2 text-sm text-muted-foreground" data-testid="newsletter-subscriber-count">
            <Check className="h-4 w-4 text-primary" aria-hidden="true" />
            {state.status === "loading"
              ? "Loading subscriber count..."
              : showCount
                ? `${count!.toLocaleString("en-US")} subscribers`
                : "Subscriber count: no data yet."}
          </p>
        </div>
      </section>

      <section className={`${WRAP} mt-16`} aria-labelledby="nl-editions">
        <h2 id="nl-editions" className={`${H2} mb-4`}>Editions</h2>
        {state.status === "loading" && <NoData>Loading editions...</NoData>}
        {state.status === "error" && <NoData>We could not load the editions right now. Please try again in a few minutes.</NoData>}
        {state.status === "ready" && state.data.issues.length === 0 && <NoData>No editions published yet. Subscribe above and the first one will reach your inbox.</NoData>}
        {state.status === "ready" && state.data.issues.length > 0 && (
          <ul className="rounded-[20px] border border-[#e0e8e5] bg-white px-6">
            {state.data.issues.map((i, n) => <IssueRow key={i.id} issue={i} first={n === 0} />)}
          </ul>
        )}
      </section>
    </NlLayout>
  );
}
