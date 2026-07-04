import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { AppShell } from "@/components/app-shell";
import { pctChange, fmtPrice, fmtPct, fmtChg } from "@/lib/market";
import { useLiveQuotes, useWatchlist } from "@/lib/use-market";
import { ArrowUpRight, Bell, FileText, Plus, Search, Sparkles } from "lucide-react";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — InvestIQ AI" },
      { name: "description", content: "Watchlist summary, recent activity, and quick actions across your research desk." },
      { property: "og:title", content: "Dashboard — InvestIQ AI" },
      { property: "og:description", content: "Your command center for the trading day." },
    ],
  }),
  component: DashboardPage,
});

const ACTIVITY: Array<{ time: string; kind: "note" | "alert" | "memo" | "trade"; text: string }> = [
  { time: "14:32", kind: "alert", text: "NVDA crossed above $920 · alert triggered" },
  { time: "13:58", kind: "memo",  text: "Copilot drafted Q1 memo · Meta Platforms" },
  { time: "12:44", kind: "note",  text: "Added note to AAPL thesis · services margin" },
  { time: "11:20", kind: "trade", text: "Marked MSFT · target raised to $460" },
  { time: "10:05", kind: "alert", text: "TSLA drawdown alert · −3% intraday" },
  { time: "09:31", kind: "note",  text: "Opened session · pre-market review" },
];

const QUICK_ACTIONS: Array<{ label: string; icon: typeof Sparkles; to: string; hint: string }> = [
  { label: "Ask Copilot",     icon: Sparkles, to: "/dashboard", hint: "Ctrl K" },
  { label: "New Screen",      icon: Search,   to: "/dashboard", hint: "N" },
  { label: "Add Symbol",      icon: Plus,     to: "/watchlist", hint: "A" },
  { label: "Draft Memo",      icon: FileText, to: "/dashboard", hint: "M" },
  { label: "Set Alert",       icon: Bell,     to: "/dashboard", hint: "L" },
];

