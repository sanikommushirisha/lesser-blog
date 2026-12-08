// Live prices for the Stock Tax Ticker from TradingView's free embed widgets
// (tradingview.com/widget-docs). The script is added in useEffect, so the
// server and the browser render the same markup and the widget only loads in
// the browser. TradingView's terms ask for the attribution link under it.

import { useEffect, useRef } from "react";

const EMBED = "https://s3.tradingview.com/external-embedding/embed-widget-";

function useWidget(kind: string, config: object) {
  const ref = useRef<HTMLDivElement>(null);
  const json = JSON.stringify(config);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = '<div class="tradingview-widget-container__widget" style="height:100%"></div>';
    const script = document.createElement("script");
    script.src = `${EMBED}${kind}.js`;
    script.async = true;
    script.type = "text/javascript";
    script.text = json;
    el.appendChild(script);
    return () => {
      el.innerHTML = "";
    };
  }, [kind, json]);
  return ref;
}

function Attribution() {
  return (
    <p className="mt-1 text-[11px] text-muted-foreground">
      Price data by{" "}
      <a href="https://www.tradingview.com/" rel="noopener nofollow" target="_blank" className="underline hover:text-primary">
        TradingView
      </a>
      , may be delayed.
    </p>
  );
}

/** Price, change and a one-year chart for one symbol. */
export function PriceChart({ symbol }: { symbol: string }) {
  const ref = useWidget("mini-symbol-overview", {
    symbol,
    width: "100%",
    height: "100%",
    locale: "en",
    dateRange: "12M",
    colorTheme: "light",
    isTransparent: true,
    autosize: true,
    largeChartUrl: "",
  });
  return (
    <div>
      <div ref={ref} className="tradingview-widget-container h-[220px] w-full" data-testid="price-chart" />
      <Attribution />
    </div>
  );
}

/** A scrolling strip of live prices. */
export function TickerTape({ symbols }: { symbols: string[] }) {
  const ref = useWidget("ticker-tape", {
    symbols: symbols.map((s) => ({ proName: s, title: s.split(":").pop() })),
    showSymbolLogo: true,
    isTransparent: true,
    displayMode: "adaptive",
    colorTheme: "light",
    locale: "en",
  });
  return (
    <div>
      <div ref={ref} className="tradingview-widget-container min-h-[46px] w-full" data-testid="ticker-tape" />
      <Attribution />
    </div>
  );
}
