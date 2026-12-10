// The Stock Tax Ticker search box on the hub: a themed combobox (ARIA 1.2 pattern)
// instead of the browser's plain dropdown. Type a ticker or a company, pick with
// the mouse, touch or the arrow keys, Enter opens the page. What was typed is
// checked before it goes anywhere (shared/tax-ticker/search.ts): limited to 40
// characters, letters, digits, spaces and . - & ' / only.

import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { useLocation } from "wouter";
import { AlertCircle, ArrowRight, Search, X } from "lucide-react";
import { TK_FIELD, TK_FIELD_ERROR } from "@/components/tax-ticker/ticker-ui";
import { trackTool } from "@/lib/tool-analytics";
import { ANY_SYMBOL_SLUG, LISTED_ASSETS, TICKER_HUB, slugFor, type TickerAsset } from "@shared/tax-ticker/meta";
import { MAX_QUERY, normalizeQuery, resolveQuery, searchAssets, symbolOf, type SearchError } from "@shared/tax-ticker/search";

const MESSAGES: Record<SearchError, string> = {
  empty: "Type a US ticker, like TSLA, or a company name.",
  chars: "Use letters, numbers and dots only, like TSLA or BRK.B.",
  notfound: "We could not find that. Try its ticker symbol, like TSLA.",
};

/** Shown when the box is empty and focused: well-known names from each group. */
const SUGGESTED = ["nvda", "tsla", "aapl", "msft", "ant", "openai", "stripe", "kalshi"];

type Option = { slug: string; primary: string; secondary: string; tag: string; custom?: boolean };

function toOption(a: TickerAsset): Option {
  if (a.kind === "stock") return { slug: a.slug, primary: a.symbol, secondary: a.name ?? "", tag: a.sector ?? "Stock" };
  return { slug: a.slug, primary: a.name, secondary: "", tag: a.kind === "private" ? "Before IPO" : "Prediction market" };
}

/** The matching part of a label in bold teal. */
function Highlight({ text, q }: { text: string; q: string }): ReactNode {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i === -1) return text;
  return (
    <>
      {text.slice(0, i)}
      <span className="text-[#07695c]">{text.slice(i, i + q.length)}</span>
      {text.slice(i + q.length)}
    </>
  );
}

