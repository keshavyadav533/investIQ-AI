// High-fidelity market data universe and programmatically generated financial statements,
// historical price metrics, earnings data, insider trading logs, and news intelligence.

export type Symbol = {
  ticker: string;
  name: string;
  sector: string;
  price: number;    // last
  prev: number;     // previous close
  mcap: string;
  pe: number;
};

export const UNIVERSE: Symbol[] = [
  { ticker: "AAPL",  name: "Apple Inc.",              sector: "Technology",     price: 189.98, prev: 187.74, mcap: "2.91T", pe: 31.2 },
  { ticker: "MSFT",  name: "Microsoft Corp.",         sector: "Technology",     price: 422.11, prev: 419.03, mcap: "3.14T", pe: 37.4 },
  { ticker: "NVDA",  name: "NVIDIA Corp.",            sector: "Semiconductors", price: 924.79, prev: 906.37, mcap: "2.28T", pe: 72.1 },
  { ticker: "GOOGL", name: "Alphabet Inc.",           sector: "Communication",  price: 172.44, prev: 173.05, mcap: "2.13T", pe: 26.8 },
  { ticker: "AMZN",  name: "Amazon.com Inc.",         sector: "Consumer Disc.", price: 184.72, prev: 182.53, mcap: "1.92T", pe: 51.6 },
  { ticker: "META",  name: "Meta Platforms",          sector: "Communication",  price: 471.05, prev: 464.22, mcap: "1.20T", pe: 28.3 },
  { ticker: "BRK.B", name: "Berkshire Hathaway",      sector: "Financials",     price: 406.20, prev: 407.34, mcap: "876B",  pe: 9.4 },
  { ticker: "JPM",   name: "JPMorgan Chase",          sector: "Financials",     price: 199.52, prev: 198.65, mcap: "573B",  pe: 12.1 },
  { ticker: "TSLA",  name: "Tesla Inc.",              sector: "Consumer Disc.", price: 177.55, prev: 181.42, mcap: "565B",  pe: 44.7 },
  { ticker: "V",     name: "Visa Inc.",               sector: "Financials",     price: 273.10, prev: 271.88, mcap: "555B",  pe: 30.2 },
  { ticker: "UNH",   name: "UnitedHealth Group",      sector: "Healthcare",     price: 496.71, prev: 494.02, mcap: "459B",  pe: 21.9 },
  { ticker: "XOM",   name: "Exxon Mobil",             sector: "Energy",         price: 116.34, prev: 117.10, mcap: "460B",  pe: 13.6 },
  { ticker: "LLY",   name: "Eli Lilly & Co.",         sector: "Healthcare",     price: 771.42, prev: 762.11, mcap: "733B",  pe: 128.4 },
  { ticker: "AVGO",  name: "Broadcom Inc.",           sector: "Semiconductors", price: 1382.11, prev: 1360.08, mcap: "641B", pe: 66.0 },
  { ticker: "COST",  name: "Costco Wholesale",        sector: "Consumer Stap.", price: 812.44, prev: 808.30, mcap: "360B",  pe: 51.8 },
  { ticker: "NFLX",  name: "Netflix Inc.",            sector: "Communication",  price: 636.90, prev: 630.75, mcap: "273B",  pe: 44.1 },
  { ticker: "AMD",   name: "Advanced Micro Devices",  sector: "Semiconductors", price: 165.34, prev: 168.92, mcap: "267B",  pe: 236.2 },
  { ticker: "CRM",   name: "Salesforce Inc.",         sector: "Technology",     price: 279.20, prev: 277.63, mcap: "272B",  pe: 74.5 },
  { ticker: "KO",    name: "Coca-Cola Co.",           sector: "Consumer Stap.", price: 63.42,  prev: 63.20,  mcap: "273B",  pe: 25.9 },
  { ticker: "DIS",   name: "Walt Disney Co.",         sector: "Communication",  price: 105.63, prev: 107.11, mcap: "192B",  pe: 71.0 },
];

export const findSymbol = (t: string) => UNIVERSE.find((s) => s.ticker === t);

export const pctChange = (price: number, prev: number) => ((price - prev) / prev) * 100;

export const fmtPrice = (p: number) =>
  p.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const fmtPct = (p: number) => {
  const sign = p >= 0 ? "+" : "−";
  return `${sign}${Math.abs(p).toFixed(2)}%`;
};

