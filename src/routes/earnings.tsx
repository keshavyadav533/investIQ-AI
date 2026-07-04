import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { AppShell } from "@/components/app-shell";
import { UNIVERSE, getEarningsHistory, findSymbol, fmtPrice } from "@/lib/market";
import { useLiveQuotes } from "@/lib/use-market";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { Calendar, FileText, CheckCircle2, AlertCircle, PlayCircle } from "lucide-react";

export const Route = createFileRoute("/earnings")({
  head: () => ({
    meta: [
      { title: "Earnings Hub — InvestIQ AI" },
      { name: "description", content: "Interactive calendar, EPS estimates vs actual prints, and earnings call transcripts summaries." },
    ],
  }),
  component: EarningsPage,
});

type EarningsCalendarItem = {
  ticker: string;
  quarter: string;
  date: string;
  time: "BMO" | "AMC";
  estimate: number;
  actual?: number;
  revenueEst: string;
  revenueAct?: string;
  status: "reported" | "upcoming";
};

function EarningsPage() {
  const quotes = useLiveQuotes();
  const [selectedReport, setSelectedReport] = useState<EarningsCalendarItem | null>(null);

  // Hardcode calendar scheduling
  const calendarItems: EarningsCalendarItem[] = useMemo(() => {
    return [
      { ticker: "NVDA", quarter: "Q1 2026", date: "Apr 28, 2026", time: "AMC", estimate: 30.83, actual: 31.42, revenueEst: "24.6B", revenueAct: "26.0B", status: "reported" },
      { ticker: "AAPL", quarter: "Q1 2026", date: "May 02, 2026", time: "AMC", estimate: 6.33, actual: 6.46, revenueEst: "15.2B", revenueAct: "15.8B", status: "reported" },
      { ticker: "MSFT", quarter: "Q1 2026", date: "Apr 26, 2026", time: "AMC", estimate: 14.07, actual: 14.12, revenueEst: "33.8B", revenueAct: "34.0B", status: "reported" },
      { ticker: "TSLA", quarter: "Q1 2026", date: "May 05, 2026", time: "AMC", estimate: 5.92, actual: 5.81, revenueEst: "18.8B", revenueAct: "18.5B", status: "reported" },
      { ticker: "JPM", quarter: "Q1 2026", date: "May 12, 2026", time: "BMO", estimate: 6.65, actual: 6.72, revenueEst: "16.1B", revenueAct: "16.3B", status: "reported" },
      { ticker: "KO", quarter: "Q2 2026", date: "Jul 15, 2026", time: "BMO", estimate: 2.11, revenueEst: "9.1B", status: "upcoming" },
      { ticker: "AMZN", quarter: "Q2 2026", date: "Jul 22, 2026", time: "AMC", estimate: 6.16, revenueEst: "12.8B", status: "upcoming" },
      { ticker: "META", quarter: "Q2 2026", date: "Jul 26, 2026", time: "AMC", estimate: 15.70, revenueEst: "16.0B", status: "upcoming" },
      { ticker: "GOOGL", quarter: "Q2 2026", date: "Jul 28, 2026", time: "AMC", estimate: 5.75, revenueEst: "13.2B", status: "upcoming" },
    ];
  }, []);

  // Filter reported items for chart comparison
  const chartData = useMemo(() => {
    return calendarItems
      .filter(item => item.status === "reported" && item.actual !== undefined)
      .map(item => ({
        name: item.ticker,
        estimate: item.estimate,
        actual: item.actual,
      }));
  }, [calendarItems]);

  const transcriptSummary = useMemo(() => {
    if (!selectedReport) return null;
    const history = getEarningsHistory(selectedReport.ticker);
    const qRecord = history.find(h => h.quarter === selectedReport.quarter);
    return qRecord ? qRecord.transcriptSummary : "Detailed transcript summary is currently being parsed by the vector engine. Check back in 5 minutes.";
  }, [selectedReport]);

  return (
    <AppShell>
      {/* Header */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <div className="eyebrow mb-2">§ Earnings Hub</div>
          <h1 className="font-serif text-4xl md:text-5xl leading-tight">
            Estimates, actuals, <span className="italic">and transcript analysis.</span>
          </h1>
        </div>
        <div className="hidden md:flex items-center gap-2 text-xs font-mono text-muted-foreground">
          <Calendar className="w-4 h-4" /> SEC filings calendar
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Left Side: Earnings comparison chart + Details */}
        <div className="col-span-12 lg:col-span-7 space-y-6">
          {/* Chart representation */}
          <div className="border border-ink p-5 bg-paper space-y-4">
            <div className="eyebrow border-b border-rule pb-2">Q1 2026 EPS: Consensus vs. Actual Reported</div>
            <div className="h-64 w-full font-mono text-[11px] pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ left: -10, right: 10, top: 10, bottom: 5 }}>
                  <XAxis dataKey="name" stroke="var(--color-muted-foreground)" />
                  <YAxis stroke="var(--color-muted-foreground)" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "var(--color-paper)", border: "1px solid var(--color-ink)", fontFamily: "var(--font-mono)", fontSize: "11px" }}
                    formatter={(v) => [`$${v}`, ""]}
                  />
                  <Legend wrapperStyle={{ fontSize: "10px", textTransform: "uppercase" }} />
                  <Bar dataKey="estimate" name="Consensus Est" fill="var(--color-muted-foreground)" opacity={0.4} />
                  <Bar dataKey="actual" name="Reported Actual" fill="var(--color-ink)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Calendar List */}
          <div>
            <div className="eyebrow mb-3">Earnings Release Calendar</div>
            <div className="border-2 border-ink bg-card shadow-[6px_6px_0_0_var(--ink)]">
              <table className="w-full font-mono text-[13px]">
                <thead>
                  <tr className="text-[10px] uppercase tracking-widest text-muted-foreground border-b border-rule bg-paper-2/45">
                    <th className="text-left px-4 py-3">Symbol</th>
                    <th className="text-left px-2 py-3">Period</th>
                    <th className="text-left px-2 py-3">Reporting Date</th>
                    <th className="text-center px-2 py-3">Time</th>
                    <th className="text-right px-2 py-3">Cons. EPS</th>
                    <th className="text-right px-2 py-3">Actual EPS</th>
                    <th className="w-10"></th>
                  </tr>
                </thead>
                <tbody>
                  {calendarItems.map((item) => {
                    const symbol = findSymbol(item.ticker);
                    const beat = item.actual !== undefined && item.actual >= item.estimate;
                    return (
                      <tr key={item.ticker} className="border-b border-rule/60 last:border-b-0 hover:bg-paper-2/50 transition-colors">
                        <td className="px-4 py-3.5 font-bold">
                          <Link to={`/company/${item.ticker}`} className="hover:underline hover:italic">
                            {item.ticker}
                          </Link>
                        </td>
                        <td className="px-2 py-3.5 text-xs text-muted-foreground">{item.quarter}</td>
                        <td className="px-2 py-3.5 text-xs">{item.date}</td>
                        <td className="px-2 py-3.5 text-center text-xs">
                          <span className={`px-1 border ${item.time === "BMO" ? "bg-paper-2 border-rule" : "bg-ink text-paper border-ink"}`}>
                            {item.time}
                          </span>
                        </td>
                        <td className="px-2 py-3.5 text-right font-sans">${item.estimate.toFixed(2)}</td>
                        <td className={`px-2 py-3.5 text-right font-sans font-bold ${
                          item.actual === undefined 
                            ? "text-muted-foreground" 
                            : beat 
                            ? "text-positive" 
                            : "text-negative"
                        }`}>
                          {item.actual !== undefined ? `$${item.actual.toFixed(2)}` : "—"}
                        </td>
                        <td className="pr-3">
                          {item.status === "reported" && (
                            <button 
                              onClick={() => setSelectedReport(item)}
                              className="text-muted-foreground hover:text-ink"
                              aria-label="View transcript brief"
                            >
                              <FileText className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Side: Analysis overview */}
        <aside className="col-span-12 lg:col-span-5 space-y-6">
          {/* Earnings season stats */}
          <div className="border border-ink p-5 bg-paper">
            <div className="eyebrow border-b border-rule pb-2 mb-4">Earnings Season Overview</div>
            <div className="space-y-4 font-mono text-xs">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-positive" />
                <div>
                  <div className="font-bold text-ink">4 out of 5 Beats (80%)</div>
                  <div className="text-[10px] text-muted-foreground">Tech sector continues to outpace forecasts.</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-negative" />
                <div>
                  <div className="font-bold text-ink">1 Miss (TSLA)</div>
                  <div className="text-[10px] text-muted-foreground">Automotive cost headwinds impacted Q1 delivery margin.</div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick analysis guidance */}
          <div className="border border-ink p-5 bg-ink text-paper">
            <div className="text-[10px] font-mono uppercase tracking-widest text-paper/60 flex items-center gap-1.5">
              <PlayCircle className="w-3.5 h-3.5" /> Call transcripts analysis
            </div>
            <p className="font-serif italic text-sm mt-2 leading-relaxed">
              Our AI Copilot indexes executive conferences, outlining pricing powers, backlog numbers, and guidance revisions.
            </p>
            <Link 
              to="/copilot" 
              search={{ q: "Draft a Q1 summary report for tech stocks" } as any}
              className="mt-4 block text-center bg-paper text-ink text-[10px] tracking-widest uppercase py-2 hover:bg-paper-2 transition-colors font-mono"
            >
              Consult AI Copilot →
            </Link>
          </div>
        </aside>
      </div>

      {/* Transcript Briefing Drawer Sheet */}
      <Sheet open={!!selectedReport} onOpenChange={(open) => !open && setSelectedReport(null)}>
        {selectedReport && (
          <SheetContent side="right" className="bg-paper border-l-2 border-ink p-6 md:p-8 font-sans overflow-y-auto max-w-lg w-full">
            <SheetHeader className="border-b border-ink pb-4">
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-muted-foreground uppercase">
                <span>{selectedReport.quarter} Report</span>
                <span>·</span>
                <span>{selectedReport.date}</span>
              </div>
              <SheetTitle className="font-serif text-2xl mt-2 leading-tight text-ink text-left">
                {selectedReport.ticker} Transcript Summary
              </SheetTitle>
            </SheetHeader>

            <div className="mt-6 space-y-4 font-mono text-xs text-ink-soft">
              <div className="grid grid-cols-2 gap-4 border border-rule p-4 bg-paper-2/20">
                <div>
                  <span className="text-[10px] text-muted-foreground">ESTIMATE EPS</span>
                  <div className="font-bold text-sm text-ink">${selectedReport.estimate.toFixed(2)}</div>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground">REPORTED EPS</span>
                  <div className={`font-bold text-sm ${selectedReport.actual && selectedReport.actual >= selectedReport.estimate ? "text-positive" : "text-negative"}`}>
                    ${selectedReport.actual?.toFixed(2)}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground">REVENUE EST</span>
                  <div className="font-bold text-sm text-ink">{selectedReport.revenueEst}</div>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground">REVENUE ACTUAL</span>
                  <div className="font-bold text-sm text-ink">{selectedReport.revenueAct}</div>
                </div>
              </div>

              <div className="space-y-2 mt-6">
                <div className="text-[10px] font-bold text-muted-foreground uppercase">AI PARSING CONTEXT</div>
                <div className="font-serif text-sm leading-relaxed p-4 border-l-2 border-ink bg-paper-2/40 italic">
                  {transcriptSummary}
                </div>
              </div>
            </div>

            <div className="border-t border-rule mt-8 pt-4">
              <Link
                to={`/company/${selectedReport.ticker}`}
                onClick={() => setSelectedReport(null)}
                className="block text-center font-mono text-xs font-bold border border-ink py-2 bg-ink text-paper hover:bg-ink-soft"
              >
                Go to Company Profile →
              </Link>
            </div>
          </SheetContent>
        )}
      </Sheet>
    </AppShell>
  );
}
export default EarningsPage;
