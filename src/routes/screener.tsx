import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { AppShell } from "@/components/app-shell";
import { UNIVERSE, pctChange, fmtPrice, fmtPct } from "@/lib/market";
import { useLiveQuotes } from "@/lib/use-market";
import { SlidersHorizontal, ArrowUpDown, Download, Search, Check, Sparkles } from "lucide-react";

export const Route = createFileRoute("/screener")({
  head: () => ({
    meta: [
      { title: "Stock Screener — InvestIQ AI" },
      { name: "description", content: "Filter and scan equities using advanced financial metrics, sectors, and presets." },
    ],
  }),
  component: ScreenerPage,
});

function ScreenerPage() {
  const navigate = useNavigate();
  const quotes = useLiveQuotes();

  // Search filter
  const [searchQuery, setSearchQuery] = useState("");
  
  // Sector filter
  const [selectedSector, setSelectedSector] = useState<string>("All");

  // Max P/E slider (default max = 250)
  const [maxPe, setMaxPe] = useState<number>(250);

  // Min MCAP filter (all, > 500B, > 1T)
  const [minMcap, setMinMcap] = useState<"All" | "500B" | "1T">("All");

  // Live Performance filter (All, Gainers, Decliners)
  const [performanceFilter, setPerformanceFilter] = useState<"All" | "Gainers" | "Decliners">("All");

  // Natural Language prompt
  const [copilotPrompt, setCopilotPrompt] = useState("");
  const [copilotActive, setCopilotActive] = useState(false);

  // Sorting
  const [sortBy, setSortBy] = useState<"ticker" | "price" | "pe" | "chg">("ticker");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // List of all unique sectors
  const sectors = useMemo(() => {
    const list = new Set(UNIVERSE.map((s) => s.sector));
    return ["All", ...Array.from(list)];
  }, []);

  // Filter application
  const filteredStocks = useMemo(() => {
    return UNIVERSE.filter((s) => {
      const liveQuote = quotes[s.ticker] || s;
      const liveChgPct = pctChange(liveQuote.price, liveQuote.prev);

      // Search match
      const matchesSearch = 
        s.ticker.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase());
      
      // Sector match
      const matchesSector = selectedSector === "All" || s.sector === selectedSector;

      // PE match
      const matchesPe = s.pe <= maxPe;

      // MCAP match
      let matchesMcap = true;
      if (minMcap === "1T") {
        matchesMcap = s.mcap.endsWith("T");
      } else if (minMcap === "500B") {
        if (s.mcap.endsWith("T")) {
          matchesMcap = true;
        } else {
          const val = parseFloat(s.mcap);
          matchesMcap = val >= 500;
        }
      }

      // Performance match
      let matchesPerf = true;
      if (performanceFilter === "Gainers") {
        matchesPerf = liveChgPct >= 0;
      } else if (performanceFilter === "Decliners") {
        matchesPerf = liveChgPct < 0;
      }

      return matchesSearch && matchesSector && matchesPe && matchesMcap && matchesPerf;
    });
  }, [searchQuery, selectedSector, maxPe, minMcap, performanceFilter, quotes]);

  // Sort application
  const sortedStocks = useMemo(() => {
    return [...filteredStocks].sort((a, b) => {
      const qA = quotes[a.ticker] || a;
      const qB = quotes[b.ticker] || b;
      
      let valA: any = a[sortBy === "chg" ? "price" : sortBy];
      let valB: any = b[sortBy === "chg" ? "price" : sortBy];

      if (sortBy === "price") {
        valA = qA.price;
        valB = qB.price;
      } else if (sortBy === "chg") {
        valA = pctChange(qA.price, qA.prev);
        valB = pctChange(qB.price, qB.prev);
      }

      if (typeof valA === "string") {
        return sortOrder === "asc" ? valA.localeCompare(valB) : valB.localeCompare(valA);
      } else {
        return sortOrder === "asc" ? valA - valB : valB - valA;
      }
    });
  }, [filteredStocks, sortBy, sortOrder, quotes]);

  // Apply Presets
  const applyPreset = (preset: "tech" | "value" | "dividend") => {
    if (preset === "tech") {
      setSelectedSector("Technology");
      setMaxPe(100);
      setMinMcap("All");
      setPerformanceFilter("All");
    } else if (preset === "value") {
      setSelectedSector("All");
      setMaxPe(30);
      setMinMcap("500B");
      setPerformanceFilter("All");
    } else if (preset === "dividend") {
      setSelectedSector("Consumer Stap.");
      setMaxPe(40);
      setMinMcap("All");
      setPerformanceFilter("All");
    }
  };

  const handleCopilotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = copilotPrompt.toLowerCase();
    
    setCopilotActive(true);
    setTimeout(() => {
      if (text.includes("tech") || text.includes("semiconductor")) {
        setSelectedSector("Technology");
        setMaxPe(120);
        setMinMcap("All");
      } else if (text.includes("value") || text.includes("cheap")) {
        setSelectedSector("All");
        setMaxPe(15);
        setMinMcap("All");
      } else if (text.includes("trillion") || text.includes("mega")) {
        setSelectedSector("All");
        setMaxPe(250);
        setMinMcap("1T");
      } else if (text.includes("gainer") || text.includes("up")) {
        setSelectedSector("All");
        setPerformanceFilter("Gainers");
      }
      setCopilotActive(false);
      setCopilotPrompt("");
    }, 800);
  };

  // Export to CSV
  const handleExportCSV = () => {
    const headers = "Ticker,Name,Sector,Price,PE Ratio,Market Cap\n";
    const csvContent = sortedStocks.map(s => {
      const q = quotes[s.ticker] || s;
      return `${s.ticker},"${s.name}",${s.sector},${q.price},${s.pe},${s.mcap}`;
    }).join("\n");

    const blob = new Blob([headers + csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "InvestIQ_Screener_Results.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleSort = (key: typeof sortBy) => {
    if (sortBy === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(key);
      setSortOrder("asc");
    }
  };

  return (
    <AppShell>
      {/* Header */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <div className="eyebrow mb-2">§ Screener Hub</div>
          <h1 className="font-serif text-4xl md:text-5xl leading-tight">
            Filter the universe, <span className="italic">find conviction.</span>
          </h1>
        </div>
        <button 
          onClick={handleExportCSV}
          className="hidden md:inline-flex items-center gap-2 border border-ink px-4 py-2 text-xs tracking-widest uppercase hover:bg-ink hover:text-paper transition-colors"
        >
          Export CSV <Download className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Left Side: Filter desk panel */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          {/* Preset templates */}
          <div className="border border-ink p-5 bg-paper">
            <div className="eyebrow mb-3">Pre-configured Filters</div>
            <div className="flex flex-col gap-2">
              <button 
                onClick={() => applyPreset("tech")} 
                className="w-full text-left p-2.5 border border-rule hover:border-ink hover:bg-paper-2/40 text-xs font-mono"
              >
                ■ Technology Growth Presets
              </button>
              <button 
                onClick={() => applyPreset("value")} 
                className="w-full text-left p-2.5 border border-rule hover:border-ink hover:bg-paper-2/40 text-xs font-mono"
              >
                ■ Megacap Value Presets (&gt; $500B MCAP)
              </button>
              <button 
                onClick={() => applyPreset("dividend")} 
                className="w-full text-left p-2.5 border border-rule hover:border-ink hover:bg-paper-2/40 text-xs font-mono"
              >
                ■ Consumer Staple Income Targets
              </button>
            </div>
          </div>

          {/* Screener Controls */}
          <div className="border-2 border-ink p-5 bg-paper shadow-[5px_5px_0_0_var(--ink)]">
            <div className="eyebrow border-b border-rule pb-2 mb-4 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4" /> Filter Parameters
            </div>

            <div className="space-y-5 font-mono text-xs">
              {/* Sector selection */}
              <div className="space-y-1">
                <label className="text-muted-foreground">SECTOR GROUP</label>
                <select 
                  value={selectedSector} 
                  onChange={(e) => setSelectedSector(e.target.value)}
                  className="w-full p-2 border border-rule outline-none bg-paper text-xs"
                >
                  {sectors.map(sec => (
                    <option key={sec} value={sec}>{sec}</option>
                  ))}
                </select>
              </div>

              {/* Max PE ratio */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <label className="text-muted-foreground">MAX P/E RATIO</label>
                  <span className="font-bold text-ink">{maxPe === 250 ? "All" : `< ${maxPe}`}</span>
                </div>
                <input 
                  type="range" min="10" max="250" step="5"
                  value={maxPe} onChange={(e) => setMaxPe(Number(e.target.value))}
                  className="w-full accent-ink cursor-pointer"
                />
              </div>

              {/* Cap Tier */}
              <div className="space-y-1">
                <label className="text-muted-foreground">MARKET CAP MINIMUM</label>
                <div className="grid grid-cols-3 border border-rule p-0.5 text-center">
                  {(["All", "500B", "1T"] as const).map(tier => (
                    <button
                      key={tier}
                      onClick={() => setMinMcap(tier)}
                      className={`py-1.5 uppercase ${minMcap === tier ? "bg-ink text-paper font-bold" : "text-muted-foreground text-[10px]"}`}
                    >
                      {tier}
                    </button>
                  ))}
                </div>
              </div>

              {/* Session Performance */}
              <div className="space-y-1">
                <label className="text-muted-foreground">INTRADAY TREND</label>
                <div className="grid grid-cols-3 border border-rule p-0.5 text-center">
                  {(["All", "Gainers", "Decliners"] as const).map(perf => (
                    <button
                      key={perf}
                      onClick={() => setPerformanceFilter(perf)}
                      className={`py-1.5 uppercase ${performanceFilter === perf ? "bg-ink text-paper font-semibold" : "text-muted-foreground text-[10px]"}`}
                    >
                      {perf}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Screener Copilot */}
          <div className="border border-ink p-5 bg-ink text-paper">
            <div className="text-[10px] font-mono uppercase tracking-widest text-paper/60 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Screener Copilot
            </div>
            <p className="font-serif italic text-sm mt-2 leading-relaxed text-paper/95">
              Type natural filters like “tech stocks under 120 PE” or “mega cap gainers”.
            </p>
            <form onSubmit={handleCopilotSubmit} className="mt-4 flex border border-paper/40 p-0.5">
              <input
                value={copilotPrompt}
                onChange={(e) => setCopilotPrompt(e.target.value)}
                placeholder="Compose prompt..."
                className="w-full bg-transparent px-2 text-xs outline-none text-paper placeholder:text-paper/40"
              />
              <button 
                type="submit" 
                className="bg-paper text-ink px-3 py-1.5 text-xs font-mono uppercase hover:bg-paper-2"
                disabled={copilotActive}
              >
                {copilotActive ? "Parsing..." : "Apply"}
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: List Output */}
        <div className="col-span-12 lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            {/* Search Input */}
            <div className="flex items-center gap-2 border border-ink/40 bg-paper px-3 py-2 w-full max-w-xs">
              <Search className="w-4 h-4 text-muted-foreground" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search matching results…"
                className="w-full bg-transparent text-xs outline-none placeholder:text-muted-foreground"
              />
            </div>
            <div className="text-xs font-mono text-muted-foreground">
              {sortedStocks.length} of {UNIVERSE.length} matches
            </div>
          </div>

          {/* Data Table */}
          <div className="border-2 border-ink bg-card shadow-[6px_6px_0_0_var(--ink)]">
            <table className="w-full font-mono text-[13px]">
              <thead>
                <tr className="text-[10px] uppercase tracking-widest text-muted-foreground border-b border-rule bg-paper-2/45">
                  <th onClick={() => toggleSort("ticker")} className="text-left px-4 py-3 cursor-pointer hover:text-ink">
                    Symbol <ArrowUpDown className="inline w-3 h-3 ml-1" />
                  </th>
                  <th className="text-left px-2 py-3">Company Name</th>
                  <th className="text-left px-2 py-3">Sector</th>
                  <th onClick={() => toggleSort("price")} className="text-right px-2 py-3 cursor-pointer hover:text-ink">
                    Price <ArrowUpDown className="inline w-3 h-3 ml-1" />
                  </th>
                  <th onClick={() => toggleSort("pe")} className="text-right px-2 py-3 cursor-pointer hover:text-ink">
                    P/E <ArrowUpDown className="inline w-3 h-3 ml-1" />
                  </th>
                  <th onClick={() => toggleSort("chg")} className="text-right px-4 py-3 cursor-pointer hover:text-ink">
                    %Chg <ArrowUpDown className="inline w-3 h-3 ml-1" />
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedStocks.map((s) => {
                  const liveQuote = quotes[s.ticker] || s;
                  const chgPct = pctChange(liveQuote.price, liveQuote.prev);
                  const neg = chgPct < 0;
                  return (
                    <tr key={s.ticker} className="border-b border-rule/60 last:border-b-0 hover:bg-paper-2/50 transition-colors">
                      <td className="px-4 py-3.5 font-bold">
                        <Link to={`/company/${s.ticker}`} className="hover:underline hover:italic">
                          {s.ticker}
                        </Link>
                      </td>
                      <td className="px-2 py-3.5 font-sans text-muted-foreground truncate max-w-[200px]">{s.name}</td>
                      <td className="px-2 py-3.5 text-xs text-muted-foreground">{s.sector}</td>
                      <td className="px-2 py-3.5 text-right font-semibold">${fmtPrice(liveQuote.price)}</td>
                      <td className="px-2 py-3.5 text-right text-muted-foreground">{s.pe.toFixed(1)}</td>
                      <td className={`px-4 py-3.5 text-right font-bold ${neg ? "text-negative" : "text-positive"}`}>
                        {fmtPct(chgPct)}
                      </td>
                    </tr>
                  );
                })}
                {sortedStocks.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-12 font-serif italic text-muted-foreground">
                      No equities match selected filter configuration.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
export default ScreenerPage;
