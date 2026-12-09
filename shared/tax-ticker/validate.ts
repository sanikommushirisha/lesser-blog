// Input rules for the Stock Tax Ticker forms: what a field may contain while the
// visitor types (sanitize), and what makes a finished form valid (validate*).
// Plain TypeScript, no browser imports: the page, the prerender and
// script/check-ticker-validate.ts all use it.
//
// Limits are generous (the largest real holdings fit) but finite, so a pasted
// "99999999999999999999" or a stray extra zero cannot produce an absurd tax figure.

import type { SaleInput } from "./tax";

export const LIMITS = {
  /** Shares in one sale. Fractional shares are real (brokers sell tenths). */
  shares: { max: 100_000_000, decimals: 4, intDigits: 9 },
  /** Price per share. Berkshire Class A trades near $750,000. */
  price: { max: 10_000_000, decimals: 4, intDigits: 8 },
  /** Net profit or loss for the year on a prediction market. */
  profit: { max: 1_000_000_000, decimals: 2, intDigits: 10 },
  /** Shares x price, so two valid fields cannot multiply into nonsense. */
  saleValueMax: 100_000_000_000,
  /** No stock page has data before this. */
  earliestDate: "1970-01-01",
} as const;

export type NumberRule = { decimals: number; intDigits: number; allowNegative?: boolean };

/**
 * Cleans what was typed or pasted into a number field: "$1,234.50" -> "1234.50",
 * "007" -> "7", "1.2.3" -> "1.23", "12.34567" -> "12.3456" (4 decimals), "-" kept
 * only first and only when negatives are allowed. Never throws, always returns
 * a string made of digits, at most one ".", and at most one leading "-".
 */
export function sanitizeNumber(raw: string, rule: NumberRule): string {
  const text = String(raw ?? "");
  const negative = Boolean(rule.allowNegative) && /^\s*[-−]/.test(text);
  let s = text.replace(/[^0-9.]/g, "");
  const dot = s.indexOf(".");
  if (dot !== -1) s = s.slice(0, dot + 1) + s.slice(dot + 1).replace(/\./g, "");
  let [int, frac] = s.split(".") as [string, string | undefined];
  int = int.replace(/^0+(?=\d)/, "").slice(0, rule.intDigits);
  const out = frac === undefined ? int : `${int === "" ? "0" : int}.${frac.slice(0, rule.decimals)}`;
  return negative ? `-${out}` : out;
}

/** The value of a sanitized string, or null when it is not a finished number ("", "-", ".", "-."). */
export function parseAmount(s: string): number | null {
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

const usdWhole = (n: number) => `$${n.toLocaleString("en-US")}`;
const countWhole = (n: number) => n.toLocaleString("en-US");

export function validateShares(s: string): string | null {
  if (s.trim() === "") return "Enter how many shares you are selling.";
  const n = parseAmount(s);
  if (n === null) return "Enter a number, like 100 or 12.5.";
  if (n <= 0) return "Shares must be more than 0.";
  if (n > LIMITS.shares.max) return `That is more than ${countWhole(LIMITS.shares.max)} shares. Check the number.`;
  return null;
}

/** `allowZero`: a cost basis can be $0 (gifted shares, founder stock). The price you sell at cannot. */
export function validatePrice(s: string, what: string, allowZero: boolean): string | null {
  if (s.trim() === "") return `Enter ${what}.`;
  const n = parseAmount(s);
  if (n === null) return "Enter an amount, like 150 or 150.25.";
  if (n < 0 || (n === 0 && !allowZero)) return allowZero ? "The price cannot be negative." : "The price must be more than $0.";
  if (n > LIMITS.price.max) return `That is more than ${usdWhole(LIMITS.price.max)} per share. Check the price.`;
  return null;
}

/** buyDate is optional: without it the page shows the whole range. When given it must be a real day, not in the future. */
export function validateDate(s: string, today: string): string | null {
  if (s === "") return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return "Enter a full date.";
  const [y, m, d] = s.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  if (t.getUTCFullYear() !== y || t.getUTCMonth() !== m - 1 || t.getUTCDate() !== d) return "That date does not exist.";
  if (s < LIMITS.earliestDate) return `Use a date after ${LIMITS.earliestDate.slice(0, 4)}.`;
  if (s > today) return "The date cannot be in the future.";
  return null;
}

export type SaleErrors = Partial<Record<keyof SaleInput, string>> & { form?: string };

/** Every problem in the sale form. Empty object means the form is valid and saleTax can run. */
export function validateSale(f: SaleInput, today: string): SaleErrors {
  const errors: SaleErrors = {};
  const shares = validateShares(f.shares);
  if (shares) errors.shares = shares;
  const buy = validatePrice(f.buyPrice, "the price you paid per share", true);
  if (buy) errors.buyPrice = buy;
  const price = validatePrice(f.price, "the price per share today", false);
  if (price) errors.price = price;
  const date = validateDate(f.buyDate, today);
  if (date) errors.buyDate = date;
  if (!errors.shares && !errors.price) {
    const value = Number(f.shares) * Number(f.price);
    if (value > LIMITS.saleValueMax) errors.form = `That sale is worth more than ${usdWhole(LIMITS.saleValueMax)}. Check the shares and the price.`;
  }
  return errors;
}

/** Net profit (negative for a loss) on a prediction market. */
export function validateProfit(s: string): string | null {
  if (s.trim() === "") return "Enter your net profit for the year. Use a minus sign for a loss.";
  const n = parseAmount(s);
  if (n === null) return "Enter an amount, like 2000 or -500.";
  if (Math.abs(n) > LIMITS.profit.max) return `That is more than ${usdWhole(LIMITS.profit.max)}. Check the amount.`;
  return null;
}

/** Values the app may read after sign-up: only fields that passed validation, as plain short strings. */
export function safeSaleInputs(f: SaleInput, today: string): Partial<SaleInput> {
  const e = validateSale(f, today);
  const out: Partial<SaleInput> = {};
  for (const k of ["shares", "buyPrice", "price", "buyDate"] as const) if (!e[k] && f[k] !== "") out[k] = f[k].slice(0, 24);
  return out;
}