export default function TickerSearch() {
  const [, navigate] = useLocation();
  const uid = useId();
  const listId = `${uid}-list`;
  const optId = (i: number) => `${uid}-opt-${i}`;
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [error, setError] = useState<SearchError | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const query = normalizeQuery(q);
  const options = useMemo<Option[]>(() => {
    if (!query) return SUGGESTED.flatMap((s) => LISTED_ASSETS.filter((a) => a.slug === s).map(toOption));
    const found = searchAssets(query).map(toOption);
    // Any other US ticker has a page too: offer it when nothing listed matches it exactly.
    const slug = slugFor(query.toLowerCase());
    if (ANY_SYMBOL_SLUG.test(slug) && !found.some((o) => o.slug === slug)) {
      found.push({ slug, primary: query.toUpperCase(), secondary: "Look it up as a US ticker", tag: "Ticker", custom: true });
    }
    return found;
  }, [query]);

  // Close when the pointer goes down outside the box.
  useEffect(() => {
    const away = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, []);

  const go = (slug: string) => {
    setOpen(false);
    setError(null);
    trackTool("tool_started", { tool: "tax-ticker", search: slug });
    navigate(`${TICKER_HUB}/${slug}`);
  };

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (open && active >= 0 && options[active]) return go(options[active].slug);
    const r = resolveQuery(q);
    if ("error" in r) {
      setError(r.error);
      setOpen(false);
      input.current?.focus();
      return;
    }
    go(r.slug);
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) return setOpen(true);
      setActive((i) => (options.length ? (i + 1) % options.length : -1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return setOpen(true);
      setActive((i) => (options.length ? (i <= 0 ? options.length - 1 : i - 1) : -1));
    } else if (e.key === "Home" && open && active >= 0) {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End" && open && active >= 0) {
      e.preventDefault();
      setActive(options.length - 1);
    } else if (e.key === "Escape") {
      if (open) {
        e.preventDefault();
        setOpen(false);
        setActive(-1);
      }
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  const expanded = open && options.length > 0;
  const noMatch = open && query !== "" && options.length === 0;

  return (
    <form onSubmit={submit} role="search" noValidate className="max-w-xl" data-testid="ticker-search-form">
      <label htmlFor={`${uid}-input`} className="mb-2 block text-[14px] font-bold leading-6 text-[#1d2826]">
        Any US stock, company or market
      </label>
      <div className="flex gap-2">
        <div ref={box} className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 z-[1] h-4 w-4 -translate-y-1/2 text-[#6b7280]" aria-hidden="true" />
          <input
            ref={input}
            id={`${uid}-input`}
            role="combobox"
            aria-expanded={expanded}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={expanded && active >= 0 ? optId(active) : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${uid}-error` : undefined}
            type="text"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            maxLength={MAX_QUERY}
            value={q}
            placeholder="TSLA, Nvidia, Stripe, Kalshi"
            data-testid="input-ticker-search"
            onChange={(e) => {
              setQ(e.target.value.slice(0, MAX_QUERY));
              setError(null);
              setActive(-1);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKey}
            className={`${TK_FIELD} pl-[calc(40*var(--fx))] ${q ? "pr-[calc(44*var(--fx))]" : ""} ${error ? TK_FIELD_ERROR : ""}`}
          />
          {q && (
            <button
              type="button"
              aria-label="Clear search"
              data-testid="button-ticker-clear"
              onClick={() => {
                setQ("");
                setError(null);
                setActive(-1);
                setOpen(true);
                input.current?.focus();
              }}
              className="absolute right-3 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-[#6b7280] transition-colors hover:bg-[#f2f4f4] hover:text-[#1d2826]"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}

          {(expanded || noMatch) && (
            <div
              className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 overflow-hidden rounded-[calc(20*var(--fx))] border border-[#eee] bg-white shadow-[4px_8px_40px_rgba(0,0,0,0.14)]"
              data-testid="ticker-dropdown"
            >
              {expanded ? (
                <>
                  <p className="px-[calc(20*var(--fx))] pb-1 pt-3.5 text-[12px] font-extrabold uppercase leading-5 tracking-[0.04em] text-[#6b7280]">
                    {query ? "Matches" : "Popular"}
                  </p>
                  <ul id={listId} role="listbox" aria-label="Matching stocks, companies and markets" className="max-h-[calc(340*var(--fx))] overflow-y-auto px-2 pb-2">
                    {options.map((o, i) => (
                      <li
                        key={o.slug}
                        id={optId(i)}
                        role="option"
                        aria-selected={i === active}
                        data-testid={`option-${o.slug}`}
                        // mousedown would blur the input before the click lands.
                        onMouseDown={(e) => e.preventDefault()}
                        onMouseEnter={() => setActive(i)}
                        onClick={() => go(o.slug)}
                        className={`flex cursor-pointer items-center justify-between gap-3 rounded-[calc(14*var(--fx))] px-3 py-2.5 ${i === active ? "bg-[#ecfffc]" : ""}`}
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-[15px] font-extrabold leading-6 text-[#1d2826]">
                            <Highlight text={o.primary} q={query} />
                          </span>
                          {o.secondary && (
                            <span className="block truncate text-[13px] font-medium leading-5 text-[#6b7280]">
                              {o.custom ? o.secondary : <Highlight text={o.secondary} q={query} />}
                            </span>
                          )}
                        </span>
                        <span
                          className={`shrink-0 rounded-[calc(99*var(--fx))] border px-2.5 py-0.5 text-[11px] font-bold leading-5 ${
                            o.tag === "Before IPO" || o.tag === "Prediction market" || o.tag === "Ticker"
                              ? "border-[#07695c]/25 bg-[#dfffed] text-[#07695c]"
                              : "border-[#eee] bg-[#fafafa] text-[#6b7280]"
                          }`}
                        >
                          {o.tag}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="hidden border-t border-[#eee] bg-[#fafafa] px-[calc(20*var(--fx))] py-2 text-[12px] font-medium text-[#6b7280] sm:block">
                    <kbd className="font-sans font-bold">↑</kbd> <kbd className="font-sans font-bold">↓</kbd> to move, <kbd className="font-sans font-bold">Enter</kbd> to open,{" "}
                    <kbd className="font-sans font-bold">Esc</kbd> to close
                  </p>
                </>
              ) : (
                <p className="px-[calc(20*var(--fx))] py-4 text-[14px] font-medium leading-6 text-[#6b7280]" data-testid="ticker-no-match">
                  No stock, company or market matches that. Try a ticker symbol, like TSLA.
                </p>
              )}
            </div>
          )}
        </div>
        <button
          type="submit"
          data-testid="button-ticker-search"
          className="inline-flex h-[calc(52*var(--fx))] shrink-0 items-center gap-2 rounded-[calc(99*var(--fx))] bg-[#07695c] px-[calc(28*var(--fx))] text-[14px] font-extrabold leading-6 text-white transition-colors hover:bg-[#055247]"
        >
          See tax <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {error && (
        <p id={`${uid}-error`} role="alert" data-testid="ticker-search-error" className="mt-2 flex items-start gap-1.5 text-[14px] font-semibold leading-5 text-[#b42318]">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{MESSAGES[error]}</span>
        </p>
      )}
    </form>
  );
}
