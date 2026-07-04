import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { useLiveQuotes, useAlerts, useSession } from "@/lib/use-market";
import { CommandSearch } from "./command-search";
import { Toaster, toast } from "sonner";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { 
  Menu, Search, Bell, Shield, ShieldCheck, 
  Terminal, BarChart2, Briefcase, Sparkles, 
  Newspaper, Calendar, Landmark, Settings,
  Lock, KeyRound, HelpCircle, LogOut, LogIn, User
} from "lucide-react";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);

  const { role, changeRole, session, logoutUser } = useSession();
  const { alerts, markTriggered } = useAlerts();
  const quotes = useLiveQuotes();

  // Watch for active alert thresholds
  useEffect(() => {
    alerts.forEach((alert) => {
      if (alert.triggered) return;
      const quote = quotes[alert.ticker];
      if (!quote) return;

      let crossed = false;
      if (alert.type === "above" && quote.price >= alert.targetPrice) {
        crossed = true;
      } else if (alert.type === "below" && quote.price <= alert.targetPrice) {
        crossed = true;
      }

      if (crossed) {
        markTriggered(alert.id);
        toast.error(`ALERT TRIGGERED: ${alert.ticker} crossed ${alert.type} ${alert.targetPrice}! Current price is $${quote.price}`, {
          duration: 6000,
          description: `Logged in terminal activity feed.`,
        });
      }
    });
  }, [quotes, alerts]);

  // Bind Ctrl+K and keys
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const nav = [
    { to: "/dashboard", label: "Dashboard", icon: Terminal },
    { to: "/watchlist", label: "Watchlist", icon: BarChart2 },
    { to: "/portfolio", label: "Portfolio", icon: Briefcase },
    { to: "/screener", label: "Screener", icon: Settings },
    { to: "/copilot", label: "AI Copilot", icon: Sparkles },
    { to: "/news", label: "News", icon: Newspaper },
    { to: "/earnings", label: "Earnings", icon: Calendar },
    { to: "/economic", label: "Macro", icon: Landmark },
    { to: "/compare", label: "Compare", icon: HelpCircle },
    { to: "/dividend", label: "Dividends", icon: Landmark },
    { to: "/insider", label: "Insiders", icon: Shield },
    { to: "/admin", label: "Admin Panel", icon: Settings, adminOnly: true },
  ] as const;

  // Role Gate Evaluation
  const isGuestProtected = ["/portfolio", "/watchlist", "/copilot", "/screener", "/economic", "/earnings", "/compare", "/dividend", "/insider", "/admin"].includes(pathname);
  const isAdminProtected = pathname === "/admin";

  const isRestricted = (role === "Guest" && isGuestProtected) || (role !== "Admin" && isAdminProtected);

  const triggeredAlertsCount = alerts.filter(a => a.triggered).length;

  return (
    <div className={`min-h-screen transition-colors duration-300 ${role === "Admin" ? "bg-[#efece4] text-ink" : "bg-paper text-ink"}`}>
      <Toaster position="top-right" theme={role === "Admin" ? "dark" : "light"} />
      <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />

      <header className="border-b border-ink sticky top-0 z-40 bg-inherit/95 backdrop-blur-xs">
        <div className="mx-auto max-w-[1500px] px-4 md:px-6">
          {/* Top Metadata Strip */}
          <div className="flex items-center justify-between py-2 text-[10px] font-mono uppercase tracking-widest text-ink/75 border-b border-ink/30">
            <span className="flex items-center gap-1.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-positive opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-positive"></span>
              </span>
              InvestIQ Terminal v1.1
            </span>

            <span className="hidden md:inline">
              Session #A-1042 · Live feed active
            </span>

            {/* Role Simulation Selector */}
            <div className="flex items-center gap-2">
              <span className="text-ink/60">ROLE SIMULATOR:</span>
              <select
                value={role}
                onChange={(e) => {
                  const nextRole = e.target.value as any;
                  changeRole(nextRole);
                  toast.success(`Switched simulation role to ${nextRole}.`, { position: "bottom-center" });
                }}
                className="bg-transparent border border-ink text-[9px] font-mono tracking-widest uppercase py-0.5 px-1 outline-none cursor-pointer"
              >
                <option value="Guest">Guest Role</option>
                <option value="Registered">Registered User</option>
                <option value="Premium">Premium Simulation</option>
                <option value="Admin">Administrator Desk</option>
              </select>
            </div>
          </div>

          {/* Masthead Branding Section */}
          <div className="flex items-center justify-between pt-4 pb-3">
            <Link to="/" className="font-serif text-2xl md:text-3xl leading-none">
              InvestIQ<span className="italic font-normal"> AI</span>
            </Link>

            <div className="flex items-center gap-3">
              {/* Search Shortcut */}
              <button 
                onClick={() => setSearchOpen(true)}
                className="hidden md:flex items-center gap-2 border border-ink/40 px-3 py-1.5 text-xs font-mono bg-paper-2/40 hover:border-ink hover:bg-paper-2/70 transition-all text-muted-foreground hover:text-ink cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search terminal</span>
                <span className="text-[9px] border border-ink/20 px-1 py-0.5 ml-2">⌘K</span>
              </button>

              {/* Alerts popover */}
              <div className="relative">
                <button 
                  onClick={() => setAlertsOpen(!alertsOpen)}
                  className={`p-2 border relative transition-colors ${
                    alertsOpen ? "bg-ink text-paper border-ink" : "border-ink/40 hover:border-ink"
                  }`}
                  aria-label="Target alerts"
                >
                  <Bell className="w-4 h-4" />
                  {triggeredAlertsCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-negative text-paper text-[8px] font-mono font-bold w-4 h-4 rounded-full flex items-center justify-center border border-paper animate-bounce">
                      {triggeredAlertsCount}
                    </span>
                  )}
                </button>

                {alertsOpen && (
                  <div className="absolute right-0 mt-2 w-72 border-2 border-ink bg-paper shadow-[5px_5px_0_0_var(--ink)] text-left z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="border-b border-ink px-3 py-2 eyebrow bg-paper-2/60 flex items-center justify-between">
                      <span>Triggered Alerts</span>
                      <button onClick={() => setAlertsOpen(false)} className="text-[10px] underline">Close</button>
                    </div>
                    <ul className="max-h-60 overflow-y-auto divide-y divide-rule font-mono text-xs">
                      {alerts.length === 0 ? (
                        <li className="p-4 italic text-muted-foreground font-sans">No alerts configured yet.</li>
                      ) : (
                        alerts.map((a) => (
                          <li key={a.id} className={`p-3 ${a.triggered ? "bg-negative/5" : ""}`}>
                            <div className="flex justify-between font-bold">
                              <span>{a.ticker}</span>
                              <span className={a.triggered ? "text-negative animate-pulse" : "text-muted-foreground"}>
                                {a.triggered ? "● TRIGGERED" : "● PENDING"}
                              </span>
                            </div>
                            <div className="text-[10px] text-muted-foreground mt-0.5">
                              Crossed {a.type} ${a.targetPrice} on {a.date}
                            </div>
                          </li>
                        ))
                      )}
                    </ul>
                  </div>
                )}
              </div>

              {/* Login/Logout Button */}
              {session.isLoggedIn ? (
                <button
                  onClick={() => {
                    logoutUser();
                    navigate({ to: "/" });
                    toast.info("Logged out successfully.");
                  }}
                  className="hidden md:flex items-center gap-1.5 border border-ink px-3 py-1.5 text-xs font-mono tracking-widest uppercase hover:bg-ink hover:text-paper transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" /> Log Out
                </button>
              ) : (
                <Link
                  to="/auth"
                  className="hidden md:flex items-center gap-1.5 border border-ink px-3 py-1.5 text-xs font-mono tracking-widest uppercase hover:bg-ink hover:text-paper transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5" /> Log In
                </Link>
              )}

              {/* Mobile Drawer menu */}
              <Sheet>
                <SheetTrigger asChild>
                  <button className="md:hidden p-2 border border-ink/40 hover:border-ink">
                    <Menu className="w-4 h-4" />
                  </button>
                </SheetTrigger>
                <SheetContent side="right" className="bg-paper border-l-2 border-ink p-6 font-mono text-sm overflow-y-auto">
                  <SheetHeader>
                    <SheetTitle className="font-serif text-xl border-b border-ink pb-3 text-left">
                      InvestIQ <span className="italic">AI</span>
                    </SheetTitle>
                  </SheetHeader>
                  
                  {session.isLoggedIn && (
                    <div className="text-xs font-mono text-muted-foreground p-3 border border-rule/60 my-3 flex items-center gap-2 bg-paper-2/20">
                      <User className="w-4 h-4 text-ink" />
                      <div>
                        <div className="font-bold text-ink">{session.name}</div>
                        <div className="text-[9px]">{session.email}</div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2 border border-ink/30 p-3 mt-2 bg-paper-2/40">
                    <Search className="w-4 h-4 text-muted-foreground" />
                    <button 
                      onClick={() => {
                        setSearchOpen(true);
                      }} 
                      className="w-full text-left text-xs text-muted-foreground"
                    >
                      Press to search terminal...
                    </button>
                  </div>

                  <nav className="flex flex-col gap-2 mt-6">
                    {nav.map((n) => {
                      const Icon = n.icon;
                      const active = pathname === n.to;
                      if (n.adminOnly && role !== "Admin") return null;

                      return (
                        <Link
                          key={n.to}
                          to={n.to}
                          className={`flex items-center gap-3 px-4 py-3 border text-xs tracking-widest uppercase transition-colors ${
                            active
                              ? "bg-ink text-paper border-ink"
                              : "border-transparent hover:border-ink"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          {n.label}
                        </Link>
                      );
                    })}
                  </nav>

                  <div className="border-t border-rule mt-6 pt-6">
                    {session.isLoggedIn ? (
                      <button
                        onClick={() => {
                          logoutUser();
                          navigate({ to: "/" });
                        }}
                        className="w-full py-3 border border-ink hover:bg-ink hover:text-paper font-mono text-xs uppercase"
                      >
                        Log Out
                      </button>
                    ) : (
                      <Link
                        to="/auth"
                        className="block text-center w-full py-3 border border-ink hover:bg-ink hover:text-paper font-mono text-xs uppercase"
                      >
                        Log In
                      </Link>
                    )}
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>

          <div className="border-t-[3px] border-double border-ink" />

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 py-2 overflow-x-auto no-scrollbar">
            {nav.map((n) => {
              const active = pathname === n.to;
              if (n.adminOnly && role !== "Admin") return null;

              return (
                <Link
                  key={n.to}
                  to={n.to}
                  className={`px-3 py-1.5 text-[10px] tracking-wider uppercase border transition-colors ${
                    active
                      ? "bg-ink text-paper border-ink font-semibold"
                      : "border-transparent text-ink/75 hover:text-ink hover:border-ink"
                  }`}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main viewport */}
      <main className="mx-auto max-w-[1500px] px-4 md:px-6 py-6 md:py-8 animate-in fade-in duration-300">
        {isRestricted ? (
          /* Lock Screen Panel */
          <div className="flex flex-col items-center justify-center py-20 px-4 text-center max-w-md mx-auto">
            <div className="border-2 border-ink p-8 bg-paper shadow-[6px_6px_0_0_var(--ink)] w-full">
              <div className="flex justify-center mb-4">
                <div className="p-4 border-2 border-ink rounded-full bg-paper-2/45">
                  {role === "Guest" ? <Lock className="w-8 h-8 text-negative" /> : <KeyRound className="w-8 h-8 text-negative" />}
                </div>
              </div>
              <h2 className="font-serif text-2xl text-ink">Access Restricted</h2>
              
              {role === "Guest" ? (
                <>
                  <p className="text-xs font-mono text-muted-foreground mt-3 leading-relaxed">
                    This module requires standard Analyst clearance credentials. Guests are limited to stock tickers and public news listings.
                  </p>
                  <Link 
                    to="/auth" 
                    className="mt-6 inline-block w-full bg-ink text-paper text-xs uppercase font-mono tracking-wider py-3 hover:bg-ink-soft transition-colors"
                  >
                    Authenticate Analyst Profile
                  </Link>
                </>
              ) : (
                <>
                  <p className="text-xs font-mono text-muted-foreground mt-3 leading-relaxed">
                    Access Denied. Administrator Clearance is required to inspect this control panel.
                  </p>
                  <button 
                    onClick={() => changeRole("Admin")}
                    className="mt-6 inline-block w-full bg-ink text-paper text-xs uppercase font-mono tracking-wider py-3 hover:bg-ink-soft transition-colors"
                  >
                    Simulate Admin Clearance
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          children
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-ink bg-paper-2/30 mt-16 py-8">
        <div className="mx-auto max-w-[1500px] px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono text-muted-foreground">
          <span>© 2026 InvestIQ AI. Institutional-Grade Investment Research.</span>
          <div className="flex gap-6">
            <Link to="/" className="hover:text-ink">Terms of research</Link>
            <a href="#privacy" className="hover:text-ink">Data disclosure</a>
            <a href="#contact" className="hover:text-ink">Analyst dispatch</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
export default AppShell;
