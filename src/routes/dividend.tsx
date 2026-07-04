import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { AppShell } from "@/components/app-shell";
import { UNIVERSE, findSymbol, fmtPrice } from "@/lib/market";
import { Landmark, Calendar, Percent, ShieldCheck, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/dividend")({
  head: () => ({
    meta: [
      { title: "Dividend Center — InvestIQ AI" },
      { name: "description", content: "Ex-dividend calendars, yield profiles, payout ratios, and institutional dividend growth trackers." },
    ],
  }),
  component: DividendPage,
});

type DividendProfile = {
  ticker: string;
  name: string;
  yieldPct: number;
  annualPayout: number;
  payoutRatio: number;
  growthYears: number;
  exDate: string;
  payDate: string;
  frequency: "Quarterly" | "Annual" | "Monthly";
};

// Programmatic dividend schedules for our S&P 500 subset
const DIVIDEND_PROFILES: Record<string, Omit<DividendProfile, "ticker" | "name">> = {
  AAPL: { yieldPct: 0.51, annualPayout: 0.96, payoutRatio: 14.5, growthYears: 12, exDate: "May 10, 2026", payDate: "May 15, 2026", frequency: "Quarterly" },
  MSFT: { yieldPct: 0.71, annualPayout: 3.00, payoutRatio: 26.2, growthYears: 22, exDate: "May 15, 2026", payDate: "Jun 11, 2026", frequency: "Quarterly" },
  KO: { yieldPct: 3.06, annualPayout: 1.94, payoutRatio: 68.4, growthYears: 62, exDate: "Jun 14, 2026", payDate: "Jul 01, 2026", frequency: "Quarterly" },
  JPM: { yieldPct: 2.31, annualPayout: 4.60, payoutRatio: 33.1, growthYears: 14, exDate: "Jun 05, 2026", payDate: "Jun 30, 2026", frequency: "Quarterly" },
  AVGO: { yieldPct: 1.53, annualPayout: 21.20, payoutRatio: 48.0, growthYears: 15, exDate: "Jun 18, 2026", payDate: "Jun 29, 2026", frequency: "Quarterly" },
  XOM: { yieldPct: 3.27, annualPayout: 3.80, payoutRatio: 41.5, growthYears: 41, exDate: "May 14, 2026", payDate: "Jun 10, 2026", frequency: "Quarterly" },
  COST: { yieldPct: 0.57, annualPayout: 4.60, payoutRatio: 28.3, growthYears: 20, exDate: "May 08, 2026", payDate: "May 22, 2026", frequency: "Quarterly" },
  UNH: { yieldPct: 1.51, annualPayout: 7.52, payoutRatio: 29.8, growthYears: 16, exDate: "Jun 12, 2026", payDate: "Jun 23, 2026", frequency: "Quarterly" },
  LLY: { yieldPct: 0.67, annualPayout: 5.20, payoutRatio: 38.2, growthYears: 10, exDate: "May 15, 2026", payDate: "Jun 10, 2026", frequency: "Quarterly" },
};

