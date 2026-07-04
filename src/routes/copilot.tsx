import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { AppShell } from "@/components/app-shell";
import { findSymbol, UNIVERSE } from "@/lib/market";
import { useSession } from "@/lib/use-market";
import { Sparkles, Send, Library, Plus, ArrowRight, HelpCircle, FileText, Compass, ExternalLink } from "lucide-react";

export const Route = createFileRoute("/copilot")({
  head: () => ({
    meta: [
      { title: "AI Research Copilot — InvestIQ AI" },
      { name: "description", content: "Query terminal documents, draft investment research memos, and analyze ratios." },
    ],
  }),
  component: CopilotPage,
});

type SearchParams = {
  q?: string;
};

type Message = {
  id: string;
  sender: "user" | "copilot";
  text: string;
  reasoningSteps?: string[];
  citations?: { id: number; docName: string; section: string }[];
};

const DEFAULT_CITATIONS = [
  { id: 1, docName: "NVIDIA Corp. Q1 2026 10-Q", section: "Part I, Item 2 - MD&A" },
  { id: 2, docName: "Federal Reserve FOMC Minutes - May 2026", section: "Inflation & Employment Policies" },
  { id: 3, docName: "Apple Inc. FY2025 10-K", section: "Item 7 - Management Discussion" },
  { id: 4, docName: "Tesla Inc. Investor Briefing May 2026", section: "Automotive Margins & Credits" },
];

