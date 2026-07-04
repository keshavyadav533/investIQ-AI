import { useEffect, useState } from "react";
import { UNIVERSE, type Symbol } from "./market";

/** Client-only realtime feed. Starts from deterministic UNIVERSE snapshot so
 *  SSR HTML matches first client render; drifts prices every ~1.5s. */
export function useLiveQuotes(tickers?: string[]) {
  const [quotes, setQuotes] = useState<Record<string, Symbol>>(() => {
    const src = tickers
      ? UNIVERSE.filter((s) => tickers.includes(s.ticker))
      : UNIVERSE;
    return Object.fromEntries(src.map((s) => [s.ticker, s]));
  });

  useEffect(() => {
    const subset = tickers
      ? UNIVERSE.filter((s) => tickers.includes(s.ticker))
      : UNIVERSE;
    // Reset baseline when tickers change (also handles first client mount).
    setQuotes(Object.fromEntries(subset.map((s) => [s.ticker, s])));

    const id = setInterval(() => {
      setQuotes((cur) => {
        const next: Record<string, Symbol> = { ...cur };
        for (const t of Object.keys(next)) {
          const s = next[t];
          // Random-walk ±0.35%
          const drift = (Math.random() - 0.5) * 0.007;
          const newPrice = Math.max(0.01, s.price * (1 + drift));
          next[t] = { ...s, price: Number(newPrice.toFixed(2)) };
        }
        return next;
      });
    }, 1500);
    return () => clearInterval(id);
  }, [tickers?.join(",")]);

  return quotes;
}

const STORAGE_KEY = "investiq.watchlist.v1";
const DEFAULT_WATCHLIST = ["AAPL", "NVDA", "MSFT", "META", "TSLA", "AMZN"];

export function useWatchlist() {
  const [tickers, setTickers] = useState<string[]>(DEFAULT_WATCHLIST);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setTickers(JSON.parse(raw));
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tickers));
    } catch {
      // ignore
    }
  }, [tickers, hydrated]);

  return {
    tickers,
    add: (t: string) =>
      setTickers((cur) => (cur.includes(t) ? cur : [...cur, t])),
    remove: (t: string) => setTickers((cur) => cur.filter((x) => x !== t)),
    has: (t: string) => tickers.includes(t),
    clear: () => setTickers([]),
  };
}

// User Session & Role Clearance Manager (Guest, Registered, Premium, Admin)
const SESSION_KEY = "investiq.session.v1";
const RECENT_VIEWED_KEY = "investiq.recent.v1";
const SAVED_SCREENERS_KEY = "investiq.saved_screeners.v1";

export type UserRole = "Guest" | "Registered" | "Premium" | "Admin";
export type UserSession = {
  name: string;
  email: string;
  isLoggedIn: boolean;
};