export const fmtChg = (c: number) => {
  const sign = c >= 0 ? "+" : "−";
  return `${sign}${Math.abs(c).toFixed(2)}`;
};

// Programmatic stable mock data generators based on Ticker names for type safety and performance.

export type HistoricalBar = {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  ma50?: number;
  ma200?: number;
};

// Generates 30 days of realistic daily OHLC price bars
export function getHistoricalPrices(ticker: string): HistoricalBar[] {
  const symbol = findSymbol(ticker);
  if (!symbol) return [];

  const basePrice = symbol.price;
  const bars: HistoricalBar[] = [];
  const count = 30;

  // Let's create a deterministic seed from the ticker name
  let seed = 0;
  for (let i = 0; i < ticker.length; i++) {
    seed += ticker.charCodeAt(i);
  }

  function randomWithSeed() {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  }

  let current = basePrice * 0.95; // start lower
  const dateBase = new Date(2026, 5, 4); // June 4th 2026

  for (let i = 0; i < count; i++) {
    const dateObj = new Date(dateBase);
    dateObj.setDate(dateBase.getDate() - (count - i));
    
    // Skip weekends
    const day = dateObj.getDay();
    if (day === 0 || day === 6) continue;

    const dateStr = dateObj.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

    const drift = (randomWithSeed() - 0.48) * 0.02; // general drift up
    const change = current * drift;
    const open = Number((current).toFixed(2));
    const close = Number((current + change).toFixed(2));
    const volatility = current * 0.015 * (1 + randomWithSeed());
    const high = Number((Math.max(open, close) + volatility * randomWithSeed()).toFixed(2));
    const low = Number((Math.min(open, close) - volatility * randomWithSeed()).toFixed(2));
    const volume = Math.floor(1000000 + randomWithSeed() * 9000000);

    bars.push({
      date: dateStr,
      open,
      high,
      low,
      close,
      volume,
    });
    
    current = close;
  }

  // Calculate Moving Averages (MA 5 and MA 10 as proxies for institutional view)
  for (let i = 0; i < bars.length; i++) {
    if (i >= 5) {
      const sum = bars.slice(i - 5, i + 1).reduce((acc, b) => acc + b.close, 0);
      bars[i].ma50 = Number((sum / 6).toFixed(2));
    } else {
      bars[i].ma50 = bars[i].close;
    }
    if (i >= 12) {
      const sum = bars.slice(i - 12, i + 1).reduce((acc, b) => acc + b.close, 0);
      bars[i].ma200 = Number((sum / 13).toFixed(2));
    } else {
      bars[i].ma200 = bars[i].close * 0.98;
    }
  }

  return bars;
}

export type FinancialStatement = {
  year: number;
  revenue: number;
  costOfGoods: number;
  grossProfit: number;
  operatingExpenses: number;
  operatingIncome: number;
  netIncome: number;
  eps: number;
  assets: number;
  cash: number;
  debt: number;
  liabilities: number;
  equity: number;
  operatingCash: number;
  capEx: number;
  freeCashFlow: number;
};

