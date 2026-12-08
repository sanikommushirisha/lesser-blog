// Live share price for the Stock Tax Ticker's "Price per share today" field.
// Until QUOTE_API is set the visitor reads the price off the TradingView chart
// and types it. Backend (Hashsham): an endpoint on lesser.tax that answers
// GET `${QUOTE_API}?symbol=TSLA` with { "price": 351.2 }, cached a few minutes.

export const QUOTE_API = "";

export async function fetchQuote(symbol: string): Promise<number | null> {
  if (!QUOTE_API) return null;
  try {
    const res = await fetch(`${QUOTE_API}?symbol=${encodeURIComponent(symbol)}`);
    if (!res.ok) return null;
    const { price } = (await res.json()) as { price?: unknown };
    return typeof price === "number" && price > 0 ? price : null;
  } catch {
    return null;
  }
}
