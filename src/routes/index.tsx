import { createFileRoute, Link } from "@tanstack/react-router";
import heroPaper from "@/assets/hero-paper.jpg";
import analyst from "@/assets/analyst.jpg";
import { useLiveQuotes } from "@/lib/use-market";
import { pctChange, fmtPrice, fmtPct, fmtChg, findSymbol } from "@/lib/market";

export const Route = createFileRoute("/")({
  component: Landing,
});

/* ---------- Small building blocks ---------- */

function Ticker() {
  const quotes = useLiveQuotes();
  
  const items = [
    ["S&P 500", "5,303.27", "+1.20%"],
    ["NASDAQ", "16,685.97", "+1.37%"],
    ["DOW", "39,431.51", "+0.68%"],
    ["AAPL", quotes["AAPL"]?.price ? `$${fmtPrice(quotes["AAPL"].price)}` : "189.98", quotes["AAPL"] ? fmtPct(pctChange(quotes["AAPL"].price, quotes["AAPL"].prev)) : "+0.66%"],
    ["MSFT", quotes["MSFT"]?.price ? `$${fmtPrice(quotes["MSFT"].price)}` : "422.11", quotes["MSFT"] ? fmtPct(pctChange(quotes["MSFT"].price, quotes["MSFT"].prev)) : "+0.74%"],
    ["NVDA", quotes["NVDA"]?.price ? `$${fmtPrice(quotes["NVDA"].price)}` : "924.79", quotes["NVDA"] ? fmtPct(pctChange(quotes["NVDA"].price, quotes["NVDA"].prev)) : "+2.03%"],
    ["TSLA", quotes["TSLA"]?.price ? `$${fmtPrice(quotes["TSLA"].price)}` : "177.55", quotes["TSLA"] ? fmtPct(pctChange(quotes["TSLA"].price, quotes["TSLA"].prev)) : "−2.13%"],
    ["BRENT", "$83.42", "−0.42%"],
    ["GOLD", "$2,368.10", "+0.31%"],
    ["BTC", "$68,204", "+2.84%"],
  ];

  const row = [...items, ...items];
  return (
    <div className="border-y border-ink bg-ink text-paper overflow-hidden">
      <div className="flex ticker-scroll whitespace-nowrap py-2">
        {row.map((it, i) => (
          <div key={i} className="flex items-center gap-3 px-6 font-mono text-xs">
            <span className="tracking-widest text-paper/60">{it[0]}</span>
            <span>{it[1]}</span>
            <span className={it[2].startsWith("−") || it[2].startsWith("-") ? "text-negative" : "text-positive"}>
              {it[2]}
            </span>
            <span className="text-paper/25">·</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Masthead() {
  return (
    <header className="border-b border-ink">
      <div className="mx-auto max-w-[1400px] px-6">
        <div className="flex items-center justify-between py-3 text-[11px] font-mono tracking-widest uppercase text-ink/70">
          <span>Vol. I · No. 001</span>
          <span>Tuesday, 14 May 2026 · Global Edition</span>
          <span>New York · London · Singapore</span>
        </div>
        <div className="border-t border-ink" />
        <div className="flex items-end justify-between pt-6 pb-4">
          <div className="flex items-baseline gap-3">
            <span className="font-serif italic text-sm">The</span>
            <h1 className="font-serif text-4xl md:text-6xl leading-none tracking-tight">
              InvestIQ<span className="italic font-normal"> AI</span>
            </h1>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-xs font-mono uppercase tracking-wider">
            <Link to="/dashboard" className="hover:underline">Dashboard</Link>
            <Link to="/watchlist" className="hover:underline">Watchlist</Link>
            <Link to="/portfolio" className="hover:underline">Portfolio</Link>
            <Link to="/screener" className="hover:underline">Screener</Link>
            <Link to="/copilot" className="hover:underline">AI Copilot</Link>
            <Link to="/news" className="hover:underline">News</Link>
            <Link to="/earnings" className="hover:underline">Earnings</Link>
            <Link to="/economic" className="hover:underline">Macro</Link>
            <Link to="/dashboard" className="border border-ink px-3 py-1.5 hover:bg-ink hover:text-paper transition-colors">
              Open Terminal
            </Link>
          </nav>
        </div>
        <div className="border-t-[3px] border-double border-ink" />
      </div>
    </header>
  );
}

function StatBlock({ k, v, sub }: { k: string; v: string; sub?: string }) {
  return (
    <div className="border-r border-rule last:border-r-0 px-5 py-4 first:pl-0">
      <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">{k}</div>
      <div className="font-serif text-2xl mt-1">{v}</div>
      {sub && <div className="text-[11px] font-mono text-muted-foreground mt-0.5">{sub}</div>}
    </div>
  );
}

/* ---------- Sections ---------- */

function Hero() {
  return (
    <section className="mx-auto max-w-[1400px] px-6 pt-10 pb-14">
      <div className="grid grid-cols-12 gap-8">
        {/* Left column: dateline + lead */}
        <div className="col-span-12 md:col-span-3 order-2 md:order-1">
          <div className="eyebrow mb-3">Leader · Product</div>
          <p className="font-serif text-base leading-relaxed">
            After a decade of noisy dashboards and half-built tools, retail research
            deserves a serious desk. InvestIQ AI restores craft to the workflow —
            fewer widgets, more judgement.
          </p>
          <div className="rule mt-6 pt-4 flex items-center gap-3">
            <img src={analyst} alt="" width={40} height={40} className="w-10 h-10 object-cover rounded-full grayscale" />
            <div>
              <div className="text-xs font-medium">Editorial Team</div>
              <div className="text-[11px] font-mono text-muted-foreground">10 min read</div>
            </div>
          </div>
        </div>

        {/* Center: headline */}
        <div className="col-span-12 md:col-span-6 order-1 md:order-2 text-center">
          <div className="eyebrow mb-6">The Analyst's Desk · Issue No. 1</div>
          <h2 className="font-serif text-5xl md:text-7xl lg:text-[5.5rem] leading-[0.98] tracking-tight rise">
            Research, <span className="italic">reimagined</span> for the modern investor.
          </h2>
          <p className="mt-8 max-w-xl mx-auto text-lg text-ink-soft leading-relaxed">
            Twenty modules. One considered workspace. Markets, financials, valuation,
            an AI copilot, portfolio intelligence — engineered with the calm of print
            and the speed of a trading floor.
          </p>
          <div className="mt-8 flex items-center justify-center gap-4">
            <Link to="/dashboard" className="bg-ink text-paper px-6 py-3 text-sm tracking-widest uppercase hover:bg-ink-soft transition-colors font-mono">
              Begin Research
            </Link>
            <a href="#preview" className="text-sm underline underline-offset-4 decoration-1 italic">
              See the terminal ↓
            </a>
          </div>
        </div>

        {/* Right: masthead image */}
        <div className="col-span-12 md:col-span-3 order-3">
          <img
            src={heroPaper}
            alt="Vintage financial newspaper"
            width={1600}
            height={1200}
            className="w-full h-64 md:h-full object-cover grayscale contrast-110"
          />
          <div className="mt-2 text-[11px] font-mono text-muted-foreground italic">
            Above: The morning tape, 14 May.
          </div>
        </div>
      </div>

      {/* Stat row */}
      <div className="mt-14 border-y border-ink py-2">
        <div className="grid grid-cols-2 md:grid-cols-5">
          <StatBlock k="Coverage" v="14,208" sub="Listed equities" />
          <StatBlock k="Data Feeds" v="42" sub="Global exchanges" />
          <StatBlock k="Latency" v="< 200ms" sub="Cached endpoints" />
          <StatBlock k="AI Models" v="6" sub="Reasoning + retrieval" />
          <StatBlock k="Users" v="18,400" sub="Analysts & investors" />
        </div>
      </div>
    </section>
  );
}

function Contents() {
  const modules: Array<[string, string, string, string, string]> = [
    ["I", "Dashboard", "Personal command center: watchlists, PnL, tape, alerts.", "12", "/dashboard"],
    ["II", "Company Profiles", "Filings, ownership, ratios and a decade of history.", "24", "/company/AAPL"],
    ["III", "Portfolio Manager", "Portfolio values, daily return logs, holdings, order forms.", "31", "/portfolio"],
    ["IV", "Screener Hub", "Interactive filtering using growth, capitalization, and trends.", "42", "/screener"],
    ["V", "AI Copilot Desk", "Ask vectors, query SEC papers, draft reports in seconds.", "55", "/copilot"],
    ["VI", "News Intelligence", "Signal stream with sentiment grades and impact filters.", "63", "/news"],
    ["VII", "Earnings calendars", "Calendars,consensus EPS estimates, call transcripts summary.", "71", "/earnings"],
    ["VIII", "Macroeconomics", "Federal funds target rates, CPI, GDP charts, treasury yield curve.", "78", "/economic"],
  ];
  return (
    <section id="research" className="border-t border-ink bg-paper-2/40">
      <div className="mx-auto max-w-[1400px] px-6 py-16">
        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-12 md:col-span-3">
            <div className="eyebrow mb-3">§ Contents</div>
            <h3 className="font-serif text-4xl leading-tight">The desk, in eight chapters.</h3>
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed font-sans">
              Every module reads like a page in the same book. No app-switching,
              no context loss — just one continuous line of research.
            </p>
          </div>
          <div className="col-span-12 md:col-span-9">
            <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-10">
              {modules.map(([n, title, desc, page, to]) => (
                <li key={n} className="grid grid-cols-[3rem_1fr] gap-4 py-5 border-b border-rule group">
                  <span className="font-serif italic text-2xl text-ink/60">{n}</span>
                  <div>
                    <div className="flex items-baseline justify-between gap-4">
                      <Link to={to} className="font-serif text-xl group-hover:italic hover:underline">{title}</Link>
                      <span className="font-mono text-[10px] tracking-widest uppercase text-muted-foreground">
                        p. {page}
                      </span>
                    </div>
                    <p className="text-sm text-ink-soft mt-1 leading-relaxed">{desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Terminal preview — the "show don't tell" section */
function TerminalPreview() {
  const quotes = useLiveQuotes();
  
  const rows = [
    ["AAPL",  "Apple Inc.",           "189.98",  "+1.24",  "+0.66%",  "2.91T",  "31.2"],
    ["MSFT",  "Microsoft Corp.",      "422.11",  "+3.08",  "+0.74%",  "3.14T",  "37.4"],
    ["NVDA",  "NVIDIA Corp.",         "924.79",  "+18.42", "+2.03%",  "2.28T",  "72.1"],
    ["GOOGL", "Alphabet Inc.",        "172.44",  "−0.61",  "−0.35%",  "2.13T",  "26.8"],
    ["AMZN",  "Amazon.com Inc.",      "184.72",  "+2.19",  "+1.20%",  "1.92T",  "51.6"],
    ["META",  "Meta Platforms",       "471.05",  "+6.83",  "+1.47%",  "1.20T",  "28.3"],
    ["BRK.B", "Berkshire Hathaway",   "406.20",  "−1.14",  "−0.28%",  "876B",   "9.4"],
    ["JPM",   "JPMorgan Chase",       "199.52",  "+0.87",  "+0.44%",  "573B",   "12.1"],
  ];

  return (
    <section id="preview" className="border-t border-ink">
      <div className="mx-auto max-w-[1400px] px-6 py-16">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="eyebrow mb-2">§ The Terminal</div>
            <h3 className="font-serif text-4xl md:text-5xl leading-tight max-w-2xl">
              A tape you can read. A workspace you can hear yourself think in.
            </h3>
          </div>
          <div className="hidden md:block text-right text-[11px] font-mono uppercase tracking-widest text-muted-foreground">
            Live · NYSE · Regular Session
          </div>
        </div>

        {/* Faux terminal */}
        <div className="border-2 border-ink bg-paper shadow-[8px_8px_0_0_var(--ink)]">
          {/* Tab bar */}
          <div className="flex items-center justify-between border-b border-ink px-4 py-2 bg-paper-2/60">
            <div className="flex gap-6 text-[11px] font-mono uppercase tracking-widest">
              <span className="border-b-2 border-ink pb-1">Watchlist</span>
              <span className="text-muted-foreground">Movers</span>
              <span className="text-muted-foreground">Earnings</span>
              <span className="text-muted-foreground">News</span>
              <span className="text-muted-foreground">Copilot</span>
            </div>
            <div className="font-mono text-[11px] text-muted-foreground">▲ 6  ▼ 2 · regular sessions</div>
          </div>

          <div className="grid grid-cols-12">
            {/* Table */}
            <div className="col-span-12 lg:col-span-8 border-r border-rule">
              <table className="w-full font-mono text-[13px]">
                <thead>
                  <tr className="text-[10px] uppercase tracking-widest text-muted-foreground border-b border-rule">
                    <th className="text-left px-4 py-3">Ticker</th>
                    <th className="text-left px-2 py-3">Name</th>
                    <th className="text-right px-2 py-3">Last</th>
                    <th className="text-right px-2 py-3">Chg</th>
                    <th className="text-right px-2 py-3">%</th>
                    <th className="text-right px-2 py-3">Mkt Cap</th>
                    <th className="text-right px-4 py-3">P/E</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const symbol = findSymbol(r[0]);
                    const currentPrice = symbol ? (quotes[r[0]]?.price || symbol.price) : parseFloat(r[2]);
                    const prevPrice = symbol ? symbol.prev : parseFloat(r[2]) * 0.98;
                    const change = currentPrice - prevPrice;
                    const changePct = (change / prevPrice) * 100;
                    const neg = changePct < 0;

                    return (
                      <tr key={r[0]} className="border-b border-rule/60 hover:bg-paper-2/50">
                        <td className="px-4 py-2.5 font-bold">
                          <Link to={`/company/${r[0]}`} className="hover:underline">
                            {r[0]}
                          </Link>
                        </td>
                        <td className="px-2 py-2.5 font-sans text-muted-foreground">{r[1]}</td>
                        <td className="px-2 py-2.5 text-right font-semibold">${fmtPrice(currentPrice)}</td>
                        <td className={`px-2 py-2.5 text-right ${neg ? "text-negative" : "text-positive"}`}>{fmtChg(change)}</td>
                        <td className={`px-2 py-2.5 text-right ${neg ? "text-negative" : "text-positive"}`}>{fmtPct(changePct)}</td>
                        <td className="px-2 py-2.5 text-right text-muted-foreground">{r[5]}</td>
                        <td className="px-4 py-2.5 text-right text-muted-foreground">{r[6]}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Copilot side panel */}
            <div className="col-span-12 lg:col-span-4 p-5 bg-paper-2/30">
              <div className="eyebrow mb-3">AI Copilot</div>
              <p className="font-serif italic text-sm leading-relaxed text-ink">
                “Summarise NVIDIA's Q1 vs. consensus, and flag the three assumptions
                most sensitive to gross margin.”
              </p>
              <div className="mt-4 rule pt-4 space-y-3 text-[13px] leading-relaxed text-ink-soft">
                <p>
                  <span className="font-semibold text-ink">Beat.</span> Revenue $26.0B vs. $24.6B est. (+5.7%);
                  data-center segment carried the print at $22.6B.
                </p>
                <p>
                  <span className="font-semibold text-ink">Guide.</span> Q2 midpoint $28.0B;
                  gross margin held at <span className="font-mono">78.4%</span> — above the model.
                </p>
                <p className="text-muted-foreground">
                  Sensitivity: <span className="font-mono text-ink">HBM3 supply</span>,
                  <span className="font-mono text-ink"> hyperscaler capex</span>,
                  <span className="font-mono text-ink"> China export scope</span>.
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-2 text-[10px] font-mono uppercase tracking-widest">
                {["10-Q", "Earnings call", "Consensus", "Ownership"].map((c) => (
                  <span key={c} className="border border-ink px-2 py-1">{c}</span>
                ))}
              </div>
              <div className="mt-5 border-t border-rule pt-3 flex items-center justify-between text-[11px] font-mono text-muted-foreground">
                <span>Sourced · 12 documents</span>
                <span>0.84s</span>
              </div>
            </div>
          </div>

          {/* Status bar */}
          <div className="border-t border-ink bg-ink text-paper px-4 py-2 flex items-center justify-between text-[11px] font-mono tracking-widest uppercase">
            <span>● Connected · streaming</span>
            <span className="hidden md:block">Session #A-1042 · Analyst mode</span>
            <span>v1.0.0-edition</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeatureEssay() {
  return (
    <section id="copilot" className="border-t border-ink bg-paper-2/40">
      <div className="mx-auto max-w-[1400px] px-6 py-20 grid grid-cols-12 gap-10">
        <div className="col-span-12 md:col-span-5">
          <img
            src={analyst}
            alt="Analyst at work"
            width={1200}
            height={1408}
            loading="lazy"
            className="w-full object-cover grayscale border border-ink"
          />
          <div className="mt-2 text-[11px] font-mono text-muted-foreground italic">
            Fig. 1 — The desk is where conviction is built.
          </div>
        </div>
        <div className="col-span-12 md:col-span-7">
          <div className="eyebrow mb-3">§ Feature · The Copilot</div>
          <h3 className="font-serif text-4xl md:text-5xl leading-tight">
            A research partner that reads every filing, and remembers.
          </h3>
          <div className="mt-8 columns-1 md:columns-2 gap-10 text-[15px] leading-[1.75] text-ink-soft">
            <p className="dropcap mb-4">
              InvestIQ's copilot is not a chatbot glued to a homepage. It sits inside
              your workspace, indexed against every 10-K, 10-Q, transcript, and
              press release across your coverage. Ask a question, and it returns
              cited paragraphs — not vibes.
            </p>
            <p className="mb-4">
              Under the hood: retrieval over a private vector index, reasoning
              across six models, and a strict citation contract. If it can't find
              the source, it says so. If the numbers don't reconcile, it flags
              them. The interface is deliberately quiet: one column, one cursor,
              one answer at a time.
            </p>
            <p className="mb-4">
              The copilot writes memos in your voice, drafts risk sections, and
              maintains a working thesis document for every position you hold —
              updated the moment a filing lands.
            </p>
            <p>
              It is, in short, the junior analyst you always wanted, on a desk
              that finally respects your attention.
            </p>
          </div>
          <div className="mt-8 grid grid-cols-3 gap-6 border-t border-ink pt-6">
            <div>
              <div className="font-serif text-3xl">98.2%</div>
              <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mt-1">Citation accuracy</div>
            </div>
            <div>
              <div className="font-serif text-3xl">4.1s</div>
              <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mt-1">Median memo draft</div>
            </div>
            <div>
              <div className="font-serif text-3xl">2M+</div>
              <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mt-1">Documents indexed</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  const tiers = [
    {
      name: "Reader",
      price: "$0",
      per: "forever",
      desc: "For the curious. Public equities, delayed data, one watchlist.",
      items: ["Delayed quotes · 15m", "1 watchlist · 25 tickers", "Basic charts & profiles", "Weekly market letter"],
      cta: "Open account",
    },
    {
      name: "Analyst",
      price: "$29",
      per: "per month",
      desc: "For the serious. Real-time data, full copilot, five portfolios.",
      items: ["Real-time US + EU + APAC", "AI copilot · unlimited", "10 screens · 5 portfolios", "Financial statements · GAAP+IFRS", "Report generator"],
      cta: "Begin subscription",
      featured: true,
    },
    {
      name: "Desk",
      price: "$99",
      per: "per seat / month",
      desc: "For small teams. Shared research, custom models, API access.",
      items: ["Everything in Analyst", "Team workspaces & memos", "Custom valuation models", "REST + WebSocket API", "Priority support"],
      cta: "Talk to sales",
    },
  ];
  return (
    <section id="pricing" className="border-t border-ink">
      <div className="mx-auto max-w-[1400px] px-6 py-20">
        <div className="text-center mb-14">
          <div className="eyebrow mb-3">§ Subscriptions</div>
          <h3 className="font-serif text-4xl md:text-5xl">Priced like a periodical. Built like a terminal.</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 border border-ink">
          {tiers.map((t) => (
            <div
              key={t.name}
              className={`p-8 border-b md:border-b-0 md:border-r border-ink last:border-r-0 flex flex-col ${
                t.featured ? "bg-ink text-paper" : ""
              }`}
            >
              <div className={`eyebrow ${t.featured ? "text-paper" : ""}`}>{t.name}</div>
              <div className="mt-6 flex items-baseline gap-2">
                <span className="font-serif text-5xl">{t.price}</span>
                <span className={`text-xs font-mono uppercase tracking-widest ${t.featured ? "text-paper/60" : "text-muted-foreground"}`}>
                  {t.per}
                </span>
              </div>
              <p className={`mt-4 font-serif italic text-sm ${t.featured ? "text-paper/80" : "text-ink-soft"}`}>{t.desc}</p>
              <ul className={`mt-6 space-y-2.5 text-sm border-t pt-5 ${t.featured ? "border-paper/20" : "border-rule"}`}>
                {t.items.map((i) => (
                  <li key={i} className="flex gap-3">
                    <span className={`font-mono text-xs mt-0.5 ${t.featured ? "text-paper/60" : "text-muted-foreground"}`}>§</span>
                    <span>{i}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/dashboard"
                className={`mt-8 text-center py-3 text-xs tracking-widest uppercase border transition-colors ${
                  t.featured
                    ? "border-paper bg-paper text-ink hover:bg-transparent hover:text-paper"
                    : "border-ink hover:bg-ink hover:text-paper"
                }`}
              >
                {t.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section id="access" className="border-t border-ink bg-ink text-paper">
      <div className="mx-auto max-w-[1400px] px-6 py-20 grid grid-cols-12 gap-8 items-end">
        <div className="col-span-12 md:col-span-8">
          <div className="text-[11px] font-mono uppercase tracking-widest text-paper/60 mb-3">§ Colophon</div>
          <h3 className="font-serif text-5xl md:text-6xl leading-[1.02]">
            The next issue of your investing life <span className="italic">arrives daily.</span>
          </h3>
        </div>
        <div className="col-span-12 md:col-span-4">
          <form className="flex flex-col gap-3" onSubmit={(e) => e.preventDefault()}>
            <label className="text-[11px] font-mono uppercase tracking-widest text-paper/60">Request access</label>
            <div className="flex border border-paper">
              <input
                type="email"
                placeholder="you@firm.com"
                className="flex-1 bg-transparent px-3 py-3 text-sm placeholder:text-paper/40 focus:outline-none"
              />
              <button className="px-5 text-xs tracking-widest uppercase bg-paper text-ink hover:bg-paper-2">
                Subscribe
              </button>
            </div>
            <p className="text-[11px] font-mono text-paper/50">
              No credit card. Cancel anytime. We do not sell data.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-ink bg-paper">
      <div className="mx-auto max-w-[1400px] px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 text-sm">
          <div className="col-span-2">
            <div className="font-serif text-2xl">InvestIQ<span className="italic"> AI</span></div>
            <p className="mt-3 text-xs text-muted-foreground max-w-xs leading-relaxed font-sans">
              A research desk for the modern investor. Founded 2026. Published from
              New York, London, and Singapore.
            </p>
          </div>
          {[
            ["Product", [["Dashboard", "/dashboard"], ["Charts", "/company/AAPL"], ["Copilot", "/copilot"], ["Screener", "/screener"], ["Portfolio", "/portfolio"]]],
            ["Company", [["About", "#"], ["Editorial", "#"], ["Careers", "#"], ["Press", "#"], ["Contact", "#"]]],
            ["Legal", [["Terms", "#"], ["Privacy", "#"], ["Disclosures", "#"], ["Data Sources", "#"]]],
          ].map(([title, links]) => (
            <div key={title as string}>
              <div className="eyebrow mb-3">{title as string}</div>
              <ul className="space-y-2 text-xs font-mono">
                {(links as [string, string][]).map(([l, to]) => (
                  <li key={l}>
                    <Link to={to} className="hover:underline hover:italic">{l}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-ink mt-10 pt-4 flex flex-col md:flex-row items-center justify-between gap-3 text-[11px] font-mono uppercase tracking-widest text-muted-foreground">
          <span>© 2026 InvestIQ AI, Inc. All rights reserved.</span>
          <span>Data delayed unless marked live · Not investment advice</span>
        </div>
      </div>
    </footer>
  );
}

function Landing() {
  return (
    <main className="bg-paper min-h-screen text-ink">
      <Masthead />
      <Ticker />
      <Hero />
      <Contents />
      <TerminalPreview />
      <FeatureEssay />
      <Pricing />
      <CTA />
      <Footer />
    </main>
  );
}
export default Landing;