// Generates 3 years of detailed financial statements
export function getFinancialStatements(ticker: string): FinancialStatement[] {
  const symbol = findSymbol(ticker);
  if (!symbol) return [];

  // Parse MCAP to number in billions
  let mcapBillions = 100;
  if (symbol.mcap.endsWith("T")) {
    mcapBillions = parseFloat(symbol.mcap) * 1000;
  } else if (symbol.mcap.endsWith("B")) {
    mcapBillions = parseFloat(symbol.mcap);
  }

  const pe = symbol.pe || 25;
  const estimatedNetIncome = mcapBillions / pe; // Net Income in Billions

  // Sector margin rules
  let margin = 0.15;
  if (symbol.sector === "Technology") margin = 0.22;
  else if (symbol.sector === "Semiconductors") margin = 0.32;
  else if (symbol.sector === "Consumer Stap.") margin = 0.06;
  else if (symbol.sector === "Financials") margin = 0.18;
  else if (symbol.sector === "Energy") margin = 0.08;

  const estimatedRev = estimatedNetIncome / margin;

  const statements: FinancialStatement[] = [];
  const years = [2023, 2024, 2025];

  years.forEach((yr, idx) => {
    // Growth multiplier: 2023: 0.85, 2024: 0.92, 2025: 1.0
    const mult = yr === 2023 ? 0.82 : yr === 2024 ? 0.90 : 1.0;
    const rev = estimatedRev * mult;
    const netInc = estimatedNetIncome * mult * (1 + (idx * 0.02));
    const grossP = rev * (margin + 0.2); // gross margin
    const cogs = rev - grossP;
    const opInc = netInc * 1.35;
    const opex = grossP - opInc;

    // Balance Sheet items
    const cash = mcapBillions * 0.08 * mult;
    const debt = mcapBillions * 0.12 * mult;
    const assets = mcapBillions * 0.45 * mult;
    const liabilities = assets * 0.55;
    const equity = assets - liabilities;

    // Cash flow
    const opCash = netInc * 1.25;
    const capEx = opCash * 0.38;
    const fcf = opCash - capEx;

    statements.push({
      year: yr,
      revenue: Number(rev.toFixed(2)),
      costOfGoods: Number(cogs.toFixed(2)),
      grossProfit: Number(grossP.toFixed(2)),
      operatingExpenses: Number(opex.toFixed(2)),
      operatingIncome: Number(opInc.toFixed(2)),
      netIncome: Number(netInc.toFixed(2)),
      eps: Number((netInc * 10 / (symbol.price * 0.1)).toFixed(2)), // proxy
      assets: Number(assets.toFixed(2)),
      cash: Number(cash.toFixed(2)),
      debt: Number(debt.toFixed(2)),
      liabilities: Number(liabilities.toFixed(2)),
      equity: Number(equity.toFixed(2)),
      operatingCash: Number(opCash.toFixed(2)),
      capEx: Number(capEx.toFixed(2)),
      freeCashFlow: Number(fcf.toFixed(2)),
    });
  });

  return statements;
}

export type InsiderTrade = {
  id: string;
  name: string;
  title: string;
  type: "Buy" | "Sell";
  shares: number;
  price: number;
  date: string;
  value: number;
};

// Generates simulated insider trading activity
export function getInsiderTrading(ticker: string): InsiderTrade[] {
  const symbol = findSymbol(ticker);
  if (!symbol) return [];

  const basePrice = symbol.price;
  const list: InsiderTrade[] = [];
  const execs = [
    { name: "Sarah Jenkins", title: "Chief Financial Officer" },
    { name: "Michael Vance", title: "Chief Executive Officer" },
    { name: "Diana Prince", title: "Chief Operating Officer" },
    { name: "Arthur Curry", title: "Director" },
    { name: "Victor Stone", title: "SVP, Strategy" },
  ];

  execs.forEach((exec, idx) => {
    const isBuy = idx % 3 === 0; // some buys, mostly sells for tech execs
    const shares = Math.floor(5000 + (idx * 3120));
    const priceDiff = (idx - 2) * (basePrice * 0.015);
    const executionPrice = Number((basePrice + priceDiff).toFixed(2));
    const date = `May ${14 - idx * 2}, 2026`;

    list.push({
      id: `${ticker}-ins-${idx}`,
      name: exec.name,
      title: exec.title,
      type: isBuy ? "Buy" : "Sell",
      shares,
      price: executionPrice,
      date,
      value: Number((shares * executionPrice).toFixed(0)),
    });
  });

  return list;
}

export type EarningsEvent = {
  quarter: string;
  date: string;
  estimate: number;
  actual: number;
  revenueEst: string;
  revenueAct: string;
  transcriptSummary: string;
};

