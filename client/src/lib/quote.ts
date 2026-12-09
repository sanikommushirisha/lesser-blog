// Live share price for the Stock Tax Ticker's "Price per share today" field.
// Served by the website's own server (server/ticker-quote.ts), which asks a
// price vendor and caches the answer for 5 minutes. Anything but a clean answer
// returns "none", and the page falls back to the visitor typing the price off
// the TradingView chart, so a missing vendor key or an outage breaks nothing.

export const QUOTE_API = "/api/ticker/quote";

export type QuoteResult =
  | { status: "live"; price: number; asOf: string; ageMinutes: number }
  /** The vendor has no stock with this symbol. */
  | { status: "unknown" }
  /** No answer: no vendor key yet, a vendor outage, or this address is not served by the website server. */
  | { status: "none" };

/** Quotes older than this are shown as "last price" (market shut, weekend) instead of "delayed". */
export const DELAYED_MAX_MINUTES = 90;

/** The badge text for a price: how old it is, in minutes, from the vendor's own timestamp. */
export function priceBadge(q: { asOf: string; ageMinutes: number }): string {
  if (q.ageMinutes < 1) return "Live price";
  if (q.ageMinutes <= DELAYED_MAX_MINUTES) return `Delayed ${q.ageMinutes} min`;
  // US market time, so the wording is the same wherever the visitor is.
  const when = new Date(q.asOf).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/New_York" });
  return `Last price, ${when} ET (market closed)`;
}

export async function fetchQuote(symbol: string): Promise<QuoteResult> {
  try {
    const res = await fetch(`${QUOTE_API}?symbol=${encodeURIComponent(symbol)}`, { headers: { accept: "application/json" } });
    const body = (await res.json().catch(() => null)) as { price?: unknown; asOf?: unknown; error?: unknown } | null;
    if (res.ok && body && typeof body.price === "number" && body.price > 0) {
      const asOf = typeof body.asOf === "string" ? body.asOf : "";
      const age = (body as { ageMinutes?: unknown }).ageMinutes;
      // Without the vendor's timestamp the age is unknown, so show no price rather than a price with a wrong badge.
      if (!asOf || typeof age !== "number") return { status: "none" };
      return { status: "live", price: body.price, asOf, ageMinutes: age };
    }
    // Only our own server's answer counts: a 404 page from anywhere else is not "unknown stock".
    if (res.status === 404 && body?.error === "unknown_symbol") return { status: "unknown" };
  } catch {
    // Offline or blocked.
  }
  return { status: "none" };
}
