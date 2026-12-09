// Search for the Stock Tax Ticker hub: ranks the listed stocks, private companies
// and prediction markets for what the visitor typed, and decides where a finished
// search goes. Plain TypeScript, used by the dropdown, the form and
// script/check-ticker-validate.ts.

import { ANY_SYMBOL_SLUG, LISTED_ASSETS, slugFor, type TickerAsset } from "./meta";

export const MAX_QUERY = 40;

/** What was typed, made safe to compare: no control characters, single spaces, at most MAX_QUERY long. */
export function normalizeQuery(raw: string): string {
  return String(raw ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_QUERY);
}

/** Letters, digits, spaces and . - & ' / are enough for every ticker and company name here. */
const ALLOWED = /^[A-Za-z0-9 .\-&'\/]+$/;

const nameOf = (a: TickerAsset) => (a.kind === "stock" ? a.name ?? "" : a.name);
export const symbolOf = (a: TickerAsset) => (a.kind === "stock" ? a.symbol : "");

/** "brk b" and "brk.b" are both BRK.B, whose page slug is brk-b. */
function slugOfQuery(lower: string): string {
  const cls = /^([a-z]{1,5})[ .\-]([a-z])$/.exec(lower);
  return cls ? `${cls[1]}-${cls[2]}` : slugFor(lower);
}

function score(a: TickerAsset, q: string): number {
  const sym = symbolOf(a).toLowerCase();
  const name = nameOf(a).toLowerCase();
  if (sym && sym === q) return 100;
  if (a.slug === slugOfQuery(q)) return 100;
  if (name === q) return 95;
  if (sym && sym.startsWith(q)) return 85;
  if (name.startsWith(q)) return 80;
  if (name.split(/[\s\-.&]+/).some((w) => w.length > 0 && w.startsWith(q))) return 65;
  if (q.length >= 3 && name.includes(q)) return 45;
  return 0;
}

/** The best matches for a query, best first. Empty query, no matches: an empty list. */
export function searchAssets(raw: string, limit = 8): TickerAsset[] {
  const q = normalizeQuery(raw).toLowerCase();
  if (!q || !ALLOWED.test(q)) return [];
  return LISTED_ASSETS.map((a, i) => ({ a, i, s: score(a, q) }))
    .filter((x) => x.s > 0)
    .sort((x, y) => y.s - x.s || symbolOf(x.a).length - symbolOf(y.a).length || x.i - y.i)
    .slice(0, limit)
    .map((x) => x.a);
}

export type SearchError = "empty" | "chars" | "notfound";

/** Where a finished search goes: a page slug, or why it cannot go anywhere. */
export function resolveQuery(raw: string): { slug: string } | { error: SearchError } {
  const v = normalizeQuery(raw);
  if (!v) return { error: "empty" };
  if (!ALLOWED.test(v)) return { error: "chars" };
  const q = v.toLowerCase();
  const [best] = searchAssets(v, 1);
  // A real match: an exact symbol or name, or a name that starts with what was typed.
  if (best && score(best, q) >= 80) return { slug: best.slug };
  // Any other US ticker still has a page (shared/tax-ticker/meta.ts).
  const slug = slugOfQuery(q);
  if (ANY_SYMBOL_SLUG.test(slug)) return { slug };
  // A word inside a company name ("motors" for General Motors) when it is the only sensible reading.
  if (best && q.length >= 3) return { slug: best.slug };
  return { error: "notfound" };
}