function CopilotPage() {
  const search = useSearch({ from: "/copilot" }) as SearchParams;
  const { role } = useSession();
  const isInstitutional = role === "Admin" || role === "Premium";

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "msg-1",
      sender: "copilot",
      text: "InvestIQ Research Assistant online. Ready to read filings, calculate DCF ranges, or draft memos. Try one of the quick prompts or enter a search query.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);

  const reasoningLog = [
    "Initializing vector query pipelines...",
    "Retrieving local SEC 10-K & 10-Q document blocks...",
    "Injecting real-time stock quotes from live tape...",
    "Running multi-factor sensitivity analysis...",
    "Finalizing drafting formatting (APA & terminal standard)...",
  ];

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Handle URL redirect query
  useEffect(() => {
    if (search.q) {
      triggerCopilotResponse(search.q);
    }
  }, [search.q]);

  const triggerCopilotResponse = async (queryText: string) => {
    setLoading(true);
    setLoadingStep(0);

    // Add user message
    const userMsg: Message = { id: `msg-${Date.now()}`, sender: "user", text: queryText };
    setMessages((prev) => [...prev, userMsg]);

    // Simulate reasoning steps timers
    for (let step = 0; step < reasoningLog.length; step++) {
      await new Promise((resolve) => setTimeout(resolve, 350));
      setLoadingStep(step + 1);
    }

    // Programmatic matching response drafts based on user queries
    const textLower = queryText.toLowerCase();
    let responseText = "";
    let responseCitations: Message["citations"] = [];

    if (textLower.includes("nvidia") || textLower.includes("nvda")) {
      responseText = `Based on NVIDIA's Q1 2026 10-Q filing [1], data-center revenue reached a record $22.6B, driven by Blackwell hyperscaler scale-ups. Operating margin expanded to 64.2%. Guidance midpoint guides for Q2 at $28.0B. A primary risk factor is the advanced HBM3 supply chain constraints [1].`;
      responseCitations = [DEFAULT_CITATIONS[0]];
    } else if (textLower.includes("apple") || textLower.includes("aapl")) {
      responseText = `Apple's FY2025 10-K [3] highlights Services gross margin holding at 74.5% vs. hardware margin of 36.6%. On-device neural engine models are forecast to accelerate iPhone upgrade cycles. Recommend targeting accumulation below $180 (DCF intrinsic estimate).`;
      responseCitations = [DEFAULT_CITATIONS[2]];
    } else if (textLower.includes("interest") || textLower.includes("fomc") || textLower.includes("fed")) {
      responseText = `FOMC May Minutes [2] indicate the Fed will maintain the Funds Rate at 5.25%-5.50% due to persistent services CPI components. 10-Year yields spiked to 4.42%. This increases capital hurdle rates across tech valuations.`;
      responseCitations = [DEFAULT_CITATIONS[1]];
    } else if (textLower.includes("tesla") || textLower.includes("tsla")) {
      responseText = `Tesla's Automotive margin excluding regulatory credits declined slightly to 14.6% [4]. Credit sales offset price pressure. रिटेल deliveries slipped 2% in the last period due to Berlin shutdowns. Retooling targets indicate capacity resumption by late Q3.`;
      responseCitations = [DEFAULT_CITATIONS[3]];
    } else {
      responseText = `Query matched general S&P 500 financial sheets. Trailing P/E averages 24.5x. Services margins continue to capture corporate earnings pools, while commodity sectors face headwinds due to interest rate hurdles [2].`;
      responseCitations = [DEFAULT_CITATIONS[1]];
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}-reply`,
        sender: "copilot",
        text: responseText,
        reasoningSteps: reasoningLog,
        citations: responseCitations,
      },
    ]);
    setLoading(false);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const query = input.trim();
    if (!query || loading) return;

    setInput("");
    triggerCopilotResponse(query);
  };

  const quickPrompts = [
    { label: "Summarize NVIDIA's guidance & margins", q: "Summarize NVIDIA Q1 guidance margins" },
    { label: "Compare Apple services vs. hardware mix", q: "Analyze Apple services hardware margin 10-K" },
    { label: "Analyze FOMC stance on rate targets", q: "What is the Fed interest rate stance from FOMC minutes" },
    { label: "Check Tesla credit margins vs deliveries", q: "Review Tesla credit sales and automotive margins" },
  ];

  return (
    <AppShell>
      {/* Header */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <div className="eyebrow mb-2">§ AI Research Copilot</div>
          <h1 className="font-serif text-4xl md:text-5xl leading-tight">
            Ask, analyze, <span className="italic">and verify.</span>
          </h1>
        </div>
        <div className="hidden md:flex items-center gap-2 text-xs font-mono text-muted-foreground">
          <Library className="w-4 h-4" /> 4 Documents indexed in sandbox
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Left Column: Chat Workspace */}
        <div className="col-span-12 lg:col-span-8 flex flex-col border-2 border-ink bg-card shadow-[6px_6px_0_0_var(--ink)]">
          {/* Chat header status */}
          <div className="border-b border-ink px-4 py-2 bg-paper-2/60 flex items-center justify-between text-xs font-mono">
            <span className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-positive opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-positive"></span>
              </span>
              AI Core: Reasoning + Citation Contract
            </span>
            <span className="text-[10px] text-muted-foreground">MODEL: GEMINI RESEARCH v3</span>
          </div>

          {/* Messages Logs Area */}
          <div className="p-4 space-y-4 h-[420px] overflow-y-auto bg-paper-2/10">
            {messages.map((m) => (
              <div 
                key={m.id} 
                className={`flex flex-col max-w-[85%] ${
                  m.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"
                }`}
              >
                <div className={`text-[10px] font-mono text-muted-foreground mb-1 uppercase tracking-widest`}>
                  {m.sender === "user" ? "Analyst" : "Copilot"}
                </div>
                
                <div 
                  className={`p-3.5 border text-xs leading-relaxed ${
                    m.sender === "user" 
                      ? "bg-ink text-paper border-ink" 
                      : "bg-paper text-ink border-rule"
                  }`}
                >
                  <p className={m.sender === "copilot" ? "font-serif" : "font-mono"}>{m.text}</p>
                  
                  {/* Message Citations List */}
                  {m.citations && m.citations.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-rule/50 flex flex-wrap gap-2 text-[9px] font-mono text-muted-foreground uppercase">
                      <span>CITED SOURCES:</span>
                      {m.citations.map((c) => (
                        <span key={c.id} className="border border-rule px-1.5 py-0.5 bg-paper-2/30">
                          [{c.id}] {c.docName}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Show Reasoning steps if present */}
                {m.reasoningSteps && (
                  <details className="mt-2 text-[10px] font-mono text-muted-foreground cursor-pointer">
                    <summary className="hover:text-ink">View AI reasoning log ({m.reasoningSteps.length} steps)</summary>
                    <ol className="list-decimal pl-4 mt-1 space-y-0.5 bg-paper-2/20 p-2 border border-rule/50">
                      {m.reasoningSteps.map((step, idx) => (
                        <li key={idx} className="text-muted-foreground">{step}</li>
                      ))}
                    </ol>
                  </details>
                )}
              </div>
            ))}

            {/* Chat loading states */}
            {loading && (
              <div className="mr-auto items-start max-w-[80%] space-y-1">
                <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Copilot Reasoning</div>
                <div className="p-3 border border-rule bg-paper text-xs font-mono text-muted-foreground space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-negative opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-negative"></span>
                    </span>
                    <span>{reasoningLog[loadingStep] || "Processing..."}</span>
                  </div>
                  <div className="w-full bg-paper-2 h-1">
                    <div 
                      className="bg-ink h-full transition-all duration-300" 
                      style={{ width: `${(loadingStep / reasoningLog.length) * 100}%` }} 
                    />
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Form input console */}
          <form onSubmit={handleSend} className="border-t border-ink flex items-center p-3 bg-paper">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Copilot a research query..."
              className="w-full bg-transparent px-3 py-2 text-sm outline-none font-mono placeholder:text-muted-foreground placeholder:font-sans"
              disabled={loading}
            />
            <button 
              type="submit" 
              className={`p-2.5 border transition-all ${
                loading ? "border-rule text-muted-foreground" : "border-ink hover:bg-ink hover:text-paper"
              }`}
              disabled={loading}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Right Column: Templates + Citations index */}
        <aside className="col-span-12 lg:col-span-4 space-y-6">
          {/* Preset Prompts templates */}
          <div className="border border-ink p-5 bg-paper">
            <div className="eyebrow border-b border-rule pb-2 mb-4">Quick Analysis Templates</div>
            <ul className="space-y-2 text-xs font-mono">
              {quickPrompts.map((p, idx) => (
                <li key={idx}>
                  <button
                    onClick={() => triggerCopilotResponse(p.q)}
                    className="w-full flex items-center justify-between p-2.5 text-left border border-rule hover:border-ink hover:bg-paper-2/40"
                    disabled={loading}
                  >
                    <span className="truncate pr-4">{p.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Cited documents log index */}
          <div className="border border-ink p-5 bg-paper">
            <div className="eyebrow border-b border-rule pb-2 mb-3">Document Index (Sources)</div>
            <ul className="space-y-3 text-xs font-mono text-muted-foreground">
              {DEFAULT_CITATIONS.map((c) => (
                <li key={c.id} className="flex gap-2">
                  <span className="font-bold text-ink bg-paper-2 px-1 border border-rule">[{c.id}]</span>
                  <div>
                    <div className="text-ink font-semibold flex items-center gap-1">
                      {c.docName} <ExternalLink className="w-2.5 h-2.5" />
                    </div>
                    <div className="text-[9px] text-muted-foreground">{c.section}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Institutional Note */}
          {isInstitutional && (
            <div className="border border-rule p-4 bg-ledger text-ink font-mono text-xs space-y-1.5">
              <div className="font-bold text-[10px] tracking-widest text-muted-foreground uppercase flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" /> Document Sandbox Active
              </div>
              <p className="leading-relaxed">
                Vector retrieval database contains complete trailing 10-K disclosures, Form 4 insider sheets, and global central bank rate trackers.
              </p>
            </div>
          )}
        </aside>
      </div>
    </AppShell>
  );
}
export default CopilotPage;
