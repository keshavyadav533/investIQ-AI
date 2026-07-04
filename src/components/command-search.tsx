import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "@tanstack/react-router";
import { UNIVERSE, findSymbol } from "@/lib/market";
import { Search, Sparkles, Navigation, DollarSign, X } from "lucide-react";

interface CommandSearchProps {
  open: boolean;
  onClose: () => void;
}

export function CommandSearch({ open, onClose }: CommandSearchProps) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || q.startsWith("/")) return [];
    
    return UNIVERSE.filter(
      (s) =>
        s.ticker.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.sector.toLowerCase().includes(q)
    ).slice(0, 5);
  }, [query]);

  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;

    if (q.startsWith("/ask ")) {
      const askQuery = q.substring(5);
      navigate({ to: "/copilot", search: { q: askQuery } as any });
      onClose();
    } else if (q.startsWith("/buy ")) {
      const ticker = q.substring(5).toUpperCase();
      if (findSymbol(ticker)) {
        navigate({ to: "/portfolio", search: { action: "buy", ticker } as any });
      } else {
        navigate({ to: "/portfolio" });
      }
      onClose();
    } else if (q.startsWith("/chart ")) {
      const ticker = q.substring(7).toUpperCase();
      if (findSymbol(ticker)) {
        navigate({ to: `/company/${ticker}` });
      }
      onClose();
    } else if (searchResults.length > 0) {
      navigate({ to: `/company/${searchResults[0].ticker}` });
      onClose();
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4 bg-ink/40 backdrop-blur-xs">
      <div 
        className="w-full max-w-xl border-2 border-ink bg-paper shadow-[8px_8px_0_0_var(--ink)] animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <form onSubmit={handleCommandSubmit} className="flex items-center gap-3 px-4 py-3 border-b-2 border-ink">
          <Search className="w-5 h-5 text-ink/70" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search symbols, navigate modules, or run /commands…"
            className="w-full bg-transparent text-base outline-none font-mono placeholder:text-muted-foreground placeholder:font-sans"
          />
          <button 
            type="button" 
            onClick={onClose}
            className="p-1 hover:bg-paper-2 border border-transparent hover:border-ink transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </form>

        {/* Results/Help panel */}
        <div className="p-4 space-y-4 max-h-[350px] overflow-y-auto">
          {/* Ticker Search results */}
          {searchResults.length > 0 && (
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-1.5">Equities Matches</div>
              <ul className="space-y-1">
                {searchResults.map((s) => (
                  <li key={s.ticker}>
                    <button
                      onClick={() => {
                        navigate({ to: `/company/${s.ticker}` });
                        onClose();
                      }}
                      className="w-full flex items-center justify-between p-2 hover:bg-paper-2/70 border border-transparent hover:border-ink text-left"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-sm bg-ink text-paper px-1.5 py-0.5">{s.ticker}</span>
                        <span className="text-sm font-sans">{s.name}</span>
                      </div>
                      <span className="text-xs font-mono text-muted-foreground">{s.sector} · {s.mcap}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Module Navigation */}
          {!query && (
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-1.5">Direct Navigation</div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { name: "Screener Hub", to: "/screener" },
                  { name: "Portfolio Desk", to: "/portfolio" },
                  { name: "AI Research", to: "/copilot" },
                  { name: "News intelligence", to: "/news" },
                  { name: "Earnings calendars", to: "/earnings" },
                  { name: "Macroeconomics", to: "/economic" },
                ].map((mod) => (
                  <button
                    key={mod.to}
                    onClick={() => {
                      navigate({ to: mod.to });
                      onClose();
                    }}
                    className="flex items-center gap-2 p-2 hover:bg-paper-2/70 border border-rule hover:border-ink text-left text-xs font-mono"
                  >
                    <Navigation className="w-3 h-3 text-muted-foreground" />
                    {mod.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Special Terminal Commands */}
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2">Terminal Shell Commands</div>
            <ul className="space-y-2 text-xs font-mono">
              <li className="flex items-start justify-between p-2 bg-paper-2/30 border border-rule">
                <div>
                  <span className="font-bold text-ink">/ask [query]</span>
                  <div className="text-muted-foreground text-[10px] mt-0.5">Asks the AI Copilot to run research on quotes or macro events.</div>
                </div>
                <span className="flex items-center gap-1 text-[10px] border border-rule px-1 py-0.5"><Sparkles className="w-2.5 h-2.5" /> AI</span>
              </li>
              <li className="flex items-start justify-between p-2 bg-paper-2/30 border border-rule">
                <div>
                  <span className="font-bold text-ink">/buy [ticker]</span>
                  <div className="text-muted-foreground text-[10px] mt-0.5">Executes a simulated stock acquisition on the portfolio board.</div>
                </div>
                <span className="flex items-center gap-1 text-[10px] border border-rule px-1 py-0.5"><DollarSign className="w-2.5 h-2.5" /> Order</span>
              </li>
              <li className="flex items-start justify-between p-2 bg-paper-2/30 border border-rule">
                <div>
                  <span className="font-bold text-ink">/chart [ticker]</span>
                  <div className="text-muted-foreground text-[10px] mt-0.5">Opens the candlestick chart and financial records for a symbol.</div>
                </div>
                <span className="text-[10px] border border-rule px-1 py-0.5">View</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-ink bg-ink text-paper px-4 py-2 flex items-center justify-between text-[10px] font-mono tracking-widest uppercase">
          <span>Esc to exit</span>
          <span>InvestIQ Terminal shell</span>
        </div>
      </div>
    </div>
  );
}
