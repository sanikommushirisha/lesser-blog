// Stock Tax Ticker: the federal tax range on a sale, before sign-up. A range,
// not a number, because the rate depends on the seller's income and filing
// status, which the free page does not ask for. The exact figure is worked out
// in the app after a free sign-up (see saveForSignUp in the page).
//
// Rules (IRS Topic 409, Pub. 550; rates from Rev. Proc. 2025-32):
// - Held one year or less: short-term, taxed like wages, 10% to 37%.
// - Held more than one year (sold after the anniversary of the buy date):
//   long-term, 0%, 15% or 20%.
// - A loss pays no tax: it offsets gains, then up to $3,000 of other income a
//   year, and the rest carries forward.
// - Not included: the 3.8% net investment income tax and state tax (the page
//   says so).

import { CAPITAL_LOSS_LIMIT, num } from "../tools/federal";

export const SHORT_TERM_RATES = { min: 0.1, max: 0.37 } as const;
export const LONG_TERM_RATES = { min: 0, max: 0.2 } as const;
export { CAPITAL_LOSS_LIMIT };

export type SaleInput = { shares: string; buyPrice: string; buyDate: string; price: string };
export type Range = { min: number; max: number };
export type SaleResult = {
  valid: boolean;
  gain: number;
  proceeds: number;
  /** null when no buy date was entered. */
  longTerm: boolean | null;
  now: Range;
  /** First day a sale is long-term, as YYYY-MM-DD (null if already long-term or no date). */
  longTermFrom: string | null;
  later: Range | null;
};

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** The first sale date that counts as long-term: buy date + 1 year + 1 day. */
export function longTermFrom(buyDate: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(buyDate)) return null;
  const [y, m, d] = buyDate.split("-").map(Number);
  const anniversary = new Date(Date.UTC(y + 1, m - 1, d));
  // Feb 29 has no anniversary in the next year: Date.UTC rolls it to Mar 1,
  // which is already the day after Feb 28, so no extra day is added.
  const rolled = anniversary.getUTCDate() !== d;
  return iso(new Date(anniversary.getTime() + (rolled ? 0 : 86_400_000)));
}

const range = (base: number, r: Range): Range => ({ min: base * r.min, max: base * r.max });

/** Federal tax range on selling `shares` today. `today` is YYYY-MM-DD. */
export function saleTax(f: SaleInput, today: string): SaleResult {
  const shares = num(f.shares);
  const proceeds = shares * num(f.price);
  const gain = proceeds - shares * num(f.buyPrice);
  const valid = shares > 0 && num(f.price) > 0 && f.buyPrice.trim() !== "";
  const from = longTermFrom(f.buyDate);
  const longTerm = from ? today >= from : null;
  const taxable = Math.max(0, gain);
  // Without a date, the range spans both cases: 0% (long-term) to 37% (short-term).
  const now =
    longTerm === null
      ? range(taxable, { min: LONG_TERM_RATES.min, max: SHORT_TERM_RATES.max })
      : range(taxable, longTerm ? LONG_TERM_RATES : SHORT_TERM_RATES);
  const waiting = longTerm === false && taxable > 0;
  return {
    valid,
    gain,
    proceeds,
    longTerm,
    now,
    longTermFrom: waiting ? from : null,
    later: waiting ? range(taxable, LONG_TERM_RATES) : null,
  };
}

/** Prediction market profit: taxed at ordinary rates in the cautious case. */
export function winningsTax(profit: string): Range {
  return range(Math.max(0, num(profit)), SHORT_TERM_RATES);
}