// Earnings information
export function getEarningsHistory(ticker: string): EarningsEvent[] {
  const symbol = findSymbol(ticker);
  if (!symbol) return [];

  // Seed EPS based on price
  const baseEps = symbol.price / 30; // rough PE multiplier

  return [
    {
      quarter: "Q1 2026",
      date: "Apr 28, 2026",
      estimate: Number((baseEps * 0.95).toFixed(2)),
      actual: Number((baseEps * 1.02).toFixed(2)),
      revenueEst: `$${(symbol.price * 0.08).toFixed(1)}B`,
      revenueAct: `$${(symbol.price * 0.084).toFixed(1)}B`,
      transcriptSummary: `Management expressed confidence in AI infrastructure buildouts, citing record data-center segment growth. Gross margins improved by 80bps on optimized server nodes. Guidance for Q2 revised upward by 4% matching strong backlog signals.`,
    },
    {
      quarter: "Q4 2025",
      date: "Jan 22, 2026",
      estimate: Number((baseEps * 0.88).toFixed(2)),
      actual: Number((baseEps * 0.90).toFixed(2)),
      revenueEst: `$${(symbol.price * 0.075).toFixed(1)}B`,
      revenueAct: `$${(symbol.price * 0.076).toFixed(1)}B`,
      transcriptSummary: `Q4 was driven by holiday product cycles and robust recurring software service signups. Headwinds in China consumer sales were offset by European resilience. Share buybacks of $10B authorized.`,
    },
    {
      quarter: "Q3 2025",
      date: "Oct 25, 2025",
      estimate: Number((baseEps * 0.82).toFixed(2)),
      actual: Number((baseEps * 0.81).toFixed(2)),
      revenueEst: `$${(symbol.price * 0.072).toFixed(1)}B`,
      revenueAct: `$${(symbol.price * 0.071).toFixed(1)}B`,
      transcriptSummary: `A minor top-line miss due to logistics bottlenecks in primary ports. Supply constraints on crucial components led to deferred order fulfillments. CFO indicated constraints will ease by Q4.`,
    },
  ];
}

export type NewsArticle = {
  id: string;
  title: string;
  source: string;
  time: string;
  sentiment: "bullish" | "bearish" | "neutral";
  impact: "high" | "medium" | "low";
  summary: string;
  body: string;
  tickers: string[];
};

// Live streaming news feed
export const MARKET_NEWS: NewsArticle[] = [
  {
    id: "news-1",
    title: "NVIDIA guidance raises bar for global semiconductor supply chain",
    source: "Institutional Feed",
    time: "14:12",
    sentiment: "bullish",
    impact: "high",
    summary: "NVIDIA guidance midpoint at $28.0B signals massive hyperscaler capex continuation, propelling global suppliers.",
    body: "In its recent briefing, NVIDIA outlined details of the upcoming Blackwell chip volumes. CFO Colette Kress highlighted robust yields and substantial backlog from sovereign clouds and global cloud service providers. Hyperscalers (Microsoft, Meta, Google) continue to write checks to secure capacity, pointing to structural capex expansion that is expected to overflow into Broadcom, AMD, and ASML.",
    tickers: ["NVDA", "MSFT", "META", "GOOGL", "AVGO", "AMD"],
  },
  {
    id: "news-2",
    title: "Federal Reserve signals 'Higher for Longer' stance at modern policy desk",
    source: "Macro Desk",
    time: "13:30",
    sentiment: "neutral",
    impact: "high",
    summary: "Chairman flags sticky services inflation, delaying interest rate cuts and flatlining equity indices.",
    body: "FOMC minutes reveal deep discussions regarding services inflation and wage pressure. The committee indicated that interest rate targets will remain in the 5.25%-5.50% corridor until clear deceleration toward the 2% target manifests. The yields on US 10-Year paper rose to 4.42% immediately following the release.",
    tickers: ["BRK.B", "JPM", "V"],
  },
  {
    id: "news-3",
    title: "Apple WWDC leak hints at custom local LLM integration in next OS",
    source: "Tech Wire",
    time: "12:15",
    sentiment: "bullish",
    impact: "medium",
    summary: "Leaked schematics show dedicated neural cores designed for on-device prompt engineering in next-gen phones.",
    body: "Developers analyzing the latest beta code discovered references to a local 7-billion parameter language model. By processing tokens locally, Apple aims to protect user privacy and avoid server-side billing overhead. Analysts suggest this will trigger a massive multi-year smartphone upgrade cycle, boosting hardware margins.",
    tickers: ["AAPL"],
  },
  {
    id: "news-4",
    title: "Tesla regulatory credit sales jump, but retail unit deliveries slip 2%",
    source: "Automotive Ledger",
    time: "11:05",
    sentiment: "bearish",
    impact: "high",
    summary: "Credit margins offset hardware pricing pressure, but concerns mount on factory retooling delays.",
    body: "Tesla's regulatory credit sales surged, bolstering the GAAP EPS print. However, core automotive gross margins excluding credits declined to 14.6%, reflecting price cuts in domestic and European zones. Retail deliveries fell short by 2% due to temporary shutdowns in Berlin, stressing the near-term cash flow profile.",
    tickers: ["TSLA"],
  },
  {
    id: "news-5",
    title: "Eli Lilly secures supply pipeline for insulin and weight-loss injectables",
    source: "Pharma Research",
    time: "09:45",
    sentiment: "bullish",
    impact: "medium",
    summary: "New factory authorizations in North Carolina set to double active chemical volumes by Q4.",
    body: "Eli Lilly announced the purchase of a major clinical site to expand active ingredient manufacturing. Rapid demand for Zepbound and Mounjaro had led to national pharmacy shortages, leaving substantial revenue uncollected. Retooling the new facilities will increase total throughput by 40% starting next quarter.",
    tickers: ["LLY", "UNH"],
  },
  {
    id: "news-6",
    title: "Microsoft and OpenAI report progress on $100B Supercluster blueprint",
    source: "Silicon Brief",
    time: "08:30",
    sentiment: "bullish",
    impact: "high",
    summary: "Project 'Stargate' outlines massive multi-gigawatt datacenters to handle next-generation training runs.",
    body: "A joint committee outlined planning briefs for a series of hyperscale compute nodes. Power remains the primary bottleneck; teams are researching advanced nuclear containment options and geothermal taps. If authorized, the buildout would represent the largest capital expenditure in tech history.",
    tickers: ["MSFT"],
  },
  {
    id: "news-7",
    title: "JPMorgan raises prime rate as credit reserves build to post-pandemic peak",
    source: "Banking Ledger",
    time: "07:45",
    sentiment: "neutral",
    impact: "medium",
    summary: "CFO flags slight rise in credit card delinquencies, prompting proactive write-offs and solid coverage ratio.",
    body: "Jamie Dimon highlighted structural strength in commercial lending, but warned that retail portfolios show credit exhaustion. Delinquencies in subprime segments ticked up 12 basis points. The bank is expanding its loan loss provisions to ensure balance sheet durability through macroeconomic volatility.",
    tickers: ["JPM", "V"],
  },
];