function DashboardPage() {
  const { tickers } = useWatchlist();
  const quotes = useLiveQuotes();

  const summary = useMemo(() => {
    const list = tickers.map((t) => quotes[t]).filter(Boolean);
    if (list.length === 0) {
      return { avg: 0, up: 0, down: 0, top: null as any, bot: null as any, count: 0 };
    }
    const withPct = list.map((s) => ({ s, pct: pctChange(s.price, s.prev) }));
    const avg = withPct.reduce((a, b) => a + b.pct, 0) / withPct.length;
    const up = withPct.filter((x) => x.pct >= 0).length;
    const down = withPct.length - up;
    const top = [...withPct].sort((a, b) => b.pct - a.pct)[0];
    const bot = [...withPct].sort((a, b) => a.pct - b.pct)[0];
    return { avg, up, down, top, bot, count: list.length };
  }, [tickers, quotes]);

  const rows = tickers.map((t) => quotes[t]).filter(Boolean).slice(0, 6);

  return (
    <AppShell>
      {/* Masthead */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <div className="eyebrow mb-2">§ Dashboard · 14 May</div>
          <h1 className="font-serif text-4xl md:text-5xl leading-tight">
            Good afternoon. <span className="italic">The tape is open.</span>
          </h1>
        </div>
        <Link
          to="/watchlist"
          className="hidden md:inline-flex items-center gap-2 border border-ink px-4 py-2 text-xs tracking-widest uppercase hover:bg-ink hover:text-paper transition-colors"
        >
          Manage Watchlist <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Stat strip */}
      <div className="border-y border-ink grid grid-cols-2 md:grid-cols-5">
        <SummaryCell k="Symbols" v={String(summary.count)} sub="Tracked" />
        <SummaryCell
          k="Avg. Move"
          v={fmtPct(summary.avg)}
          tone={summary.avg >= 0 ? "pos" : "neg"}
          sub="Across watchlist"
        />
        <SummaryCell k="Advancers" v={String(summary.up)} tone="pos" sub={`${summary.up}/${summary.count || 0}`} />
        <SummaryCell k="Decliners" v={String(summary.down)} tone="neg" sub={`${summary.down}/${summary.count || 0}`} />
        <SummaryCell
          k="Session"
          v="Regular"
          sub="NYSE · 14:32 EDT"
        />
      </div>

      <div className="grid grid-cols-12 gap-6 mt-8">
        {/* Watchlist summary */}
        <section className="col-span-12 lg:col-span-8">
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="font-serif text-2xl">Watchlist · at a glance</h2>
            <Link to="/watchlist" className="text-xs font-mono uppercase tracking-widest hover:italic">
              View all →
            </Link>
          </div>

          {rows.length === 0 ? (
            <EmptyCard
              title="No symbols yet"
              body="Add tickers from the watchlist page to see live movement here."
              cta="Go to watchlist"
              to="/watchlist"
            />
          ) : (
            <div className="border-2 border-ink bg-card shadow-[6px_6px_0_0_var(--ink)]">
              <table className="w-full font-mono text-[13px]">
                <thead>
                  <tr className="text-[10px] uppercase tracking-widest text-muted-foreground border-b border-rule">
                    <th className="text-left px-4 py-3">Symbol</th>
                    <th className="text-left px-2 py-3">Name</th>
                    <th className="text-right px-2 py-3">Last</th>
                    <th className="text-right px-2 py-3">Chg</th>
                    <th className="text-right px-4 py-3">%</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const chg = r.price - r.prev;
                    const pct = pctChange(r.price, r.prev);
                    const neg = pct < 0;
                    return (
                      <tr key={r.ticker} className="border-b border-rule/60 last:border-b-0 hover:bg-paper-2/50">
                        <td className="px-4 py-3 font-semibold">{r.ticker}</td>
                        <td className="px-2 py-3 font-sans text-muted-foreground truncate max-w-[240px]">{r.name}</td>
                        <td className="px-2 py-3 text-right tabular-nums">{fmtPrice(r.price)}</td>
                        <td className={`px-2 py-3 text-right tabular-nums ${neg ? "text-negative" : "text-positive"}`}>
                          {fmtChg(chg)}
                        </td>
                        <td className={`px-4 py-3 text-right tabular-nums ${neg ? "text-negative" : "text-positive"}`}>
                          {fmtPct(pct)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Leaders/laggards pull-quote */}
          {summary.top && summary.bot && summary.top !== summary.bot && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <LeaderCard label="Session leader" ticker={summary.top.s.ticker} name={summary.top.s.name} pct={summary.top.pct} tone="pos" />
              <LeaderCard label="Session laggard" ticker={summary.bot.s.ticker} name={summary.bot.s.name} pct={summary.bot.pct} tone="neg" />
            </div>
          )}
        </section>

        {/* Right column */}
        <aside className="col-span-12 lg:col-span-4 space-y-6">
          {/* Quick actions */}
          <div className="border border-ink bg-paper-2/40">
            <div className="border-b border-ink px-4 py-2 eyebrow bg-paper-2/70">Quick Actions</div>
            <ul>
              {QUICK_ACTIONS.map(({ label, icon: Icon, to, hint }) => (
                <li key={label} className="border-b border-rule/60 last:border-b-0">
                  <Link
                    to={to}
                    className="flex items-center justify-between px-4 py-3 hover:bg-paper-2/70 group"
                  >
                    <span className="flex items-center gap-3 text-sm">
                      <Icon className="w-4 h-4" />
                      {label}
                    </span>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground border border-rule px-1.5 py-0.5">
                      {hint}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Recent activity */}
          <div className="border border-ink">
            <div className="border-b border-ink px-4 py-2 eyebrow bg-paper-2/70">Recent Activity</div>
            <ol className="relative">
              {ACTIVITY.map((a, i) => (
                <li key={i} className="flex gap-4 px-4 py-3 border-b border-rule/60 last:border-b-0">
                  <span className="font-mono text-[11px] text-muted-foreground pt-0.5 tabular-nums">{a.time}</span>
                  <div className="flex-1">
                    <span
                      className={`text-[10px] font-mono uppercase tracking-widest mr-2 px-1.5 py-0.5 border ${
                        a.kind === "alert"
                          ? "border-negative text-negative"
                          : a.kind === "trade"
                          ? "border-positive text-positive"
                          : "border-ink"
                      }`}
                    >
                      {a.kind}
                    </span>
                    <span className="text-sm">{a.text}</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Copilot prompt */}
          <div className="border-2 border-ink bg-ink text-paper p-5">
            <div className="text-[10px] font-mono uppercase tracking-widest text-paper/60">AI Copilot</div>
            <p className="font-serif italic text-lg mt-2 leading-snug">
              “Summarise today's watchlist in three sentences.”
            </p>
            <button className="mt-4 w-full bg-paper text-ink text-xs tracking-widest uppercase py-2.5 hover:bg-paper-2 transition-colors">
              Ask Copilot →
            </button>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}

/* ---------- pieces ---------- */

function SummaryCell({
  k, v, sub, tone,
}: { k: string; v: string; sub?: string; tone?: "pos" | "neg" }) {
  return (
    <div className="border-r border-rule last:border-r-0 px-5 py-4 first:pl-0">
      <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">{k}</div>
      <div
        className={`font-serif text-3xl mt-1 tabular-nums ${
          tone === "pos" ? "text-positive" : tone === "neg" ? "text-negative" : ""
        }`}
      >
        {v}
      </div>
      {sub && <div className="text-[11px] font-mono text-muted-foreground mt-0.5">{sub}</div>}
    </div>
  );
}

function EmptyCard({ title, body, cta, to }: { title: string; body: string; cta: string; to: string }) {
  return (
    <div className="border-2 border-dashed border-ink p-10 text-center">
      <h3 className="font-serif text-2xl">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{body}</p>
      <Link
        to={to}
        className="mt-5 inline-block border border-ink px-5 py-2 text-xs tracking-widest uppercase hover:bg-ink hover:text-paper transition-colors"
      >
        {cta}
      </Link>
    </div>
  );
}

function LeaderCard({
  label, ticker, name, pct, tone,
}: { label: string; ticker: string; name: string; pct: number; tone: "pos" | "neg" }) {
  return (
    <div className={`border border-ink p-5 ${tone === "pos" ? "bg-paper-2/40" : "bg-paper-2/40"}`}>
      <div className="eyebrow mb-1">{label}</div>
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <div className="font-serif text-3xl">{ticker}</div>
          <div className="text-sm text-muted-foreground truncate">{name}</div>
        </div>
        <div className={`font-mono text-2xl tabular-nums ${tone === "pos" ? "text-positive" : "text-negative"}`}>
          {fmtPct(pct)}
        </div>
      </div>
    </div>
  );
}
