import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { AppShell } from "@/components/app-shell";
import { UNIVERSE, getInsiderTrading, type InsiderTrade } from "@/lib/market";
import { ShieldAlert, TrendingDown, TrendingUp, Calendar, Search, ArrowRightLeft } from "lucide-react";

export const Route = createFileRoute("/insider")({
  head: () => ({
    meta: [
      { title: "Insider Activity Desk — InvestIQ AI" },
      { name: "description", content: "Form 4 transaction monitoring, aggregate buying vs selling, and executive ownership updates." },
    ],
  }),
  component: InsiderPage,
});

type MasterInsiderTrade = InsiderTrade & { ticker: string };

function InsiderPage() {
  const [selectedTicker, setSelectedTicker] = useState<string>("all");
  const [tradeType, setTradeType] = useState<"all" | "Buy" | "Sell">("all");

  const allTrades = useMemo(() => {
    let list: MasterInsiderTrade[] = [];
    UNIVERSE.forEach((s) => {
      const trades = getInsiderTrading(s.ticker);
      trades.forEach((t) => {
        list.push({
          ...t,
          ticker: s.ticker,
        });
      });
    });

    // Sort by Date (descending proxy)
    return list.sort((a, b) => b.value - a.value);
  }, []);

  const filteredTrades = useMemo(() => {
    return allTrades.filter((t) => {
      const matchTicker = selectedTicker === "all" || t.ticker === selectedTicker;
      const matchType = tradeType === "all" || t.type === tradeType;
      return matchTicker && matchType;
    });
  }, [allTrades, selectedTicker, tradeType]);

  // Aggregate stats
  const stats = useMemo(() => {
    let buysCount = 0;
    let sellsCount = 0;
    let buysVal = 0;
    let sellsVal = 0;

    filteredTrades.forEach((t) => {
      if (t.type === "Buy") {
        buysCount++;
        buysVal += t.value;
      } else {
        sellsCount++;
        sellsVal += t.value;
      }
    });

    return {
      buysCount,
      sellsCount,
      buysVal,
      sellsVal,
      ratio: sellsVal ? buysVal / sellsVal : 0,
    };
  }, [filteredTrades]);

  return (
    <AppShell>
      <div className="grid grid-cols-12 gap-6 font-mono text-xs">
        {/* Header */}
        <div className="col-span-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="eyebrow mb-2">§ SEC Form 4 Disclosures</div>
            <h1 className="font-serif text-4xl md:text-5xl leading-tight text-ink normal-case">
              Insider <span className="italic">Activity.</span>
            </h1>
          </div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground">
            SEC transaction reporting database
          </div>
        </div>

        {/* Aggregates row */}
        <div className="col-span-12 md:col-span-4 border-2 border-ink bg-paper p-4">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-[10px] text-muted-foreground uppercase">Aggregated Purchases</div>
              <div className="font-serif text-2xl text-positive mt-1 font-bold">
                ${(stats.buysVal / 1000000).toFixed(2)}M
              </div>
            </div>
            <TrendingUp className="w-5 h-5 text-positive" />
          </div>
          <div className="text-[10px] text-muted-foreground mt-2">
            Form 4 filings logged: {stats.buysCount} open-market buys
          </div>
        </div>

        <div className="col-span-12 md:col-span-4 border-2 border-ink bg-paper p-4">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-[10px] text-muted-foreground uppercase">Aggregated Dispositions</div>
              <div className="font-serif text-2xl text-negative mt-1 font-bold">
                ${(stats.sellsVal / 1000000).toFixed(2)}M
              </div>
            </div>
            <TrendingDown className="w-5 h-5 text-negative" />
          </div>
          <div className="text-[10px] text-muted-foreground mt-2">
            Form 4 filings logged: {stats.sellsCount} executive sells
          </div>
        </div>

        <div className="col-span-12 md:col-span-4 border-2 border-ink bg-paper p-4">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-[10px] text-muted-foreground uppercase">Buy/Sell Value Ratio</div>
              <div className="font-serif text-2xl text-ink mt-1 font-bold">
                {stats.ratio.toFixed(3)}
              </div>
            </div>
            <ArrowRightLeft className="w-5 h-5 text-muted-foreground" />
          </div>
          <div className="text-[10px] text-muted-foreground mt-2">
            Ratio under 0.50 indicate corporate profit-taking patterns
          </div>
        </div>

        {/* Filters control */}
        <div className="col-span-12">
          <div className="border-2 border-ink p-4 bg-paper flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="flex items-center gap-2">
              <label className="text-[10px] text-muted-foreground uppercase font-bold">EQUITY FILTER:</label>
              <select
                value={selectedTicker}
                onChange={(e) => setSelectedTicker(e.target.value)}
                className="bg-transparent border border-ink text-xs py-1 px-2 font-mono uppercase outline-none"
              >
                <option value="all">ALL EQUITIES</option>
                {UNIVERSE.map((u) => (
                  <option key={u.ticker} value={u.ticker}>
                    {u.ticker} - {u.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground uppercase font-bold">TRANSACTION:</span>
              <div className="flex border border-ink font-mono text-[10px]">
                <button
                  onClick={() => setTradeType("all")}
                  className={`px-3 py-1 ${tradeType === "all" ? "bg-ink text-paper" : "hover:bg-paper-2/40"}`}
                >
                  ALL
                </button>
                <button
                  onClick={() => setTradeType("Buy")}
                  className={`px-3 py-1 border-l border-ink ${tradeType === "Buy" ? "bg-ink text-paper" : "hover:bg-paper-2/40"}`}
                >
                  BUYS
                </button>
                <button
                  onClick={() => setTradeType("Sell")}
                  className={`px-3 py-1 border-l border-ink ${tradeType === "Sell" ? "bg-ink text-paper" : "hover:bg-paper-2/40"}`}
                >
                  SELLS
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* SEC Table */}
        <div className="col-span-12 border-2 border-ink bg-card overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-paper-2/60 border-b border-ink font-bold">
                <th className="p-4 border-r border-rule">Filing Date</th>
                <th className="p-4 border-r border-rule text-center">Ticker</th>
                <th className="p-4 border-r border-rule">Reporting Person</th>
                <th className="p-4 border-r border-rule">Relationship/Title</th>
                <th className="p-4 text-center border-r border-rule">Action</th>
                <th className="p-4 text-right border-r border-rule">Shares Traded</th>
                <th className="p-4 text-right border-r border-rule">Avg Price</th>
                <th className="p-4 text-right">Total Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {filteredTrades.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center italic text-muted-foreground font-serif">
                    No insider transactions matching search filters.
                  </td>
                </tr>
              ) : (
                filteredTrades.map((t) => (
                  <tr key={t.id} className="hover:bg-paper-2/20">
                    <td className="p-4 border-r border-rule flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                      {t.date}
                    </td>
                    <td className="p-4 border-r border-rule text-center font-bold">{t.ticker}</td>
                    <td className="p-4 border-r border-rule font-semibold">{t.name}</td>
                    <td className="p-4 border-r border-rule text-muted-foreground font-sans">{t.title}</td>
                    <td className="p-4 border-r border-rule text-center">
                      <span
                        className={`inline-block px-2 py-0.5 border text-[10px] font-bold ${
                          t.type === "Buy" ? "bg-positive/10 text-positive border-positive/30" : "bg-negative/10 text-negative border-negative/30"
                        }`}
                      >
                        {t.type}
                      </span>
                    </td>
                    <td className="p-4 border-r border-rule text-right">{t.shares.toLocaleString()}</td>
                    <td className="p-4 border-r border-rule text-right">${t.price.toFixed(2)}</td>
                    <td className="p-4 text-right font-bold text-ink">${t.value.toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="col-span-12 border border-ink/40 p-4 bg-ledger text-[11px] font-mono leading-relaxed text-muted-foreground">
          <div className="flex gap-2 items-center font-bold text-ink uppercase text-[10px] mb-1">
            <ShieldAlert className="w-4 h-4 text-ink" /> SEC Regulatory Notice
          </div>
          Section 16 of the Securities Exchange Act of 1934 requires corporate directors, officers, and owners of more than 10% of equity class securities to file Form 4 changes in ownership reports before the end of the second business day following the transaction. Simulated records shown.
        </div>
      </div>
    </AppShell>
  );
}
export default InsiderPage;
