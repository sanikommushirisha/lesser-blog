// The most viewed Stock Tax Ticker pages, from real traffic (server/ticker-popular.ts).
// Null when there is no answer (no PostHog key yet, too little traffic, an outage):
// the hub then keeps its hand-picked list.

export async function fetchPopularSlugs(): Promise<string[] | null> {
  try {
    const res = await fetch("/api/ticker/popular", { headers: { accept: "application/json" } });
    if (!res.ok) return null;
    const body = (await res.json().catch(() => null)) as { slugs?: unknown } | null;
    if (!body || !Array.isArray(body.slugs)) return null;
    const slugs = body.slugs.filter((s): s is string => typeof s === "string");
    return slugs.length ? slugs : null;
  } catch {
    return null;
  }
}
