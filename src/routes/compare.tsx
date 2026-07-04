import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { AppShell } from "@/components/app-shell";
import { UNIVERSE, findSymbol, pctChange, fmtPrice, fmtPct, getFinancialStatements } from "@/lib/market";
import { useLiveQuotes } from "@/lib/use-market";
import { Search, X, BarChart3, ArrowRightLeft, TrendingUp, DollarSign } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Company Comparison — InvestIQ AI" },
      { name: "description", content: "Compare side-by-side financial metrics, technical ratios, and growth rates for up to 5 tickers." },
    ],
  }),
  component: ComparePage,
});

function ComparePage() {
  const [selectedTickers, setSelectedTickers] = useState<string[]>(["AAPL", "MSFT", "NVDA"]);
  const [query, setQuery] = useState("");
  const quotes = useLiveQuotes();

  // Search filter
  const searchResults = useMemo(() => {
    const q = query.trim().toUpperCase();
    if (!q) return [];
    return UNIVERSE.filter(
      (s) => (s.ticker.includes(q) || s.name.toUpperCase().includes(q)) && !selectedTickers.includes(s.ticker)
    ).slice(0, 5);
  }, [query, selectedTickers]);

  const addTicker = (ticker: string) => {
    if (selectedTickers.length >= 5) {
      alert("You can compare a maximum of 5 symbols at once.");
      return;
    }
    setSelectedTickers((prev) => [...prev, ticker]);
    setQuery("");
  };

  const removeTicker = (ticker: string) => {
    setSelectedTickers((prev) => prev.filter((t) => t !== ticker));
  };

  // Compile comparison data
  const compareData = useMemo(() => {
    return selectedTickers.map((t) => {
      const base = findSymbol(t);
      const quote = quotes[t] || base;
      const statements = getFinancialStatements(t);
      const latestStmt = statements[0] || {
        revenue: 0,
        grossProfit: 0,
        netIncome: 0,
        freeCashFlow: 0,
        assets: 1,
        liabilities: 0,
        debt: 0,
        equity: 1,
      };

      const grossMargin = latestStmt.revenue ? (latestStmt.grossProfit / latestStmt.revenue) * 100 : 0;
      const netMargin = latestStmt.revenue ? (latestStmt.netIncome / latestStmt.revenue) * 100 : 0;
      const debtToEquity = latestStmt.equity ? latestStmt.debt / latestStmt.equity : 0;

      return {
        ticker: t,
        name: base?.name || "Unknown",
        sector: base?.sector || "N/A",
        price: quote?.price || 0,
        prev: quote?.prev || 0,
        mcap: base?.mcap || "N/A",
        pe: base?.pe || 0,
        revenue: latestStmt.revenue,
        grossProfit: latestStmt.grossProfit,
        netIncome: latestStmt.netIncome,
        freeCashFlow: latestStmt.freeCashFlow,
        grossMargin,
        netMargin,
        debtToEquity,
      };
    });
  }, [selectedTickers, quotes]);

  const metrics = [
    { label: "Sector", key: "sector", format: (v: any) => v },
    { label: "Share Price", key: "price", format: (v: any, row: any) => `$${fmtPrice(v)}` },
    {
      label: "Daily Change",
      key: "price",
      format: (v: any, row: any) => {
        const chg = pctChange(row.price, row.prev);
        const isUp = chg >= 0;
        return (
          <span className={isUp ? "text-positive" : "text-negative"}>
            {fmtPct(chg)}
          </span>
        );
      },
    },
    { label: "Market Cap", key: "mcap", format: (v: any) => v },
    { label: "P/E Ratio", key: "pe", format: (v: any) => v ? v.toFixed(1) : "N/A" },
    { label: "Revenue (Latest Yr)", key: "revenue", format: (v: any) => `$${(v).toFixed(1)}B` },
    { label: "Gross Profit", key: "grossProfit", format: (v: any) => `$${(v).toFixed(1)}B` },
    { label: "Net Income", key: "netIncome", format: (v: any) => `$${(v).toFixed(1)}B` },
    { label: "Free Cash Flow", key: "freeCashFlow", format: (v: any) => `$${(v).toFixed(1)}B` },
    { label: "Gross Margin", key: "grossMargin", format: (v: any) => `${v.toFixed(1)}%` },
    { label: "Net Profit Margin", key: "netMargin", format: (v: any) => `${v.toFixed(1)}%` },
    { label: "Debt/Equity Ratio", key: "debtToEquity", format: (v: any) => v.toFixed(2) },
  ];

  return (
    <AppShell>
      <div className="grid grid-cols-12 gap-6">
        {/* Header */}
        <div className="col-span-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="eyebrow mb-2">§ Equity Intelligence</div>
            <h1 className="font-serif text-4xl md:text-5xl leading-tight">
              Company <span className="italic">Comparables.</span>
            </h1>
          </div>
          <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
            Compare side-by-side fundamentals
          </div>
        </div>

        {/* Ticker Search and Selector */}
        <div className="col-span-12">
          <div className="border-2 border-ink p-4 bg-paper flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="w-full md:w-80 relative">
              <div className="flex border border-ink bg-paper px-3 py-2 items-center gap-2">
                <Search className="w-4 h-4 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Add ticker to comparison (e.g. AMZN)..."
                  className="bg-transparent text-xs outline-none placeholder:text-muted-foreground w-full font-mono"
                />
                {query && (
                  <button onClick={() => setQuery("")}>
                    <X className="w-3.5 h-3.5 text-muted-foreground hover:text-ink" />
                  </button>
                )}
              </div>
              
              {searchResults.length > 0 && (
                <ul className="absolute top-full left-0 right-0 mt-1 border-2 border-ink bg-paper shadow-[4px_4px_0_0_var(--ink)] z-50 divide-y divide-rule text-xs font-mono">
                  {searchResults.map((s) => (
                    <li key={s.ticker}>
                      <button
                        onClick={() => addTicker(s.ticker)}
                        className="w-full text-left p-2.5 hover:bg-paper-2/50 flex justify-between items-center"
                      >
                        <div>
                          <span className="font-bold">{s.ticker}</span> - {s.name}
                        </div>
                        <span className="text-[10px] text-muted-foreground uppercase">{s.sector}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-wrap gap-2 w-full md:w-auto">
              <span className="text-[10px] font-mono uppercase text-muted-foreground flex items-center mr-2">
                COMPARING ({selectedTickers.length}/5):
              </span>
              {selectedTickers.map((t) => (
                <div key={t} className="flex items-center gap-1.5 border border-ink bg-paper-2/40 px-2.5 py-1 text-xs font-mono font-bold">
                  {t}
                  <button onClick={() => removeTicker(t)} className="text-muted-foreground hover:text-negative">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {selectedTickers.length === 0 && (
                <div className="text-xs italic font-serif text-muted-foreground">Select equities above to compare.</div>
              )}
            </div>
          </div>
        </div>

        {selectedTickers.length > 0 ? (
          <>
            {/* Side-by-side Table */}
            <div className="col-span-12 overflow-x-auto border-2 border-ink bg-card">
              <table className="w-full text-left font-mono text-xs border-collapse">
                <thead>
                  <tr className="bg-paper-2/60 border-b border-ink">
                    <th className="p-4 font-serif text-sm font-bold border-r border-rule w-48">Comparables Workspace</th>
                    {compareData.map((d) => (
                      <th key={d.ticker} className="p-4 text-center border-r border-rule last:border-r-0">
                        <div className="text-sm font-bold">{d.ticker}</div>
                        <div className="text-[10px] text-muted-foreground font-sans truncate max-w-[150px] mx-auto mt-0.5">{d.name}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {metrics.map((m) => (
                    <tr key={m.label} className="hover:bg-paper-2/20">
                      <td className="p-3 font-semibold border-r border-rule bg-paper-2/10">{m.label}</td>
                      {compareData.map((d) => (
                        <td key={d.ticker} className="p-3 text-center border-r border-rule last:border-r-0">
                          {m.format((d as any)[m.key], d)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Comparison Charts */}
            <div className="col-span-12 lg:col-span-6 border-2 border-ink bg-paper p-4">
              <h3 className="font-serif text-lg mb-4 flex items-center gap-2 border-b border-rule pb-2">
                <BarChart3 className="w-4 h-4" /> PE Multiples & Free Cash Flow
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={compareData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="ticker" stroke="var(--ink)" fontSize={11} fontClassName="font-mono" />
                    <YAxis stroke="var(--ink)" fontSize={11} fontClassName="font-mono" />
                    <Tooltip
                      contentStyle={{ background: "var(--paper)", border: "1px solid var(--ink)", fontFamily: "monospace", fontSize: 11 }}
                    />
                    <Bar dataKey="pe" name="P/E Ratio" fill="var(--ink)" fillOpacity={0.7} stroke="var(--ink)" strokeWidth={1} />
                    <Bar dataKey="freeCashFlow" name="FCF ($B)" fill="var(--ink)" stroke="var(--ink)" strokeWidth={1} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="col-span-12 lg:col-span-6 border-2 border-ink bg-paper p-4">
              <h3 className="font-serif text-lg mb-4 flex items-center gap-2 border-b border-rule pb-2">
                <TrendingUp className="w-4 h-4" /> Gross Profit Margin comparison
              </h3>
              <div className="h-64 font-mono text-xs">
                <div className="space-y-4 mt-4">
                  {compareData.map((d) => (
                    <div key={d.ticker} className="space-y-1">
                      <div className="flex justify-between font-bold">
                        <span>{d.ticker} ({d.sector})</span>
                        <span>{d.grossMargin.toFixed(1)}%</span>
                      </div>
                      <div className="h-4 border border-ink bg-paper-2/30 relative">
                        <div
                          className="h-full bg-ink transition-all duration-500"
                          style={{ width: `${d.grossMargin}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="col-span-12 border-2 border-dashed border-ink/40 p-12 text-center bg-card">
            <ArrowRightLeft className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-serif text-xl">No Equities Selected</h3>
            <p className="text-xs text-muted-foreground mt-2 max-w-sm mx-auto font-mono">
              Use the search bar above to select stocks from the universe and run side-by-side comparables.
            </p>
          </div>
        )}
      </div>
    </AppShell>
  );
}
export default ComparePage;
