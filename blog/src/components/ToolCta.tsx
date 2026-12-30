// A link to the matching free tool, placed inside the article (after its second
// section) instead of only at the end. Picked from the slug and category, like
// ServiceCta, so new posts get it without editors doing anything. Posts with no
// fitting tool (business filings, Indian returns) get nothing.
//
// Clicks go to PostHog as tool_link_clicked with { tool, slug }, so sign-ups
// from blog readers who used a tool can be compared with those who did not.

import type { Tool } from '../lib/free-tools'

function capture(event: string, props: Record<string, unknown>) {
  try {
    window.posthog?.capture(event, props)
  } catch {
    // Analytics never gets in the reader's way.
  }
}

export function ToolCta({ tool, slug }: { tool: Tool; slug: string }) {
  return (
    <aside
      aria-label={tool.name}
      className="my-8 flex flex-col gap-3 rounded-2xl border border-primary/15 bg-primary/5 p-5 font-sans sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">{tool.name}</p>
        <p className="mt-1.5 text-[15px] leading-relaxed text-foreground">{tool.pitch}</p>
      </div>
      <a
        href={tool.href}
        onClick={() => capture('tool_link_clicked', { tool: tool.id, slug, placement: 'mid_article' })}
        className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark sm:self-center"
      >
        {tool.cta}
        <span aria-hidden="true">→</span>
      </a>
    </aside>
  )
}