export type EconomicDataPoint = {
  date: string;
  value: number;
};

export type EconomicIndicator = {
  id: string;
  name: string;
  value: string;
  change: string;
  chartData: EconomicDataPoint[];
};

// Global economic indicators
export const ECONOMIC_INDICATORS: EconomicIndicator[] = [
  {
    id: "fed-funds",
    name: "Federal Funds Rate",
    value: "5.33%",
    change: "0.00",
    chartData: [
      { date: "2024-Q1", value: 5.33 },
      { date: "2024-Q2", value: 5.33 },
      { date: "2024-Q3", value: 5.33 },
      { date: "2024-Q4", value: 5.33 },
      { date: "2025-Q1", value: 5.33 },
      { date: "2025-Q2", value: 5.33 },
      { date: "2025-Q3", value: 5.33 },
      { date: "2025-Q4", value: 5.33 },
      { date: "2026-Q1", value: 5.33 },
      { date: "2026-Q2", value: 5.33 },
    ],
  },
  {
    id: "cpi",
    name: "CPI Inflation (YoY)",
    value: "3.24%",
    change: "−0.12%",
    chartData: [
      { date: "Jul 25", value: 3.6 },
      { date: "Sep 25", value: 3.5 },
      { date: "Nov 25", value: 3.4 },
      { date: "Jan 26", value: 3.3 },
      { date: "Mar 26", value: 3.24 },
      { date: "May 26", value: 3.24 },
    ],
  },
  {
    id: "gdp",
    name: "GDP Growth (Annualized)",
    value: "2.10%",
    change: "+0.30%",
    chartData: [
      { date: "2024-Q1", value: 1.6 },
      { date: "2024-Q2", value: 2.1 },
      { date: "2024-Q3", value: 2.3 },
      { date: "2024-Q4", value: 1.9 },
      { date: "2025-Q1", value: 1.8 },
      { date: "2025-Q2", value: 2.1 },
    ],
  },
  {
    id: "unemployment",
    name: "Unemployment Rate",
    value: "3.90%",
    change: "+0.10%",
    chartData: [
      { date: "Nov 25", value: 3.7 },
      { date: "Dec 25", value: 3.7 },
      { date: "Jan 26", value: 3.8 },
      { date: "Feb 26", value: 3.9 },
      { date: "Mar 26", value: 3.9 },
      { date: "Apr 26", value: 3.90 },
    ],
  },
];
