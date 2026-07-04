import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { AppShell } from "@/components/app-shell";
import { ECONOMIC_INDICATORS, EconomicIndicator } from "@/lib/market";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, AreaChart, Area } from "recharts";
import { Landmark, TrendingUp, Sparkles, Activity, FileText } from "lucide-react";

export const Route = createFileRoute("/economic")({
  head: () => ({
    meta: [
      { title: "Economic Dashboard — InvestIQ AI" },
      { name: "description", content: "Macroeconomic indicators, GDP, unemployment rate, interest rates, and Treasury yield curves." },
    ],
  }),
  component: EconomicPage,
});

type YieldPoint = {
  maturity: string;
  yield: number;
};

function EconomicPage() {
  const [selectedIndicator, setSelectedIndicator] = useState<EconomicIndicator>(ECONOMIC_INDICATORS[0]);

  // Hardcode high-fidelity Treasury Yield Curve
  const yieldCurveData: YieldPoint[] = useMemo(() => {
    return [
      { maturity: "1M", yield: 5.42 },
      { maturity: "3M", yield: 5.39 },
      { maturity: "6M", yield: 5.32 },
      { maturity: "1Y", yield: 5.08 },
      { maturity: "2Y", yield: 4.82 },
      { maturity: "5Y", yield: 4.54 },
      { maturity: "10Y", yield: 4.42 },
      { maturity: "30Y", yield: 4.56 },
    ];
  }, []);

  return (
    <AppShell>
      {/* Header */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <div className="eyebrow mb-2">§ Economic Dashboard</div>
          <h1 className="font-serif text-4xl md:text-5xl leading-tight">
            Macroeconomic variables, <span className="italic">interest rates, and yields.</span>
          </h1>
        </div>
        <div className="hidden md:flex items-center gap-2 text-xs font-mono text-muted-foreground">
          <Landmark className="w-4 h-4" /> Global macro desk active
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left Side: Macro indicators list + detailed active chart */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          {/* Indicators list cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {ECONOMIC_INDICATORS.map((ind) => {
              const active = selectedIndicator.id === ind.id;
              return (
                <button
                  key={ind.id}
                  onClick={() => setSelectedIndicator(ind)}
                  className={`border p-4 text-left font-mono text-xs transition-colors duration-150 ${
                    active ? "border-ink bg-paper-2/50" : "border-rule hover:border-ink hover:bg-paper-2/20"
                  }`}
                >
                  <div className="text-muted-foreground uppercase text-[10px] tracking-wider truncate">
                    {ind.name}
                  </div>
                  <div className="font-serif text-2xl mt-1.5 text-ink">{ind.value}</div>
                  <div className={`text-[10px] mt-1 ${ind.change.startsWith("+") || ind.change === "0.00" ? "text-positive" : "text-negative"}`}>
                    {ind.change} change
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active indicator historical chart */}
          <div className="border border-ink p-5 bg-paper space-y-4">
            <div className="flex items-center justify-between text-xs font-mono border-b border-rule pb-2">
              <span>Historical Trend: {selectedIndicator.name}</span>
              <span className="text-muted-foreground">Q1 2024 - Q2 2026</span>
            </div>
            
            <div className="h-72 w-full font-mono text-[11px] pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={selectedIndicator.chartData} margin={{ left: -10, right: 10, top: 10, bottom: 5 }}>
                  <defs>
                    <linearGradient id="macroGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-ink)" stopOpacity={0.08}/>
                      <stop offset="95%" stopColor="var(--color-ink)" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="var(--color-muted-foreground)" />
                  <YAxis 
                    domain={["auto", "auto"]} 
                    stroke="var(--color-muted-foreground)" 
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "var(--color-paper)", border: "1px solid var(--color-ink)", fontFamily: "var(--font-mono)", fontSize: "11px" }}
                    formatter={(v) => [`${v}%`, "VAL"]}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="value" 
                    stroke="var(--color-ink)" 
                    strokeWidth={2} 
                    fillOpacity={1} 
                    fill="url(#macroGradient)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Side: Yield Curve & Recession metrics */}
        <aside className="col-span-12 lg:col-span-4 space-y-6">
          {/* Treasury Yield Curve */}
          <div className="border-2 border-ink p-5 bg-paper shadow-[5px_5px_0_0_var(--ink)]">
            <div className="eyebrow border-b border-rule pb-2 mb-4 flex items-center gap-1.5">
              <Activity className="w-4 h-4" /> US Treasury Yield Curve
            </div>

            <div className="h-44 w-full font-mono text-[10px] pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={yieldCurveData} margin={{ left: -15, right: 10, top: 10, bottom: 5 }}>
                  <XAxis dataKey="maturity" stroke="var(--color-muted-foreground)" />
                  <YAxis stroke="var(--color-muted-foreground)" tickFormatter={(v) => `${v}%`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "var(--color-paper)", border: "1px solid var(--color-ink)", fontFamily: "var(--font-mono)", fontSize: "11px" }}
                    formatter={(v) => [`${v}%`, "Yield"]}
                  />
                  <Line type="monotone" dataKey="yield" stroke="var(--color-ink)" strokeWidth={2} activeDot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="border-t border-rule mt-4 pt-3 text-[11px] font-mono text-muted-foreground space-y-2 leading-relaxed">
              <div className="flex justify-between text-ink font-semibold">
                <span>Spread (10Y - 2Y):</span>
                <span className="text-negative">−0.40% (INVERTED)</span>
              </div>
              <p>
                The yield curve remains inverted as near-term rates reflect Federal Reserve targets, while long-term yields project growth deceleration.
              </p>
            </div>
          </div>

          {/* AI prompt box */}
          <div className="border border-ink p-5 bg-ink text-paper">
            <div className="text-[10px] font-mono uppercase tracking-widest text-paper/60 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> AI Macro Analysis
            </div>
            <p className="font-serif italic text-sm mt-2 leading-relaxed">
              “How does an inverted yield curve affect banks like Berkshire or JPMorgan?”
            </p>
            <Link 
              to="/copilot" 
              search={{ q: "How does the yield curve inversion affect JPMorgan and Berkshire Hathaway profits" } as any}
              className="mt-4 block text-center bg-paper text-ink text-[10px] tracking-widest uppercase py-2 hover:bg-paper-2 transition-colors font-mono"
            >
              Analyze in Copilot →
            </Link>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
export default EconomicPage;