export function useSession() {
  const [role, setRole] = useState<UserRole>("Registered"); // Default role
  const [session, setSession] = useState<UserSession>({
    name: "Keshav (Lead Analyst)",
    email: "keshav@firm.com",
    isLoggedIn: true,
  });
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(["AAPL", "NVDA", "MSFT"]);
  const [savedScreeners, setSavedScreeners] = useState<string[]>(["High Growth Technology", "Deep Value Stocks"]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const rawRole = localStorage.getItem(SESSION_KEY + ".role");
      if (rawRole) setRole(JSON.parse(rawRole));

      const rawSession = localStorage.getItem(SESSION_KEY + ".session");
      if (rawSession) setSession(JSON.parse(rawSession));

      const rawRecent = localStorage.getItem(RECENT_VIEWED_KEY);
      if (rawRecent) setRecentlyViewed(JSON.parse(rawRecent));

      const rawScreeners = localStorage.getItem(SAVED_SCREENERS_KEY);
      if (rawScreeners) setSavedScreeners(JSON.parse(rawScreeners));
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  const changeRole = (r: UserRole) => {
    setRole(r);
    if (r === "Guest") {
      setSession({ name: "", email: "", isLoggedIn: false });
    } else {
      setSession({ name: "Keshav (Lead Analyst)", email: "keshav@firm.com", isLoggedIn: true });
    }
    try {
      localStorage.setItem(SESSION_KEY + ".role", JSON.stringify(r));
      if (r === "Guest") {
        localStorage.setItem(SESSION_KEY + ".session", JSON.stringify({ name: "", email: "", isLoggedIn: false }));
      } else {
        localStorage.setItem(SESSION_KEY + ".session", JSON.stringify({ name: "Keshav (Lead Analyst)", email: "keshav@firm.com", isLoggedIn: true }));
      }
    } catch {
      // ignore
    }
  };

  const loginUser = (email: string, pass: string, isMfa?: boolean) => {
    const updated = {
      name: "Keshav (Lead Analyst)",
      email,
      isLoggedIn: true,
    };
    setSession(updated);
    setRole("Registered");
    try {
      localStorage.setItem(SESSION_KEY + ".role", JSON.stringify("Registered"));
      localStorage.setItem(SESSION_KEY + ".session", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const logoutUser = () => {
    setSession({ name: "", email: "", isLoggedIn: false });
    setRole("Guest");
    try {
      localStorage.setItem(SESSION_KEY + ".role", JSON.stringify("Guest"));
      localStorage.setItem(SESSION_KEY + ".session", JSON.stringify({ name: "", email: "", isLoggedIn: false }));
    } catch {
      // ignore
    }
  };

  const addRecentTicker = (ticker: string) => {
    setRecentlyViewed((cur) => {
      const next = [ticker, ...cur.filter((x) => x !== ticker)].slice(0, 5);
      try {
        localStorage.setItem(RECENT_VIEWED_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const saveScreenerPreset = (name: string) => {
    setSavedScreeners((cur) => {
      if (cur.includes(name)) return cur;
      const next = [...cur, name];
      try {
        localStorage.setItem(SAVED_SCREENERS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  return {
    role,
    session,
    recentlyViewed,
    savedScreeners,
    changeRole,
    loginUser,
    logoutUser,
    addRecentTicker,
    saveScreenerPreset,
    hydrated,
  };
}

// Portfolio Manager state hook
const PORTFOLIO_KEY = "investiq.portfolio.v1";
export type Holding = {
  ticker: string;
  shares: number;
  costBasis: number;
};
export type Transaction = {
  id: string;
  ticker: string;
  type: "Buy" | "Sell";
  shares: number;
  price: number;
  date: string;
};
export type PortfolioState = {
  cash: number;
  holdings: Holding[];
  transactions: Transaction[];
};

const DEFAULT_PORTFOLIO: PortfolioState = {
  cash: 100000,
  holdings: [
    { ticker: "AAPL", shares: 100, costBasis: 175.5 },
    { ticker: "NVDA", shares: 50, costBasis: 820.0 },
    { ticker: "MSFT", shares: 40, costBasis: 405.2 },
  ],
  transactions: [
    { id: "tx-1", ticker: "AAPL", type: "Buy", shares: 100, price: 175.5, date: "May 10, 2026" },
    { id: "tx-2", ticker: "NVDA", type: "Buy", shares: 50, price: 820.0, date: "May 11, 2026" },
    { id: "tx-3", ticker: "MSFT", type: "Buy", shares: 40, price: 405.2, date: "May 12, 2026" },
  ],
};

export function usePortfolio() {
  const [state, setState] = useState<PortfolioState>(DEFAULT_PORTFOLIO);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PORTFOLIO_KEY);
      if (raw) setState(JSON.parse(raw));
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(PORTFOLIO_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state, hydrated]);

  const executeTrade = (ticker: string, type: "Buy" | "Sell", shares: number, price: number) => {
    setState((cur) => {
      const totalCost = shares * price;
      if (type === "Buy" && cur.cash < totalCost) {
        alert("Insufficient capital resources.");
        return cur;
      }

      let nextCash = cur.cash;
      let nextHoldings = [...cur.holdings];

      const holdingIndex = nextHoldings.findIndex((h) => h.ticker === ticker);

      if (type === "Buy") {
        nextCash -= totalCost;
        if (holdingIndex >= 0) {
          const prev = nextHoldings[holdingIndex];
          const newShares = prev.shares + shares;
          const newBasis = ((prev.shares * prev.costBasis) + totalCost) / newShares;
          nextHoldings[holdingIndex] = { ticker, shares: newShares, costBasis: Number(newBasis.toFixed(2)) };
        } else {
          nextHoldings.push({ ticker, shares, costBasis: price });
        }
      } else {
        if (holdingIndex < 0 || nextHoldings[holdingIndex].shares < shares) {
          alert("Insufficient shares to cover sell order.");
          return cur;
        }
        nextCash += totalCost;
        const prev = nextHoldings[holdingIndex];
        const remainingShares = prev.shares - shares;
        if (remainingShares === 0) {
          nextHoldings = nextHoldings.filter((h) => h.ticker !== ticker);
        } else {
          nextHoldings[holdingIndex] = { ...prev, shares: remainingShares };
        }
      }

      const tx: Transaction = {
        id: `tx-${Date.now()}`,
        ticker,
        type,
        shares,
        price,
        date: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
      };

      return {
        cash: Number(nextCash.toFixed(2)),
        holdings: nextHoldings,
        transactions: [tx, ...cur.transactions],
      };
    });
  };

  const clearPortfolio = () => {
    setState({ cash: 100000, holdings: [], transactions: [] });
  };

  return {
    portfolio: state,
    executeTrade,
    clearPortfolio,
  };
}

// Alert Thresholds Hook
const ALERTS_KEY = "investiq.alerts.v1";
export type Alert = {
  id: string;
  ticker: string;
  type: "above" | "below";
  targetPrice: number;
  triggered: boolean;
  date: string;
};

export function useAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(ALERTS_KEY);
      if (raw) setAlerts(JSON.parse(raw));
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
    } catch {
      // ignore
    }
  }, [alerts, hydrated]);

  const addAlert = (ticker: string, type: "above" | "below", targetPrice: number) => {
    const newAlert: Alert = {
      id: `alert-${Date.now()}`,
      ticker,
      type,
      targetPrice,
      triggered: false,
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
    };
    setAlerts((cur) => [newAlert, ...cur]);
  };

  const removeAlert = (id: string) => {
    setAlerts((cur) => cur.filter((a) => a.id !== id));
  };

  const markTriggered = (id: string) => {
    setAlerts((cur) =>
      cur.map((a) => (a.id === id ? { ...a, triggered: true } : a))
    );
  };

  return {
    alerts,
    addAlert,
    removeAlert,
    markTriggered,
  };
}
