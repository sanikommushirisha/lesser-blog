// Checks the Stock Tax Ticker input rules (shared/tax-ticker/validate.ts) and the
// search ranking. Run: npx tsx script/check-ticker-validate.ts
import { LIMITS, parseAmount, safeSaleInputs, sanitizeNumber, validateDate, validatePrice, validateProfit, validateSale, validateShares } from "../shared/tax-ticker/validate";
import { saleTax, winningsTax } from "../shared/tax-ticker/tax";
import { normalizeQuery, resolveQuery, searchAssets } from "../shared/tax-ticker/search";

let fails = 0;
let n = 0;
function eq(name: string, got: unknown, want: unknown) {
  n++;
  if (JSON.stringify(got) !== JSON.stringify(want)) {
    fails++;
    console.log(`FAIL ${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
  }
}
const S = { decimals: 4, intDigits: 9 };
const P = { decimals: 2, intDigits: 10, allowNegative: true };

// sanitize: what typing and pasting can leave in a field
eq("plain", sanitizeNumber("100", S), "100");
eq("dollar and commas", sanitizeNumber("$1,234.50", S), "1234.50");
eq("leading zeros", sanitizeNumber("007", S), "7");
eq("zero", sanitizeNumber("0", S), "0");
eq("0.5", sanitizeNumber("00.5", S), "0.5");
eq("dot first", sanitizeNumber(".5", S), "0.5");
eq("trailing dot kept while typing", sanitizeNumber("12.", S), "12.");
eq("two dots", sanitizeNumber("1.2.3", S), "1.23");
eq("too many decimals", sanitizeNumber("12.345678", S), "12.3456");
eq("too many digits", sanitizeNumber("99999999999999999999", S), "999999999");
eq("letters", sanitizeNumber("abc", S), "");
eq("script", sanitizeNumber("<script>alert(1)</script>", S), "1");
eq("exponent is not a number", sanitizeNumber("1e5", S), "15");
eq("negative not allowed", sanitizeNumber("-5", S), "5");
eq("negative allowed", sanitizeNumber("-500", P), "-500");
eq("unicode minus", sanitizeNumber("−500", P), "-500");
eq("minus only", sanitizeNumber("-", P), "-");
eq("minus in the middle", sanitizeNumber("5-5", P), "55");
eq("profit decimals", sanitizeNumber("1.239", P), "1.23");
eq("null-ish", sanitizeNumber(undefined as unknown as string, S), "");
eq("emoji and spaces", sanitizeNumber(" 1 2 \u{1F600}3 ", S), "123");

// parse
eq("parse 12", parseAmount("12"), 12);
eq("parse 12.", parseAmount("12."), 12);
eq("parse -", parseAmount("-"), null);
eq("parse .", parseAmount("."), null);
eq("parse empty", parseAmount(""), null);
eq("parse -0.5", parseAmount("-0.5"), -0.5);

// shares
eq("shares ok", validateShares("100"), null);
eq("shares fraction", validateShares("0.5"), null);
eq("shares empty", typeof validateShares(""), "string");
eq("shares zero", typeof validateShares("0"), "string");
eq("shares dot", typeof validateShares("."), "string");
eq("shares max", validateShares(String(LIMITS.shares.max)), null);
eq("shares over max", typeof validateShares(String(LIMITS.shares.max + 1)), "string");

// prices
eq("buy price zero allowed", validatePrice("0", "x", true), null);
eq("price today zero rejected", typeof validatePrice("0", "x", false), "string");
eq("price empty", typeof validatePrice("", "x", false), "string");
eq("price over max", typeof validatePrice("10000001", "x", false), "string");
eq("price max", validatePrice("10000000", "x", false), null);

// dates
const TODAY = "2026-12-09";
eq("date empty is fine", validateDate("", TODAY), null);
eq("date ok", validateDate("2026-06-01", TODAY), null);
eq("date today", validateDate(TODAY, TODAY), null);
eq("date future", typeof validateDate("2026-12-10", TODAY), "string");
eq("date feb 30", typeof validateDate("2026-02-30", TODAY), "string");
eq("date leap day ok", validateDate("2024-02-29", TODAY), null);
eq("date non-leap feb 29", typeof validateDate("2025-02-29", TODAY), "string");
eq("date year 0001", typeof validateDate("0001-01-01", TODAY), "string");
eq("date year 275760", typeof validateDate("275760-01-01", TODAY), "string");
eq("date partial", typeof validateDate("2026-1", TODAY), "string");
eq("date before 1970", typeof validateDate("1969-12-31", TODAY), "string");

// the whole sale form
const OK = { shares: "100", buyPrice: "100", buyDate: "2026-06-01", price: "150" };
eq("sample is valid", validateSale(OK, TODAY), {});
eq("two valid fields too big together", typeof validateSale({ ...OK, shares: "100000000", price: "10000000" }, TODAY).form, "string");
eq("all empty", Object.keys(validateSale({ shares: "", buyPrice: "", buyDate: "", price: "" }, TODAY)).sort(), ["buyPrice", "price", "shares"]);
eq("safe inputs drop invalid fields", safeSaleInputs({ ...OK, shares: "0", buyDate: "2099-01-01" }, TODAY), { buyPrice: "100", price: "150" });
eq("safe inputs on a good form", Object.entries(safeSaleInputs(OK, TODAY)).sort(), Object.entries(OK).sort());

// profit
eq("profit ok", validateProfit("2000"), null);
eq("profit loss", validateProfit("-500"), null);
eq("profit empty", typeof validateProfit(""), "string");
eq("profit minus only", typeof validateProfit("-"), "string");
eq("profit over", typeof validateProfit("1000000001"), "string");
eq("profit at limit", validateProfit("1000000000"), null);

// the maths still behaves at the limits
const big = saleTax({ shares: "100000000", buyPrice: "0", buyDate: "2020-01-01", price: "1000" }, TODAY);
eq("big sale is finite", Number.isFinite(big.now.max) && big.now.max > 0, true);
eq("loss profit pays no tax", winningsTax("-500"), { min: 0, max: 0 });
eq("zero basis is all gain", saleTax({ shares: "10", buyPrice: "0", buyDate: "", price: "10" }, TODAY).gain, 100);

// search
const top = (q: string) => searchAssets(q)[0]?.slug;
eq("search symbol", top("tsla"), "tsla");
eq("search symbol upper", top("TSLA"), "tsla");
eq("search name", top("tesla"), "tsla");
eq("search partial name", top("nvid"), "nvda");
eq("search private", top("stripe"), "stripe");
eq("search market", top("kal"), "kalshi");
eq("search class share", top("brk.b"), "brk-b");
eq("search class share with space", top("brk b"), "brk-b");
eq("search is capped", searchAssets("a").length <= 8, true);
eq("search nonsense", searchAssets("qqqqqqqq"), []);
eq("search script", searchAssets("<script>"), []);
eq("search empty", searchAssets("   "), []);
eq("normalize collapses spaces", normalizeQuery("  tesla   motors "), "tesla motors");
eq("normalize strips control chars", normalizeQuery("ts\u0000l\na"), "tsla");
eq("normalize caps length", normalizeQuery("x".repeat(500)).length, 40);
eq("resolve symbol", resolveQuery("tsla"), { slug: "tsla" });
eq("resolve name", resolveQuery("Tesla"), { slug: "tsla" });
eq("resolve pre-IPO", resolveQuery("OpenAI"), { slug: "openai" });
eq("resolve unlisted ticker", resolveQuery("xyz"), { slug: "xyz" });
eq("resolve class share", resolveQuery("BRK.B"), { slug: "brk-b" });
eq("resolve empty", resolveQuery(""), { error: "empty" });
eq("resolve blank", resolveQuery("   "), { error: "empty" });
eq("resolve html", resolveQuery("<img src=x>"), { error: "chars" });
eq("resolve emoji", resolveQuery("tsla \u{1F680}"), { error: "chars" });
eq("resolve sql-ish is rejected for its characters", resolveQuery("a'; drop table--"), { error: "chars" });
eq("resolve long nonsense", resolveQuery("qwertyuiop asdfghjkl"), { error: "notfound" });
eq("resolve digits", resolveQuery("12345"), { error: "notfound" });
eq("resolve very long", "error" in resolveQuery("a".repeat(5000)) || "slug" in resolveQuery("a".repeat(5000)), true);

console.log(fails ? `${fails} of ${n} FAILED` : `all ${n} ticker validation checks passed`);
process.exit(fails ? 1 : 0);
