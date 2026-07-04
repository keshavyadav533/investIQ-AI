import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { UNIVERSE, pctChange, fmtPrice, fmtPct, fmtChg } from "@/lib/market";
import { useLiveQuotes, useWatchlist } from "@/lib/use-market";
import { Search, Plus, X, Trash2 } from "lucide-react";

export const Route = createFileRoute("/watchlist")({
  head: () => ({
    meta: [
      { title: "Watchlist — InvestIQ AI" },
      { name: "description", content: "Search, save, and monitor your tracked equities with live price updates." },
      { property: "og:title", content: "Watchlist — InvestIQ AI" },
      { property: "og:description", content: "Your personal tape, updated in real time." },
    ],
  }),
  component: WatchlistPage,
});

function WatchlistPage() {
  const { tickers, add, remove, has, clear } = useWatchlist();
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<"ticker" | "price" | "chg">("ticker");

  const quotes = useLiveQuotes();

  const searchResults = useMemo(() => {
    const q = query.trim().toUpperCase();
    if (!q) return [] as typeof UNIVERSE;
    return UNIVERSE.filter(
      (s) => s.ticker.includes(q) || s.name.toUpperCase().includes(q),
    ).slice(0, 8);
  }, [query]);

  const rows = useMemo(() => {
    const list = tickers.map((t) => quotes[t]).filter(Boolean);
    return [...list].sort((a, b) => {
      if (sortKey === "ticker") return a.ticker.localeCompare(b.ticker);
      if (sortKey === "price") return b.price - a.price;
      return pctChange(b.price, b.prev) - pctChange(a.price, a.prev);
    });
  }, [tickers, quotes, sortKey]);

  return (
    <AppShell>
      <div className="grid grid-cols-12 gap-6">
        {/* Header */}
        <div className="col-span-12 flex items-end justify-between">
          <div>
            <div className="eyebrow mb-2">§ Watchlist</div>
            <h1 className="font-serif text-4xl md:text-5xl leading-tight">
              Your tape, <span className="italic">as it prints.</span>
            </h1>
          </div>
          <div className="hidden md:flex flex-col items-end text-[11px] font-mono uppercase tracking-widest text-muted-foreground">
            <span>{tickers.length} symbols tracked</span>
            <span>Streaming · 1.5s tick</span>
          </div>
        </div>

        {/* Search */}
        <div className="col-span-12 lg:col-span-4">
          <div className="border-2 border-ink bg-card">
            <div className="border-b border-ink px-3 py-2 flex items-center gap-2 bg-paper-2/60">
              <Search className="w-4 h-4" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 14,208 equities…"
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              {query && (
                <button onClick={() => setQuery("")} className="text-muted-foreground hover:text-ink">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <ul className="min-h-[220px]">
              {query && searchResults.length === 0 && (
                <li className="px-4 py-6 text-sm italic text-muted-foreground font-serif">
                  No matches for “{query}”.
                </li>
              )}
              {!query && (
                <li className="px-4 py-4 text-xs font-mono uppercase tracking-widest text-muted-foreground">
                  Type a ticker or company name.
                </li>
              )}
              {searchResults.map((s) => {
                const saved = has(s.ticker);
                return (
                  <li
                    key={s.ticker}
                    className="flex items-center justify-between px-3 py-2.5 border-t border-rule hover:bg-paper-2/50"
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-sm font-semibold">{s.ticker}</div>
                      <div className="text-xs text-muted-foreground truncate">{s.name}</div>
                    </div>
                    <button
                      onClick={() => (saved ? remove(s.ticker) : add(s.ticker))}
                      className={`shrink-0 flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono uppercase tracking-widest border transition-colors ${
                        saved
                          ? "border-ink bg-ink text-paper"
                          : "border-ink hover:bg-ink hover:text-paper"
                      }`}
                    >
                      {saved ? <><X className="w-3 h-3" /> Remove</> : <><Plus className="w-3 h-3" /> Add</>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Sector allocation */}
          <div className="mt-6 border border-ink p-5 bg-paper-2/40">
            <div className="eyebrow mb-3">Sector Mix</div>
            {(() => {
              const counts: Record<string, number> = {};
              rows.forEach((r) => (counts[r.sector] = (counts[r.sector] || 0) + 1));
              const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
              const total = rows.length || 1;
              return (
                <ul className="space-y-2.5">
                  {entries.map(([sector, n]) => (
                    <li key={sector}>
                      <div className="flex justify-between text-xs">
                        <span>{sector}</span>
                        <span className="font-mono text-muted-foreground">{n}</span>
                      </div>
                      <div className="mt-1 h-1 bg-rule">
                        <div className="h-full bg-ink" style={{ width: `${(n / total) * 100}%` }} />
                      </div>
                    </li>
                  ))}
                  {entries.length === 0 && (
                    <li className="text-sm italic text-muted-foreground font-serif">
                      Add symbols to see sector allocation.
                    </li>
                  )}
                </ul>
              );
            })()}
          </div>
        </div>

        {/* Saved table */}
        <div className="col-span-12 lg:col-span-8">
          <div className="border-2 border-ink bg-card shadow-[6px_6px_0_0_var(--ink)]">
            <div className="flex items-center justify-between border-b border-ink px-4 py-2 bg-paper-2/60">
              <div className="flex gap-4 text-[11px] font-mono uppercase tracking-widest">
                {(["ticker", "price", "chg"] as const).map((k) => (
                  <button
                    key={k}
                    onClick={() => setSortKey(k)}
                    className={`pb-1 border-b-2 ${
                      sortKey === k ? "border-ink" : "border-transparent text-muted-foreground hover:text-ink"
                    }`}
                  >
                    Sort · {k === "chg" ? "%Chg" : k === "price" ? "Price" : "Ticker"}
                  </button>
                ))}
              </div>
              {tickers.length > 0 && (
                <button
                  onClick={() => confirm("Clear all saved symbols?") && clear()}
                  className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground hover:text-negative flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" /> Clear
                </button>
              )}
            </div>

            {rows.length === 0 ? (
              <div className="p-12 text-center">
                <p className="font-serif italic text-lg text-muted-foreground">
                  Your watchlist is empty.
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  Use the search on the left to add your first symbol.
                </p>
              </div>
            ) : (
              <table className="w-full font-mono text-[13px]">
                <thead>
                  <tr className="text-[10px] uppercase tracking-widest text-muted-foreground border-b border-rule">
                    <th className="text-left px-4 py-3">Symbol</th>
                    <th className="text-left px-2 py-3">Name</th>
                    <th className="text-right px-2 py-3">Last</th>
                    <th className="text-right px-2 py-3">Chg</th>
                    <th className="text-right px-2 py-3">%</th>
                    <th className="text-right px-2 py-3">Mkt Cap</th>
                    <th className="text-right px-4 py-3">P/E</th>
                    <th className="w-10"></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const chg = r.price - r.prev;
                    const pct = pctChange(r.price, r.prev);
                    const neg = pct < 0;
                    return (
                      <tr key={r.ticker} className="border-b border-rule/60 hover:bg-paper-2/50">
                        <td className="px-4 py-3 font-semibold">{r.ticker}</td>
                        <td className="px-2 py-3 font-sans text-muted-foreground truncate max-w-[180px]">{r.name}</td>
                        <td className="px-2 py-3 text-right tabular-nums">{fmtPrice(r.price)}</td>
                        <td className={`px-2 py-3 text-right tabular-nums ${neg ? "text-negative" : "text-positive"}`}>
                          {fmtChg(chg)}
                        </td>
                        <td className={`px-2 py-3 text-right tabular-nums ${neg ? "text-negative" : "text-positive"}`}>
                          {fmtPct(pct)}
                        </td>
                        <td className="px-2 py-3 text-right text-muted-foreground">{r.mcap}</td>
                        <td className="px-4 py-3 text-right text-muted-foreground">{r.pe.toFixed(1)}</td>
                        <td className="pr-3">
                          <button
                            onClick={() => remove(r.ticker)}
                            className="text-muted-foreground hover:text-negative"
                            aria-label={`Remove ${r.ticker}`}
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            <div className="border-t border-ink bg-ink text-paper px-4 py-2 flex items-center justify-between text-[11px] font-mono tracking-widest uppercase">
              <span>● Connected · streaming</span>
              <span>{rows.length} rows</span>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