function DividendPage() {
  const [filterType, setFilterType] = useState<"all" | "high" | "growth" | "exDate">("all");

  const dividendData = useMemo(() => {
    const list: DividendProfile[] = [];
    UNIVERSE.forEach((s) => {
      const profile = DIVIDEND_PROFILES[s.ticker];
      if (profile) {
        list.push({
          ticker: s.ticker,
          name: s.name,
          ...profile,
        });
      }
    });

    // Apply filters
    if (filterType === "high") {
      return [...list].sort((a, b) => b.yieldPct - a.yieldPct);
    }
    if (filterType === "growth") {
      return [...list].sort((a, b) => b.growthYears - a.growthYears);
    }
    if (filterType === "exDate") {
      // sort by exDate chronological
      return [...list].sort((a, b) => new Date(a.exDate).getTime() - new Date(b.exDate).getTime());
    }

    return list;
  }, [filterType]);

  return (
    <AppShell>
      <div className="grid grid-cols-12 gap-6 font-mono text-xs">
        {/* Header */}
        <div className="col-span-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="eyebrow mb-2">§ Capital Distributions</div>
            <h1 className="font-serif text-4xl md:text-5xl leading-tight text-ink normal-case">
              Dividend <span className="italic">Center.</span>
            </h1>
          </div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground">
            Ex-dividend schedules & cash flows
          </div>
        </div>

        {/* Analytics Widgets */}
        <div className="col-span-12 md:col-span-4 border-2 border-ink bg-paper p-4">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-[10px] text-muted-foreground uppercase">Highest Yielding Asset</div>
              <div className="font-serif text-2xl text-ink mt-1 font-bold">XOM (3.27%)</div>
            </div>
            <Percent className="w-5 h-5 text-muted-foreground" />
          </div>
          <p className="font-sans text-muted-foreground text-[11px] mt-2 leading-relaxed">
            Exxon Mobil offers the highest yield in the index universe backed by solid cash flow from oil production and chemical complexes.
          </p>
        </div>

        <div className="col-span-12 md:col-span-4 border-2 border-ink bg-paper p-4">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-[10px] text-muted-foreground uppercase">Longest Dividend Growth</div>
              <div className="font-serif text-2xl text-ink mt-1 font-bold">KO (62 Years)</div>
            </div>
            <Landmark className="w-5 h-5 text-muted-foreground" />
          </div>
          <p className="font-sans text-muted-foreground text-[11px] mt-2 leading-relaxed">
            Coca-Cola holds "Dividend King" status with over six decades of annual payout increases across cyclical changes.
          </p>
        </div>

        <div className="col-span-12 md:col-span-4 border-2 border-ink bg-paper p-4">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-[10px] text-muted-foreground uppercase">Upcoming Ex-Dividend</div>
              <div className="font-serif text-2xl text-ink mt-1 font-bold">COST (May 08)</div>
            </div>
            <Calendar className="w-5 h-5 text-muted-foreground" />
          </div>
          <p className="font-sans text-muted-foreground text-[11px] mt-2 leading-relaxed">
            Costco Wholesale ex-dividend cutoff is upcoming. Registered shareholders receive $4.60 per share payout.
          </p>
        </div>

        {/* Main Grid controls */}
        <div className="col-span-12">
          <div className="flex border-b-2 border-ink gap-2 py-2">
            <button
              onClick={() => setFilterType("all")}
              className={`px-3 py-1.5 border tracking-wider uppercase text-[10px] ${
                filterType === "all" ? "bg-ink text-paper border-ink" : "border-transparent text-muted-foreground hover:text-ink"
              }`}
            >
              All Tracked
            </button>
            <button
              onClick={() => setFilterType("high")}
              className={`px-3 py-1.5 border tracking-wider uppercase text-[10px] ${
                filterType === "high" ? "bg-ink text-paper border-ink" : "border-transparent text-muted-foreground hover:text-ink"
              }`}
            >
              Sort by Yield
            </button>
            <button
              onClick={() => setFilterType("growth")}
              className={`px-3 py-1.5 border tracking-wider uppercase text-[10px] ${
                filterType === "growth" ? "bg-ink text-paper border-ink" : "border-transparent text-muted-foreground hover:text-ink"
              }`}
            >
              Sort by Growth Years
            </button>
            <button
              onClick={() => setFilterType("exDate")}
              className={`px-3 py-1.5 border tracking-wider uppercase text-[10px] ${
                filterType === "exDate" ? "bg-ink text-paper border-ink" : "border-transparent text-muted-foreground hover:text-ink"
              }`}
            >
              Chronological Ex-Date
            </button>
          </div>
        </div>

        {/* Dividend Grid Table */}
        <div className="col-span-12 border-2 border-ink bg-card overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-paper-2/60 border-b border-ink font-bold">
                <th className="p-4 border-r border-rule">Ticker</th>
                <th className="p-4 border-r border-rule">Company</th>
                <th className="p-4 text-center border-r border-rule">Yield</th>
                <th className="p-4 text-center border-r border-rule">Annual Payout</th>
                <th className="p-4 text-center border-r border-rule">Payout Ratio</th>
                <th className="p-4 text-center border-r border-rule">Growth Yrs</th>
                <th className="p-4 text-center border-r border-rule">Ex-Dividend Date</th>
                <th className="p-4 text-center">Pay Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {dividendData.map((d) => (
                <tr key={d.ticker} className="hover:bg-paper-2/20">
                  <td className="p-4 font-bold border-r border-rule">{d.ticker}</td>
                  <td className="p-4 border-r border-rule font-sans">{d.name}</td>
                  <td className="p-4 text-center border-r border-rule font-bold text-ink">{d.yieldPct.toFixed(2)}%</td>
                  <td className="p-4 text-center border-r border-rule">${d.annualPayout.toFixed(2)}</td>
                  <td className="p-4 text-center border-r border-rule">{d.payoutRatio.toFixed(1)}%</td>
                  <td className="p-4 text-center border-r border-rule">
                    <span className="flex items-center justify-center gap-1">
                      {d.growthYears} yrs {d.growthYears >= 25 && <ShieldCheck className="w-3.5 h-3.5 text-positive" />}
                    </span>
                  </td>
                  <td className="p-4 text-center border-r border-rule font-semibold text-negative">{d.exDate}</td>
                  <td className="p-4 text-center">{d.payDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
export default DividendPage;
