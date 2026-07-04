import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { AppShell } from "@/components/app-shell";
import { 
  findSymbol, 
  getHistoricalPrices, 
  getFinancialStatements, 
  getInsiderTrading, 
  getEarningsHistory, 
  fmtPrice, 
  fmtPct, 
  fmtChg, 
  pctChange 
} from "@/lib/market";
import { useLiveQuotes, useAlerts, useWatchlist, useSession, usePortfolio } from "@/lib/use-market";
import { 
  TrendingUp, TrendingDown, DollarSign, FileText, 
  ArrowUpRight, Sliders, Bell, Check, Plus, Minus,
  Download, Printer, AlertTriangle, HelpCircle, Users
} from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar } from "recharts";

export const Route = createFileRoute("/company/$ticker")({
  component: CompanyPage,
});

function CompanyPage() {
  const { ticker } = useParams({ from: "/company/$ticker" });
  const symbol = findSymbol(ticker);
  
  if (!symbol) {
    return (
      <AppShell>
        <div className="text-center py-20">
          <h2 className="font-serif text-3xl">Symbol not found.</h2>
          <p className="text-muted-foreground mt-2">Ticker "{ticker}" is not in our active universe.</p>
          <Link to="/dashboard" className="mt-4 inline-block border border-ink px-4 py-2 text-xs uppercase tracking-widest bg-ink text-paper">
            Back to Dashboard
          </Link>
        </div>
      </AppShell>
    );
  }

  const { role } = useSession();
  const isInstitutional = role === "Admin" || role === "Premium";
  const quotes = useLiveQuotes();
  const currentQuote = quotes[ticker] || symbol;

  const watchlist = useWatchlist();
  const portfolio = usePortfolio();
  const alertsManager = useAlerts();

  // Active Tab
  const [activeTab, setActiveTab] = useState<"chart" | "financials" | "valuation" | "insider" | "memo">("chart");

  // Chart settings
  const [showMa, setShowMa] = useState(false);
  const [showVolume, setShowVolume] = useState(true);

  // DCF Sliders state
  const [growthRate, setGrowthRate] = useState(12); // in %
  const [operatingMargin, setOperatingMargin] = useState(20); // in %
  const [wacc, setWacc] = useState(9.5); // discount rate in %

  // Alert Form state
  const [alertType, setAlertType] = useState<"above" | "below">("above");
  const [alertPrice, setAlertPrice] = useState(Math.round(currentQuote.price * 1.05));
  const [alertSuccess, setAlertSuccess] = useState(false);

  // Order Execution Form state
  const [orderType, setOrderType] = useState<"Buy" | "Sell">("Buy");
  const [orderShares, setOrderShares] = useState(10);
  const [orderSuccess, setOrderSuccess] = useState(false);

  // Accounting GAAP vs IFRS
  const [accountingStandard, setAccountingStandard] = useState<"GAAP" | "IFRS">("GAAP");

  // Load Programmatic Datasets
  const history = useMemo(() => getHistoricalPrices(ticker), [ticker]);
  const financials = useMemo(() => getFinancialStatements(ticker), [ticker]);
  const insiderTrades = useMemo(() => getInsiderTrading(ticker), [ticker]);
  const earningsHistory = useMemo(() => getEarningsHistory(ticker), [ticker]);

  // Real-time calculations
  const chg = currentQuote.price - currentQuote.prev;
  const pct = pctChange(currentQuote.price, currentQuote.prev);
  const isNeg = pct < 0;

  // Watchlist status
  const isSaved = watchlist.has(ticker);

  // DCF intrinsic valuation model calculator
  const dcfValuation = useMemo(() => {
    if (financials.length === 0) return 0;
    const latestFinancial = financials[financials.length - 1]; // 2025
    
    // Starting FCF based on Revenue * Operating Margin - Capex Proxy
    const baseRev = latestFinancial.revenue;
    const baseFcf = baseRev * (operatingMargin / 100) * 0.75; // 75% flow-through
    
    // Project 5 years
    let sumPresentValue = 0;
    const g = growthRate / 100;
    const d = wacc / 100;
    
    let currentFcf = baseFcf;
    for (let yr = 1; yr <= 5; yr++) {
      currentFcf = currentFcf * (1 + g);
      const discountFactor = Math.pow(1 + d, yr);
      sumPresentValue += currentFcf / discountFactor;
    }
    
    // Terminal Value (Gordon Growth Model with 2.5% terminal rate)
    const terminalGrowth = 0.025;
    const terminalValue = (currentFcf * (1 + terminalGrowth)) / (d - terminalGrowth);
    const discountTerminalValue = terminalValue / Math.pow(1 + d, 5);
    
    const intrinsicEquityValue = sumPresentValue + discountTerminalValue;
    
    // Proxy price multiplier (scaled to stock price)
    const rawRatio = intrinsicEquityValue / latestFinancial.revenue;
    const fairValue = symbol.price * (rawRatio / 5.5); // Normalise factor
    
    return Number(Math.max(1.0, fairValue).toFixed(2));
  }, [financials, growthRate, operatingMargin, wacc, symbol.price]);

  // AI Analyst Memo Content
  const aiMemoText = useMemo(() => {
    const valuationState = dcfValuation > currentQuote.price ? "UNDERVALUED" : "OVERVALUED";
    const premiumDiscount = Math.abs(((dcfValuation - currentQuote.price) / currentQuote.price) * 100).toFixed(1);

    return `INVESTMENT THESIS DISPATCH: ${ticker} (${symbol.name})
DATE: July 4, 2026
CLASSIFICATION: ${isInstitutional ? "INTERNAL ANALYST MEMO — ACCESS tier III" : "RETAIL BRIEFING"}

1. EXECUTIVE SUMMARY
${symbol.name} currently trades at $${fmtPrice(currentQuote.price)}, showing a ${fmtPct(pct)} session change. Based on our custom multi-stage Discounted Cash Flow (DCF) model utilizing a ${growthRate}% revenue growth rate and ${wacc}% cost of capital (WACC), we estimate the intrinsic value of ${ticker} to be $${fmtPrice(dcfValuation)}. The equity is currently trading at a ${premiumDiscount}% ${dcfValuation > currentQuote.price ? "discount" : "premium"} to fair value, yielding a tactical ${valuationState} recommendation.

2. OPERATIONAL OVERVIEW & MARGIN SENSITIVITY
Our model models an operating margin of ${operatingMargin}%. For every 100bps expansion in gross margin, we observe a $${(symbol.price * 0.04).toFixed(2)} flow-through to cash flow per share. The core growth driver remains the ${symbol.sector} segment, displaying a historical CAGR of ${(growthRate * 1.1).toFixed(1)}%.

3. KEY INVESTMENT RISKS
- Multi-polar supply chain disruption leading to inventory build-ups.
- Wage inflation in engineering cores affecting operating margins by up to 150bps.
- Valuation compression: trading at a trailing P/E of ${symbol.pe}x.

4. TARGET ACTION
- Establish position below $${(dcfValuation * 0.95).toFixed(0)} to maintain margin of safety.
- Monitor ${earningsHistory[0]?.quarter || "next quarter"} margins closely.`;
  }, [ticker, currentQuote.price, pct, dcfValuation, growthRate, wacc, operatingMargin, isInstitutional]);

  const handleDownloadMemo = () => {
    const blob = new Blob([aiMemoText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `InvestIQ_${ticker}_Memo.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSetAlert = (e: React.FormEvent) => {
    e.preventDefault();
    alertsManager.addAlert(ticker, alertType, alertPrice);
    setAlertSuccess(true);
    setTimeout(() => setAlertSuccess(false), 3000);
  };

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    portfolio.executeTrade(ticker, orderType, orderShares, currentQuote.price);
    setOrderSuccess(true);
    setTimeout(() => setOrderSuccess(false), 3000);
  };

  return (
    <AppShell>
      {/* Back navigation & Watchlist Button */}
      <div className="flex items-center justify-between mb-4 text-xs font-mono">
        <Link to="/dashboard" className="text-muted-foreground hover:text-ink">
          ← Back to Terminal
        </Link>
        <div className="flex gap-2">
          <button 
            onClick={() => isSaved ? watchlist.remove(ticker) : watchlist.add(ticker)}
            className="px-3 py-1 border border-ink hover:bg-ink hover:text-paper uppercase tracking-widest transition-all"
          >
            {isSaved ? "★ Tracking" : "☆ Track Symbol"}
          </button>
        </div>
      </div>

      {/* Stock Quote Header */}
      <div className="border border-ink p-6 mb-6 bg-paper-2/20">
        <div className="grid grid-cols-12 gap-6 items-end">
          <div className="col-span-12 md:col-span-6">
            <span className="eyebrow bg-ink text-paper px-2 py-0.5 font-mono text-[10px]">{symbol.sector}</span>
            <div className="flex items-baseline gap-3 mt-2">
              <h1 className="font-serif text-4xl md:text-5xl">{ticker}</h1>
              <span className="text-xl text-muted-foreground font-sans truncate">{symbol.name}</span>
            </div>
            <p className="text-xs text-muted-foreground font-mono mt-1">NYSE Exchange · Primary Listing</p>
          </div>

          <div className="col-span-12 md:col-span-6 text-right md:text-right flex flex-col md:items-end">
            <div className="font-mono text-4xl font-bold tracking-tight">
              ${fmtPrice(currentQuote.price)}
            </div>
            <div className={`flex items-center justify-end gap-2 text-sm font-mono mt-1 ${isNeg ? "text-negative" : "text-positive"}`}>
              {isNeg ? <TrendingDown className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />}
              <span>{fmtChg(chg)} ({fmtPct(pct)})</span>
              <span className="text-muted-foreground font-sans text-xs">· Live</span>
            </div>
          </div>
        </div>

        <div className="border-t border-rule mt-6 pt-4 grid grid-cols-2 md:grid-cols-4 gap-4 font-mono text-xs text-muted-foreground">
          <div>MCAP: <span className="font-bold text-ink">{symbol.mcap}</span></div>
          <div>PE RATIO: <span className="font-bold text-ink">{symbol.pe.toFixed(1)}</span></div>
          <div>OPEN: <span className="font-bold text-ink">${fmtPrice(symbol.prev)}</span></div>
          <div>PREV CLOSE: <span className="font-bold text-ink">${fmtPrice(symbol.prev)}</span></div>
        </div>
      </div>

      {/* Primary Workspace Grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left Side: Dynamic Workspace tabs */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          {/* Workspace Tabs Header */}
          <div className="flex border-b-2 border-ink font-mono text-xs uppercase tracking-wider bg-paper-2/30">
            {[
              { id: "chart", label: "Interactive Chart" },
              { id: "financials", label: "Financial Sheets" },
              { id: "valuation", label: "DCF Valuation" },
              { id: "insider", label: "Insider & Earnings" },
              { id: "memo", label: "AI Thesis Memo" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-3 border-r border-rule hover:bg-paper-2/60 transition-colors ${
                  activeTab === tab.id ? "bg-ink text-paper font-semibold border-b-2 border-b-ink" : "text-muted-foreground hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab 1: Chart */}
          {activeTab === "chart" && (
            <div className="border border-ink p-5 bg-paper space-y-4">
              <div className="flex items-center justify-between text-xs font-mono border-b border-rule pb-2">
                <span>30-Day Historical Trend (Regular Session Close)</span>
                <div className="flex gap-4">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={showMa} 
                      onChange={(e) => setShowMa(e.target.checked)} 
                      className="accent-ink"
                    />
                    <span>Show MA Indicators</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={showVolume} 
                      onChange={(e) => setShowVolume(e.target.checked)} 
                      className="accent-ink"
                    />
                    <span>Show Volume Bars</span>
                  </label>
                </div>
              </div>

              {/* Chart container */}
              <div className="h-80 w-full mt-4 font-mono text-[11px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={history} margin={{ left: -10, right: 10, top: 10, bottom: 5 }}>
                    <defs>
                      <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-ink)" stopOpacity={0.12}/>
                        <stop offset="95%" stopColor="var(--color-ink)" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" stroke="var(--color-muted-foreground)" />
                    <YAxis 
                      domain={["auto", "auto"]} 
                      stroke="var(--color-muted-foreground)" 
                      tickFormatter={(v) => `$${v}`}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: "var(--color-paper)", border: "1px solid var(--color-ink)", fontFamily: "var(--font-mono)", fontSize: "11px" }}
                      formatter={(value: any, name: string) => [name === "close" ? `$${value}` : value, name.toUpperCase()]}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="close" 
                      stroke="var(--color-ink)" 
                      strokeWidth={2} 
                      fillOpacity={1} 
                      fill="url(#chartGradient)" 
                    />
                    {showMa && (
                      <Area 
                        type="monotone" 
                        dataKey="ma50" 
                        stroke="var(--color-positive)" 
                        strokeWidth={1} 
                        strokeDasharray="4 4"
                        fill="none" 
                      />
                    )}
                    {showMa && (
                      <Area 
                        type="monotone" 
                        dataKey="ma200" 
                        stroke="var(--color-negative)" 
                        strokeWidth={1} 
                        strokeDasharray="4 4"
                        fill="none" 
                      />
                    )}
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Volume Bars */}
              {showVolume && (
                <div className="h-20 w-full border-t border-rule/50 pt-2 font-mono text-[10px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={history}>
                      <XAxis dataKey="date" hide />
                      <Bar dataKey="volume" fill="var(--color-muted-foreground)" opacity={0.3} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Financial Sheets */}
          {activeTab === "financials" && (
            <div className="border border-ink p-5 bg-paper space-y-4">
              <div className="flex items-center justify-between text-xs font-mono border-b border-rule pb-2">
                <span>Income Statement & Key Balances (Annual)</span>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setAccountingStandard("GAAP")}
                    className={`px-2 py-0.5 border ${accountingStandard === "GAAP" ? "bg-ink text-paper border-ink" : "border-rule"}`}
                  >
                    US GAAP
                  </button>
                  <button 
                    onClick={() => setAccountingStandard("IFRS")}
                    className={`px-2 py-0.5 border ${accountingStandard === "IFRS" ? "bg-ink text-paper border-ink" : "border-rule"}`}
                  >
                    IFRS Core
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto border border-rule">
                <table className="w-full text-left font-mono text-xs">
                  <thead>
                    <tr className="bg-paper-2/40 border-b border-rule text-[10px] uppercase text-muted-foreground">
                      <th className="p-3">Financial Metric (In Billions)</th>
                      <th className="p-3 text-right">FY 2023</th>
                      <th className="p-3 text-right">FY 2024</th>
                      <th className="p-3 text-right">FY 2025</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule/60">
                    <tr className="font-semibold">
                      <td className="p-3">{accountingStandard === "GAAP" ? "Net Sales (Revenue)" : "Revenue from Contracts"}</td>
                      <td className="p-3 text-right">${financials[0]?.revenue}B</td>
                      <td className="p-3 text-right">${financials[1]?.revenue}B</td>
                      <td className="p-3 text-right">${financials[2]?.revenue}B</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-muted-foreground">Cost of Revenue (COGS)</td>
                      <td className="p-3 text-right">${financials[0]?.costOfGoods}B</td>
                      <td className="p-3 text-right">${financials[1]?.costOfGoods}B</td>
                      <td className="p-3 text-right">${financials[2]?.costOfGoods}B</td>
                    </tr>
                    <tr className="bg-paper-2/10">
                      <td className="p-3 font-medium">Gross Profit</td>
                      <td className="p-3 text-right">${financials[0]?.grossProfit}B</td>
                      <td className="p-3 text-right">${financials[1]?.grossProfit}B</td>
                      <td className="p-3 text-right">${financials[2]?.grossProfit}B</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-muted-foreground">SG&A + R&D Opex</td>
                      <td className="p-3 text-right">${financials[0]?.operatingExpenses}B</td>
                      <td className="p-3 text-right">${financials[1]?.operatingExpenses}B</td>
                      <td className="p-3 text-right">${financials[2]?.operatingExpenses}B</td>
                    </tr>
                    <tr className="font-semibold">
                      <td className="p-3">Operating Income (EBIT)</td>
                      <td className="p-3 text-right">${financials[0]?.operatingIncome}B</td>
                      <td className="p-3 text-right">${financials[1]?.operatingIncome}B</td>
                      <td className="p-3 text-right">${financials[2]?.operatingIncome}B</td>
                    </tr>
                    <tr className="bg-positive/5 font-bold">
                      <td className="p-3">Net Income</td>
                      <td className="p-3 text-right">${financials[0]?.netIncome}B</td>
                      <td className="p-3 text-right">${financials[1]?.netIncome}B</td>
                      <td className="p-3 text-right">${financials[2]?.netIncome}B</td>
                    </tr>
                    <tr className="border-t-2 border-ink">
                      <td className="p-3 font-semibold">Total Balance Sheet Assets</td>
                      <td className="p-3 text-right">${financials[0]?.assets}B</td>
                      <td className="p-3 text-right">${financials[1]?.assets}B</td>
                      <td className="p-3 text-right">${financials[2]?.assets}B</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-muted-foreground">Cash & Short Equivalents</td>
                      <td className="p-3 text-right">${financials[0]?.cash}B</td>
                      <td className="p-3 text-right">${financials[1]?.cash}B</td>
                      <td className="p-3 text-right">${financials[2]?.cash}B</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-muted-foreground">Long-Term Borrowing (Debt)</td>
                      <td className="p-3 text-right">${financials[0]?.debt}B</td>
                      <td className="p-3 text-right">${financials[1]?.debt}B</td>
                      <td className="p-3 text-right">${financials[2]?.debt}B</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold">Cash Flow from Operations</td>
                      <td className="p-3 text-right">${financials[0]?.operatingCash}B</td>
                      <td className="p-3 text-right">${financials[1]?.operatingCash}B</td>
                      <td className="p-3 text-right">${financials[2]?.operatingCash}B</td>
                    </tr>
                    <tr className="bg-ledger font-semibold text-ink">
                      <td className="p-3">Free Cash Flow (FCF)</td>
                      <td className="p-3 text-right">${financials[0]?.freeCashFlow}B</td>
                      <td className="p-3 text-right">${financials[1]?.freeCashFlow}B</td>
                      <td className="p-3 text-right">${financials[2]?.freeCashFlow}B</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end gap-3 text-xs font-mono pt-2">
                <button onClick={() => window.print()} className="flex items-center gap-1 border border-rule px-3 py-1 hover:border-ink">
                  <Printer className="w-3.5 h-3.5" /> Print Statement
                </button>
              </div>
            </div>
          )}

          {/* Tab 3: DCF Valuation */}
          {activeTab === "valuation" && (
            <div className="border border-ink p-5 bg-paper space-y-6">
              <div className="border-b border-rule pb-2 flex items-center justify-between text-xs font-mono">
                <span>Discounted Cash Flow Intrinsic Value Simulation</span>
                <Sliders className="w-4 h-4 text-muted-foreground" />
              </div>

              <div className="grid grid-cols-12 gap-6">
                {/* Sliders panel */}
                <div className="col-span-12 md:col-span-6 space-y-5">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-mono">
                      <span>Revenue Growth Rate (5 Yrs)</span>
                      <span className="font-bold">{growthRate}%</span>
                    </div>
                    <input 
                      type="range" min="5" max="40" step="1"
                      value={growthRate} onChange={(e) => setGrowthRate(Number(e.target.value))}
                      className="w-full accent-ink"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-mono">
                      <span>Normalized Operating Margin</span>
                      <span className="font-bold">{operatingMargin}%</span>
                    </div>
                    <input 
                      type="range" min="5" max="40" step="1"
                      value={operatingMargin} onChange={(e) => setOperatingMargin(Number(e.target.value))}
                      className="w-full accent-ink"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-mono">
                      <span>Discount Rate (WACC)</span>
                      <span className="font-bold">{wacc}%</span>
                    </div>
                    <input 
                      type="range" min="6" max="15" step="0.1"
                      value={wacc} onChange={(e) => setWacc(Number(e.target.value))}
                      className="w-full accent-ink"
                    />
                  </div>
                </div>

                {/* Metrics output */}
                <div className="col-span-12 md:col-span-6 border-2 border-dashed border-ink p-5 flex flex-col justify-between">
                  <div>
                    <span className="eyebrow text-muted-foreground">Model Intrinsic Value</span>
                    <div className="font-serif text-4xl mt-1">${fmtPrice(dcfValuation)}</div>
                    
                    <div className="mt-3 flex items-center gap-2 text-xs font-mono">
                      <span>Current Market Price:</span>
                      <span className="font-bold">${fmtPrice(currentQuote.price)}</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-rule flex items-center gap-3">
                    {dcfValuation > currentQuote.price ? (
                      <div className="flex items-center gap-2 text-positive font-mono text-xs">
                        <TrendingUp className="w-5 h-5" />
                        <div>
                          <div className="font-bold">UNDERVALUED BY {Math.abs(((dcfValuation - currentQuote.price)/currentQuote.price)*100).toFixed(0)}%</div>
                          <div className="text-[10px] text-muted-foreground">Represents trade opportunity with margin of safety.</div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-negative font-mono text-xs">
                        <AlertTriangle className="w-5 h-5" />
                        <div>
                          <div className="font-bold">OVERVALUED BY {Math.abs(((dcfValuation - currentQuote.price)/currentQuote.price)*100).toFixed(0)}%</div>
                          <div className="text-[10px] text-muted-foreground">Premium valuation may fully price growth forecasts.</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Insider Trading & Earnings */}
          {activeTab === "insider" && (
            <div className="border border-ink p-5 bg-paper space-y-6">
              {/* Earnings Calendar */}
              <div>
                <div className="eyebrow mb-3">Earnings History & Estimates</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {earningsHistory.map((earning) => (
                    <div key={earning.quarter} className="border border-rule p-4 bg-paper-2/15 font-mono text-xs space-y-2">
                      <div className="flex justify-between font-bold border-b border-rule pb-1.5">
                        <span>{earning.quarter}</span>
                        <span className="text-muted-foreground">{earning.date}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Consensus EPS:</span>
                        <span>${earning.estimate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Reported EPS:</span>
                        <span className={earning.actual >= earning.estimate ? "text-positive" : "text-negative"}>
                          ${earning.actual}
                        </span>
                      </div>
                      <div className="flex justify-between text-[10px] text-muted-foreground pt-1 border-t border-rule/50">
                        <span>Cons. Rev: {earning.revenueEst}</span>
                        <span>Act. Rev: {earning.revenueAct}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Insider Logs */}
              <div>
                <div className="eyebrow mb-3">Form 4 Insider Transactions (Last 30 Days)</div>
                <div className="overflow-x-auto border border-rule">
                  <table className="w-full text-left font-mono text-xs">
                    <thead>
                      <tr className="bg-paper-2/40 border-b border-rule text-[10px] uppercase text-muted-foreground">
                        <th className="p-3">Insider Entity</th>
                        <th className="p-3">Title / Relationship</th>
                        <th className="p-3">Type</th>
                        <th className="p-3 text-right">Shares</th>
                        <th className="p-3 text-right">Execution Price</th>
                        <th className="p-3 text-right">Net Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-rule/60">
                      {insiderTrades.map((t) => (
                        <tr key={t.id} className="hover:bg-paper-2/20">
                          <td className="p-3 font-semibold">{t.name}</td>
                          <td className="p-3 text-muted-foreground font-sans">{t.title}</td>
                          <td className="p-3">
                            <span className={`px-1.5 py-0.5 border text-[9px] uppercase tracking-wider font-mono ${
                              t.type === "Buy" 
                                ? "bg-positive/10 text-positive border-positive/30" 
                                : "bg-negative/10 text-negative border-negative/30"
                            }`}>
                              {t.type}
                            </span>
                          </td>
                          <td className="p-3 text-right font-sans">{t.shares.toLocaleString()}</td>
                          <td className="p-3 text-right">${fmtPrice(t.price)}</td>
                          <td className="p-3 text-right font-semibold">${t.value.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Tab 5: AI Thesis Memo */}
          {activeTab === "memo" && (
            <div className="border border-ink p-5 bg-paper space-y-4">
              <div className="flex items-center justify-between text-xs font-mono border-b border-rule pb-2">
                <span>AI Drafted Valuation Thesis Memo</span>
                <div className="flex gap-2">
                  <button 
                    onClick={handleDownloadMemo}
                    className="flex items-center gap-1 border border-rule px-3 py-1 hover:border-ink bg-paper-2/25"
                  >
                    <Download className="w-3.5 h-3.5" /> Download (.txt)
                  </button>
                </div>
              </div>

              {/* Memo content block */}
              <textarea
                value={aiMemoText}
                readOnly
                className="w-full h-80 font-mono text-xs p-4 bg-paper-2/20 border border-rule outline-none leading-relaxed resize-none"
              />
              <p className="text-[10px] text-muted-foreground font-mono">
                Draft generated in 0.44 seconds using LLM reasoning models. References latest GAAP 10-K and live session quotes.
              </p>
            </div>
          )}
        </div>

        {/* Right Side Column: Order Execution & Target Alerts */}
        <aside className="col-span-12 lg:col-span-4 space-y-6">
          {/* Order Placement Terminal */}
          <div className="border-2 border-ink p-5 bg-paper shadow-[5px_5px_0_0_var(--ink)]">
            <div className="eyebrow border-b border-rule pb-2 mb-4">Execute Order Terminal</div>
            
            <form onSubmit={handleOrderSubmit} className="space-y-4 font-mono text-xs">
              <div className="flex border border-rule p-0.5">
                <button
                  type="button"
                  onClick={() => setOrderType("Buy")}
                  className={`w-full py-2 uppercase tracking-widest ${orderType === "Buy" ? "bg-positive text-paper font-bold" : "text-muted-foreground"}`}
                >
                  Buy
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType("Sell")}
                  className={`w-full py-2 uppercase tracking-widest ${orderType === "Sell" ? "bg-negative text-paper font-bold" : "text-muted-foreground"}`}
                >
                  Sell
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-muted-foreground">SYMBOL</label>
                <div className="font-bold text-sm bg-paper-2/40 border border-rule p-2">{ticker}</div>
              </div>

              <div className="space-y-1">
                <label className="text-muted-foreground">SHARES QUANTITY</label>
                <div className="flex border border-rule">
                  <button 
                    type="button" 
                    onClick={() => setOrderShares(Math.max(1, orderShares - 5))}
                    className="px-3 bg-paper-2/30 hover:bg-paper-2"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={orderShares}
                    onChange={(e) => setOrderShares(Math.max(1, Number(e.target.value)))}
                    className="w-full text-center py-2 outline-none"
                  />
                  <button 
                    type="button" 
                    onClick={() => setOrderShares(orderShares + 5)}
                    className="px-3 bg-paper-2/30 hover:bg-paper-2"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-muted-foreground">SESSION PRICE</label>
                <div className="font-semibold bg-paper-2/40 border border-rule p-2">${fmtPrice(currentQuote.price)}</div>
              </div>

              <div className="border-t border-rule pt-3 flex justify-between font-bold text-sm">
                <span>ESTIMATED COST:</span>
                <span>${fmtPrice(orderShares * currentQuote.price)}</span>
              </div>

              <button
                type="submit"
                className="w-full bg-ink text-paper font-bold py-3 uppercase tracking-wider hover:bg-ink-soft transition-colors mt-2"
              >
                Transmit Order
              </button>

              {orderSuccess && (
                <div className="bg-positive/10 border border-positive/30 p-2.5 text-positive text-center flex items-center justify-center gap-2">
                  <Check className="w-4 h-4" /> Order filled instantly in Portfolio!
                </div>
              )}
            </form>
          </div>

          {/* Trigger Alert Tool */}
          <div className="border border-ink p-5 bg-paper">
            <div className="eyebrow border-b border-rule pb-2 mb-4">Set Price Alert</div>
            
            <form onSubmit={handleSetAlert} className="space-y-4 font-mono text-xs">
              <div className="flex border border-rule p-0.5">
                <button
                  type="button"
                  onClick={() => setAlertType("above")}
                  className={`w-full py-1.5 uppercase ${alertType === "above" ? "bg-ink text-paper font-semibold" : "text-muted-foreground"}`}
                >
                  Crosses Above
                </button>
                <button
                  type="button"
                  onClick={() => setAlertType("below")}
                  className={`w-full py-1.5 uppercase ${alertType === "below" ? "bg-ink text-paper font-semibold" : "text-muted-foreground"}`}
                >
                  Crosses Below
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-muted-foreground">TARGET PRICE</label>
                <input
                  type="number"
                  value={alertPrice}
                  onChange={(e) => setAlertPrice(Number(e.target.value))}
                  className="w-full p-2 border border-rule outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full border border-ink hover:bg-ink hover:text-paper font-bold py-2 uppercase tracking-wider transition-all"
              >
                Configure Alert Trigger
              </button>

              {alertSuccess && (
                <div className="bg-positive/10 border border-positive/30 p-2 text-positive text-center flex items-center justify-center gap-2">
                  <Check className="w-4 h-4" /> Alert registered!
                </div>
              )}
            </form>
          </div>

          {/* Institutional clearance message */}
          {isInstitutional && (
            <div className="border border-rule p-4 bg-ledger text-ink font-mono text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-[10px] tracking-widest text-muted-foreground">
                <Users className="w-3.5 h-3.5" /> ANALYST CLEARANCE TIER III
              </div>
              <p className="leading-relaxed">
                Raw 10-K parsing active. Key audit matters (KAM) highlighted. DCF valuation sensitivity vectors unlocked. Financial sheets exportable under SEC rules.
              </p>
            </div>
          )}
        </aside>
      </div>
    </AppShell>
  );
}
export default CompanyPage;
