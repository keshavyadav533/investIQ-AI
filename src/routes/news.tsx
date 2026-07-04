import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { AppShell } from "@/components/app-shell";
import { MARKET_NEWS, NewsArticle } from "@/lib/market";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { TrendingUp, TrendingDown, Eye, AlertCircle, Sparkles, Filter, Newspaper } from "lucide-react";

export const Route = createFileRoute("/news")({
  head: () => ({
    meta: [
      { title: "News Intelligence — InvestIQ AI" },
      { name: "description", content: "Real-time institutional news stream with sentiment grades and market impact scores." },
    ],
  }),
  component: NewsPage,
});

function NewsPage() {
  const [selectedSentiment, setSelectedSentiment] = useState<"All" | "bullish" | "bearish" | "neutral">("All");
  const [selectedImpact, setSelectedImpact] = useState<"All" | "high" | "medium" | "low">("All");
  const [tickerQuery, setTickerQuery] = useState("");
  
  // Selected article to read in drawer
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

  // Filter application
  const filteredNews = useMemo(() => {
    return MARKET_NEWS.filter((art) => {
      const matchSentiment = selectedSentiment === "All" || art.sentiment === selectedSentiment;
      const matchImpact = selectedImpact === "All" || art.impact === selectedImpact;
      
      const cleanTicker = tickerQuery.trim().toUpperCase();
      const matchTicker = !cleanTicker || art.tickers.some(t => t.includes(cleanTicker));

      return matchSentiment && matchImpact && matchTicker;
    });
  }, [selectedSentiment, selectedImpact, tickerQuery]);

  // Compute stats
  const stats = useMemo(() => {
    const total = filteredNews.length || 1;
    const bullish = filteredNews.filter(n => n.sentiment === "bullish").length;
    const bearish = filteredNews.filter(n => n.sentiment === "bearish").length;
    const neutral = filteredNews.filter(n => n.sentiment === "neutral").length;

    // Count ticker frequencies
    const tickerFreq: Record<string, number> = {};
    filteredNews.forEach(n => {
      n.tickers.forEach(t => {
        tickerFreq[t] = (tickerFreq[t] || 0) + 1;
      });
    });
    const hotTickers = Object.entries(tickerFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return {
      bullishPct: (bullish / total) * 100,
      bearishPct: (bearish / total) * 100,
      neutralPct: (neutral / total) * 100,
      hotTickers,
    };
  }, [filteredNews]);

  return (
    <AppShell>
      {/* Header */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <div className="eyebrow mb-2">§ News Intelligence</div>
          <h1 className="font-serif text-4xl md:text-5xl leading-tight">
            Signal stream, <span className="italic">sentiment and disclosures.</span>
          </h1>
        </div>
        <div className="hidden md:flex items-center gap-2 text-xs font-mono text-muted-foreground">
          <Newspaper className="w-4 h-4" /> Live editorial feed active
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Left Side: News Filters & List */}
        <div className="col-span-12 lg:col-span-8 space-y-4">
          {/* Filters Bar */}
          <div className="flex flex-wrap items-center gap-3 border border-ink p-4 bg-paper-2/20 font-mono text-xs">
            <div className="flex items-center gap-1 text-muted-foreground mr-2">
              <Filter className="w-3.5 h-3.5" /> FILTERS:
            </div>
            
            {/* Sentiment */}
            <select 
              value={selectedSentiment}
              onChange={(e) => setSelectedSentiment(e.target.value as any)}
              className="p-1.5 border border-rule bg-paper outline-none text-[11px]"
            >
              <option value="All">All Sentiments</option>
              <option value="bullish">Bullish Signals</option>
              <option value="bearish">Bearish Signals</option>
              <option value="neutral">Neutral Signals</option>
            </select>

            {/* Impact */}
            <select 
              value={selectedImpact}
              onChange={(e) => setSelectedImpact(e.target.value as any)}
              className="p-1.5 border border-rule bg-paper outline-none text-[11px]"
            >
              <option value="All">All Impact Levels</option>
              <option value="high">High Impact</option>
              <option value="medium">Medium Impact</option>
              <option value="low">Low Impact</option>
            </select>

            {/* Ticker Search */}
            <input 
              value={tickerQuery}
              onChange={(e) => setTickerQuery(e.target.value)}
              placeholder="Search ticker (e.g. NVDA)..."
              className="p-1.5 border border-rule bg-paper outline-none text-[11px] placeholder:text-muted-foreground w-40"
            />
          </div>

          {/* News articles list */}
          <div className="space-y-4">
            {filteredNews.map((art) => (
              <div 
                key={art.id} 
                className="border border-ink p-5 bg-paper hover:bg-paper-2/20 transition-colors flex flex-col md:flex-row justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-muted-foreground uppercase">
                    <span>{art.time}</span>
                    <span>·</span>
                    <span>{art.source}</span>
                    <span>·</span>
                    <span className={`px-1.5 border text-[9px] ${
                      art.sentiment === "bullish" 
                        ? "bg-positive/10 text-positive border-positive/30" 
                        : art.sentiment === "bearish" 
                        ? "bg-negative/10 text-negative border-negative/30"
                        : "bg-ink/10 text-ink border-ink/20"
                    }`}>
                      {art.sentiment}
                    </span>
                    <span className={`px-1.5 border text-[9px] uppercase ${
                      art.impact === "high" 
                        ? "bg-negative/20 text-negative border-negative/40 font-bold" 
                        : "border-rule"
                    }`}>
                      {art.impact} impact
                    </span>
                  </div>

                  <h3 className="font-serif text-lg md:text-xl leading-snug text-ink hover:underline cursor-pointer" onClick={() => setSelectedArticle(art)}>
                    {art.title}
                  </h3>

                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {art.summary}
                  </p>

                  <div className="flex gap-1.5 pt-1">
                    {art.tickers.map(t => (
                      <Link 
                        key={t}
                        to={`/company/${t}`}
                        className="font-mono text-[9px] font-bold border border-ink px-1.5 py-0.5 bg-paper-2 hover:bg-ink hover:text-paper"
                      >
                        {t}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="flex items-end justify-end shrink-0">
                  <button 
                    onClick={() => setSelectedArticle(art)}
                    className="flex items-center gap-1.5 px-3 py-1.5 border border-rule hover:border-ink font-mono text-[10px] uppercase transition-all bg-paper-2/30"
                  >
                    <Eye className="w-3.5 h-3.5" /> Read Briefing
                  </button>
                </div>
              </div>
            ))}

            {filteredNews.length === 0 && (
              <div className="border border-dashed border-ink p-12 text-center">
                <p className="font-serif italic text-lg text-muted-foreground">No updates match filters.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Sentiment index & Hot Tickers */}
        <aside className="col-span-12 lg:col-span-4 space-y-6">
          {/* Sentiment Gauge representation */}
          <div className="border-2 border-ink p-5 bg-paper shadow-[5px_5px_0_0_var(--ink)]">
            <div className="eyebrow border-b border-rule pb-2 mb-4">Sentiment Index</div>
            <div className="space-y-4 font-mono text-xs">
              <div>
                <div className="flex justify-between mb-1.5">
                  <span>BULLISH</span>
                  <span className="text-positive font-bold">{stats.bullishPct.toFixed(0)}%</span>
                </div>
                <div className="h-2 bg-rule">
                  <div className="h-full bg-positive" style={{ width: `${stats.bullishPct}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <span>BEARISH</span>
                  <span className="text-negative font-bold">{stats.bearishPct.toFixed(0)}%</span>
                </div>
                <div className="h-2 bg-rule">
                  <div className="h-full bg-negative" style={{ width: `${stats.bearishPct}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <span>NEUTRAL</span>
                  <span className="text-ink font-bold">{stats.neutralPct.toFixed(0)}%</span>
                </div>
                <div className="h-2 bg-rule">
                  <div className="h-full bg-ink" style={{ width: `${stats.neutralPct}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Hot Tickers */}
          <div className="border border-ink p-5 bg-paper">
            <div className="eyebrow border-b border-rule pb-2 mb-3">Hot Coverage Symbols</div>
            <ul className="space-y-2.5 font-mono text-xs">
              {stats.hotTickers.map(([t, count], idx) => (
                <li key={t} className="flex items-center justify-between hover:bg-paper-2/40 p-1">
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">#0{idx+1}</span>
                    <Link to={`/company/${t}`} className="font-bold hover:underline">{t}</Link>
                  </div>
                  <span className="text-muted-foreground">{count} articles</span>
                </li>
              ))}
              {stats.hotTickers.length === 0 && (
                <li className="italic text-muted-foreground text-center font-sans">No hot tickers.</li>
              )}
            </ul>
          </div>

          {/* Prompt link */}
          <div className="border border-ink p-5 bg-ink text-paper">
            <div className="text-[10px] font-mono uppercase tracking-widest text-paper/60 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> AI Summary
            </div>
            <p className="font-serif italic text-sm mt-2 leading-relaxed">
              “Compare the macro Fed interest targets with semiconductor margins.”
            </p>
            <Link 
              to="/copilot" 
              search={{ q: "Compare FOMC rates and semiconductor gross margins guidance" } as any}
              className="mt-4 block text-center bg-paper text-ink text-[10px] tracking-widest uppercase py-2 hover:bg-paper-2 transition-colors font-mono"
            >
              Analyze News in Copilot →
            </Link>
          </div>
        </aside>
      </div>

      {/* Reader Drawer Sheet */}
      <Sheet open={!!selectedArticle} onOpenChange={(open) => !open && setSelectedArticle(null)}>
        {selectedArticle && (
          <SheetContent side="right" className="bg-paper border-l-2 border-ink p-6 md:p-8 font-sans overflow-y-auto max-w-lg w-full">
            <SheetHeader className="border-b border-ink pb-4">
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-muted-foreground uppercase">
                <span>{selectedArticle.time}</span>
                <span>·</span>
                <span>{selectedArticle.source}</span>
                <span>·</span>
                <span className={`px-1.5 border text-[9px] ${
                  selectedArticle.sentiment === "bullish" 
                    ? "bg-positive/10 text-positive border-positive/30" 
                    : selectedArticle.sentiment === "bearish" 
                    ? "bg-negative/10 text-negative border-negative/30"
                    : "bg-ink/10 text-ink border-ink/20"
                }`}>
                  {selectedArticle.sentiment}
                </span>
              </div>
              <SheetTitle className="font-serif text-2xl mt-2 leading-tight text-ink text-left">
                {selectedArticle.title}
              </SheetTitle>
            </SheetHeader>

            {/* Article Body */}
            <div className="mt-6 space-y-4 text-sm leading-relaxed text-ink-soft">
              <p className="font-medium font-serif italic text-ink bg-paper-2/40 p-4 border-l-2 border-ink">
                Summary: {selectedArticle.summary}
              </p>
              
              <div className="whitespace-pre-line">
                {selectedArticle.body}
              </div>
            </div>

            {/* Related Tickers */}
            <div className="border-t border-rule mt-8 pt-4 font-mono text-xs">
              <div className="text-muted-foreground uppercase text-[10px] mb-2 font-bold">DISCLOSED EQUITIES</div>
              <div className="flex flex-wrap gap-2">
                {selectedArticle.tickers.map((t) => (
                  <Link
                    key={t}
                    to={`/company/${t}`}
                    onClick={() => setSelectedArticle(null)}
                    className="font-bold border border-ink px-2 py-1 bg-paper-2 hover:bg-ink hover:text-paper"
                  >
                    {t} →
                  </Link>
                ))}
              </div>
            </div>
          </SheetContent>
        )}
      </Sheet>
    </AppShell>
  );
}
export default NewsPage;
