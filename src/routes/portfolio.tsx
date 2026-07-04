import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import { AppShell } from "@/components/app-shell";
import { UNIVERSE, fmtPrice, fmtPct, fmtChg, pctChange, findSymbol } from "@/lib/market";
import { useLiveQuotes, usePortfolio } from "@/lib/use-market";
import { DollarSign, Briefcase, Plus, Minus, Check, ArrowUpRight, TrendingUp, TrendingDown, Trash2 } from "lucide-react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";

export const Route = createFileRoute("/portfolio")({
  head: () => ({
    meta: [
      { title: "Portfolio Desk — InvestIQ AI" },
      { name: "description", content: "Institutional portfolio manager tracking holdings, execution logs, and asset allocations." },
    ],
  }),
  component: PortfolioPage,
});

type SearchParams = {
  action?: "buy" | "sell";
  ticker?: string;
};

const COLORS = ["#0d0d0d", "#2d2d2d", "#4d4d4d", "#6d6d6d", "#8d8d8d", "#adadad"];

function PortfolioPage() {
  // Read search parameters if redirected from company profile or cmd search
  const search = useSearch({ from: "/portfolio" }) as SearchParams;
  const quotes = useLiveQuotes();
  const { portfolio, executeTrade, clearPortfolio } = usePortfolio();

  // Order form state
  const [ticker, setTicker] = useState(search.ticker || "AAPL");
  const [shares, setShares] = useState(10);
  const [type, setType] = useState<"Buy" | "Sell">(search.action === "sell" ? "Sell" : "Buy");
  const [orderSuccess, setOrderSuccess] = useState(false);

  // Sync state if search params change
  useEffect(() => {
    if (search.ticker) setTicker(search.ticker);
    if (search.action) setType(search.action === "sell" ? "Sell" : "Buy");
  }, [search.ticker, search.action]);

  const selectedSymbol = findSymbol(ticker);
  const currentPrice = selectedSymbol ? (quotes[ticker]?.price || selectedSymbol.price) : 0;

  // Compute live portfolio holdings value
  const holdingsSummary = useMemo(() => {
    let totalHoldingsVal = 0;
    let totalCostVal = 0;
    let todayPrevVal = 0;

    const items = portfolio.holdings.map((h) => {
      const q = quotes[h.ticker];
      const livePrice = q ? q.price : h.costBasis;
      const prevPrice = q ? q.prev : h.costBasis;

      const mktVal = h.shares * livePrice;
      const costVal = h.shares * h.costBasis;
      const prevMktVal = h.shares * prevPrice;

      totalHoldingsVal += mktVal;
      totalCostVal += costVal;
      todayPrevVal += prevMktVal;

      const gainLossAbs = mktVal - costVal;
      const gainLossPct = costVal > 0 ? (gainLossAbs / costVal) * 100 : 0;

      return {
        ...h,
        livePrice,
        mktVal,
        costVal,
        gainLossAbs,
        gainLossPct,
      };
    });

    const netAssetVal = totalHoldingsVal + portfolio.cash;
    const totalGainAbs = netAssetVal - 100000; // Assuming initial capital $100k
    const totalGainPct = (totalGainAbs / 100000) * 100;

    // Today's PnL
    const todayPnLAbs = totalHoldingsVal - todayPrevVal;
    const todayPnLPct = todayPrevVal > 0 ? (todayPnLAbs / (todayPrevVal + portfolio.cash)) * 100 : 0;

    return {
      items,
      totalHoldingsVal,
      netAssetVal,
      todayPnLAbs,
      todayPnLPct,
      totalGainAbs,
      totalGainPct,
    };
  }, [portfolio, quotes]);

  // Pie chart asset allocation
  const allocationData = useMemo(() => {
    const data = holdingsSummary.items.map((it) => ({
      name: it.ticker,
      value: it.mktVal,
    }));
    
    // Add cash as a slice
    if (portfolio.cash > 0) {
      data.push({
        name: "Cash Balance",
        value: portfolio.cash,
      });
    }

    return data;
  }, [holdingsSummary, portfolio.cash]);

  const handleTradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSymbol) return;

    executeTrade(ticker, type, shares, currentPrice);
    setOrderSuccess(true);
    setTimeout(() => setOrderSuccess(false), 3000);
  };

  return (
    <AppShell>
      {/* Header */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <div className="eyebrow mb-2">§ Portfolio Desk</div>
          <h1 className="font-serif text-4xl md:text-5xl leading-tight">
            Asset ledger, <span className="italic">positions, and margins.</span>
          </h1>
        </div>
        <button 
          onClick={() => confirm("Reset portfolio to default setup?") && clearPortfolio()}
          className="text-xs font-mono uppercase tracking-widest text-muted-foreground hover:text-negative flex items-center gap-1.5 border border-rule hover:border-negative px-3 py-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" /> Reset Desk
        </button>
      </div>

      {/* Stat Strip */}
      <div className="border-y border-ink grid grid-cols-2 md:grid-cols-4">
        <SummaryCell k="Net Asset Value" v={`$${fmtPrice(holdingsSummary.netAssetVal)}`} sub="Cash + Holdings" />
        <SummaryCell 
          k="Today's Return" 
          v={fmtChg(holdingsSummary.todayPnLAbs)} 
          tone={holdingsSummary.todayPnLAbs >= 0 ? "pos" : "neg"} 
          sub={fmtPct(holdingsSummary.todayPnLPct)} 
        />
        <SummaryCell k="Cash Reserves" v={`$${fmtPrice(portfolio.cash)}`} sub="Capital resources" />
        <SummaryCell 
          k="All-Time Return" 
          v={fmtPct(holdingsSummary.totalGainPct)} 
          tone={holdingsSummary.totalGainPct >= 0 ? "pos" : "neg"} 
          sub="Vs. $100k starting base" 
        />
      </div>

      <div className="grid grid-cols-12 gap-6 mt-8">
        {/* Left pane: Holdings table + allocations */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          {/* Allocation visual block */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 border border-ink p-5 bg-paper">
            <div className="md:col-span-4 flex flex-col justify-between">
              <div>
                <div className="eyebrow mb-1">Asset Allocation</div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Real-time diversification. Cash reserves protect liquidity, while tech and semiconductors carry sector weights.
                </p>
              </div>
              <ul className="space-y-1 font-mono text-[10px] uppercase text-muted-foreground mt-4">
                {allocationData.map((d, i) => (
                  <li key={d.name} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 inline-block" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span>{d.name}: {((d.value / holdingsSummary.netAssetVal) * 100).toFixed(0)}%</span>
                  </li>
                ))}
              </ul>
            </div>
            
            {/* Pie representation */}
            <div className="md:col-span-8 h-48 w-full flex items-center justify-center font-mono text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip 
                    contentStyle={{ backgroundColor: "var(--color-paper)", border: "1px solid var(--color-ink)", fontFamily: "var(--font-mono)", fontSize: "11px" }}
                    formatter={(value: any) => [`$${fmtPrice(value)}`, "VAL"]}
                  />
                  <Pie
                    data={allocationData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {allocationData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Holdings table */}
          <div>
            <div className="eyebrow mb-3">Tracked Assets & Holdings</div>
            <div className="border-2 border-ink bg-card shadow-[6px_6px_0_0_var(--ink)]">
              <table className="w-full font-mono text-[13px]">
                <thead>
                  <tr className="text-[10px] uppercase tracking-widest text-muted-foreground border-b border-rule bg-paper-2/45">
                    <th className="text-left px-4 py-3">Ticker</th>
                    <th className="text-right px-2 py-3">Shares</th>
                    <th className="text-right px-2 py-3">Avg Cost</th>
                    <th className="text-right px-2 py-3">Last Price</th>
                    <th className="text-right px-2 py-3">Market Value</th>
                    <th className="text-right px-4 py-3">Gain/Loss</th>
                  </tr>
                </thead>
                <tbody>
                  {holdingsSummary.items.map((it) => {
                    const neg = it.gainLossAbs < 0;
                    return (
                      <tr key={it.ticker} className="border-b border-rule/60 last:border-b-0 hover:bg-paper-2/50 transition-colors">
                        <td className="px-4 py-3.5 font-bold">
                          <Link to={`/company/${it.ticker}`} className="hover:underline hover:italic">
                            {it.ticker}
                          </Link>
                        </td>
                        <td className="px-2 py-3.5 text-right font-sans">{it.shares}</td>
                        <td className="px-2 py-3.5 text-right">${fmtPrice(it.costBasis)}</td>
                        <td className="px-2 py-3.5 text-right font-semibold">${fmtPrice(it.livePrice)}</td>
                        <td className="px-2 py-3.5 text-right font-semibold">${fmtPrice(it.mktVal)}</td>
                        <td className={`px-4 py-3.5 text-right font-bold flex items-center justify-end gap-1.5 ${neg ? "text-negative" : "text-positive"}`}>
                          {neg ? <TrendingDown className="w-3.5 h-3.5" /> : <TrendingUp className="w-3.5 h-3.5" />}
                          <span>{fmtPct(it.gainLossPct)}</span>
                        </td>
                      </tr>
                    );
                  })}
                  {holdingsSummary.items.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-12 font-serif italic text-muted-foreground">
                        No active holdings in current portfolio. Use the order pad to purchase shares.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right pane: Quick trade pad + logs */}
        <aside className="col-span-12 lg:col-span-4 space-y-6">
          {/* Order Pad */}
          <div className="border-2 border-ink p-5 bg-paper shadow-[5px_5px_0_0_var(--ink)]">
            <div className="eyebrow border-b border-rule pb-2 mb-4">Execute Order Terminal</div>
            
            <form onSubmit={handleTradeSubmit} className="space-y-4 font-mono text-xs">
              <div className="flex border border-rule p-0.5">
                <button
                  type="button"
                  onClick={() => setType("Buy")}
                  className={`w-full py-2 uppercase tracking-widest ${type === "Buy" ? "bg-positive text-paper font-bold" : "text-muted-foreground"}`}
                >
                  Buy
                </button>
                <button
                  type="button"
                  onClick={() => setType("Sell")}
                  className={`w-full py-2 uppercase tracking-widest ${type === "Sell" ? "bg-negative text-paper font-bold" : "text-muted-foreground"}`}
                >
                  Sell
                </button>
              </div>

              {/* Ticker dropdown */}
              <div className="space-y-1">
                <label className="text-muted-foreground">TICKER SYMBOL</label>
                <select
                  value={ticker}
                  onChange={(e) => setTicker(e.target.value)}
                  className="w-full p-2 border border-rule outline-none bg-paper text-xs"
                >
                  {UNIVERSE.map((u) => (
                    <option key={u.ticker} value={u.ticker}>{u.ticker} — {u.name}</option>
                  ))}
                </select>
              </div>

              {/* Shares input */}
              <div className="space-y-1">
                <label className="text-muted-foreground">SHARES QUANTITY</label>
                <div className="flex border border-rule">
                  <button 
                    type="button" 
                    onClick={() => setShares(Math.max(1, shares - 5))}
                    className="px-3 bg-paper-2/30 hover:bg-paper-2"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={shares}
                    onChange={(e) => setShares(Math.max(1, Number(e.target.value)))}
                    className="w-full text-center py-2 outline-none"
                  />
                  <button 
                    type="button" 
                    onClick={() => setShares(shares + 5)}
                    className="px-3 bg-paper-2/30 hover:bg-paper-2"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Price details */}
              <div className="space-y-1">
                <label className="text-muted-foreground">LAST MATCH PRICE</label>
                <div className="font-semibold bg-paper-2/40 border border-rule p-2">${fmtPrice(currentPrice)}</div>
              </div>

              {/* Estimated totals */}
              <div className="border-t border-rule pt-3 flex justify-between font-bold text-sm">
                <span>ESTIMATED VALUE:</span>
                <span>${fmtPrice(shares * currentPrice)}</span>
              </div>

              <button
                type="submit"
                className="w-full bg-ink text-paper font-bold py-3 uppercase tracking-wider hover:bg-ink-soft transition-colors mt-2"
              >
                Transmit Order
              </button>

              {orderSuccess && (
                <div className="bg-positive/10 border border-positive/30 p-2.5 text-positive text-center flex items-center justify-center gap-2">
                  <Check className="w-4 h-4" /> Order filled in portfolio database!
                </div>
              )}
            </form>
          </div>

          {/* Transaction Ledger logs */}
          <div className="border border-ink">
            <div className="border-b border-ink px-4 py-2 eyebrow bg-paper-2/70">Ledger Logs</div>
            <div className="max-h-64 overflow-y-auto divide-y divide-rule font-mono text-[11px]">
              {portfolio.transactions.map((tx) => (
                <div key={tx.id} className="p-3 flex justify-between items-center hover:bg-paper-2/20">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className={`px-1.5 py-0.2 border text-[8px] uppercase font-bold ${
                        tx.type === "Buy" ? "bg-positive/10 text-positive border-positive/30" : "bg-negative/10 text-negative border-negative/30"
                      }`}>
                        {tx.type}
                      </span>
                      <span className="font-bold">{tx.ticker}</span>
                    </div>
                    <div className="text-[9px] text-muted-foreground mt-0.5">
                      {tx.shares} shares @ ${fmtPrice(tx.price)}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-bold">${fmtPrice(tx.shares * tx.price)}</span>
                    <div className="text-[9px] text-muted-foreground mt-0.5">{tx.date}</div>
                  </div>
                </div>
              ))}
              {portfolio.transactions.length === 0 && (
                <div className="p-4 italic text-muted-foreground text-center font-sans">
                  No logged transactions.
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}

// Summary Cell layout helper
function SummaryCell({ k, v, sub, tone }: { k: string; v: string; sub?: string; tone?: "pos" | "neg" }) {
  return (
    <div className="border-r border-rule last:border-r-0 px-5 py-4 first:pl-0">
      <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">{k}</div>
      <div className={`font-serif text-3xl mt-1 tabular-nums ${tone === "pos" ? "text-positive" : tone === "neg" ? "text-negative" : ""}`}>
        {v}
      </div>
      {sub && <div className="text-[11px] font-mono text-muted-foreground mt-0.5">{sub}</div>}
    </div>
  );
}
export default PortfolioPage;
