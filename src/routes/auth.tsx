import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { useSession } from "@/lib/use-market";
import { toast } from "sonner";
import { KeyRound, ShieldCheck, Mail, Lock, User, Github } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Authenticate — InvestIQ AI" },
      { name: "description", content: "Authenticate analyst credentials to unlock portfolios, screeners, and AI models." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { loginUser } = useSession();
  
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("keshav@firm.com");
  const [password, setPassword] = useState("••••••••");
  const [name, setName] = useState("Keshav");
  
  // Simulated MFA (TOTP) state
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaCode, setMfaCode] = useState("");
  
  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Please fill in all security fields.");
      return;
    }

    if (activeTab === "login" && !mfaRequired) {
      // Trigger simulated MFA
      setMfaRequired(true);
      toast.info("Security Clearance: 2-Factor Code (TOTP) sent to device.");
      return;
    }

    // Proceed to log in
    loginUser(email, password);
    toast.success("Access credentials verified. Session unlocked!");
    navigate({ to: "/dashboard" });
  };

  const handleOAuth = (platform: "Google" | "GitHub") => {
    toast.success(`Redirected to ${platform} Auth Gateway. Session authenticated.`);
    loginUser(`${platform.toLowerCase()}@analyst-desk.com`, "oauth-session");
    navigate({ to: "/dashboard" });
  };

  return (
    <AppShell>
      <div className="max-w-md mx-auto py-10 px-4">
        <div className="border-2 border-ink bg-card shadow-[6px_6px_0_0_var(--ink)]">
          {/* Header */}
          <div className="border-b border-ink px-4 py-3 bg-paper-2/60 flex items-center justify-between text-xs font-mono">
            <span className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-ink" />
              InvestIQ Access Gateway
            </span>
            <span className="text-muted-foreground uppercase text-[9px]">TLS 1.3 Secure</span>
          </div>

          {/* Form Tabs */}
          {!mfaRequired && (
            <div className="flex border-b border-rule font-mono text-xs uppercase text-center bg-paper-2/20">
              <button
                onClick={() => setActiveTab("login")}
                className={`w-full py-3 hover:bg-paper-2/50 border-r border-rule ${
                  activeTab === "login" ? "bg-ink text-paper font-semibold border-b-2 border-b-ink" : "text-muted-foreground"
                }`}
              >
                Log In
              </button>
              <button
                onClick={() => setActiveTab("register")}
                className={`w-full py-3 hover:bg-paper-2/50 ${
                  activeTab === "register" ? "bg-ink text-paper font-semibold border-b-2 border-b-ink" : "text-muted-foreground"
                }`}
              >
                Sign Up
              </button>
            </div>
          )}

          {/* Form Body */}
          <form onSubmit={handleAuthSubmit} className="p-6 space-y-4 font-mono text-xs">
            {!mfaRequired ? (
              <>
                {activeTab === "register" && (
                  <div className="space-y-1">
                    <label className="text-muted-foreground">ANALYST FIRST NAME</label>
                    <div className="flex border border-rule bg-paper">
                      <span className="p-2 border-r border-rule"><User className="w-4 h-4 text-muted-foreground" /></span>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John"
                        className="w-full p-2 outline-none"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-muted-foreground">FIRM EMAIL ADDRESS</label>
                  <div className="flex border border-rule bg-paper">
                    <span className="p-2 border-r border-rule"><Mail className="w-4 h-4 text-muted-foreground" /></span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="analyst@firm.com"
                      className="w-full p-2 outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between">
                    <label className="text-muted-foreground">SECURE PASSWORD</label>
                    {activeTab === "login" && (
                      <button 
                        type="button" 
                        onClick={() => toast.success("Password recovery link dispatched to firm mailbox.")}
                        className="text-[10px] underline text-muted-foreground hover:text-ink font-sans"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="flex border border-rule bg-paper">
                    <span className="p-2 border-r border-rule"><Lock className="w-4 h-4 text-muted-foreground" /></span>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full p-2 outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-ink text-paper font-bold py-3 uppercase tracking-widest hover:bg-ink-soft transition-colors mt-4"
                >
                  {activeTab === "login" ? "Request Session Unlock" : "Register Analyst Token"}
                </button>

                {/* SSO Buttons */}
                <div className="border-t border-rule pt-4 space-y-2">
                  <div className="text-center text-[10px] text-muted-foreground uppercase mb-2">Or SSO Gateway</div>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleOAuth("Google")}
                      className="flex items-center justify-center gap-1.5 border border-rule hover:border-ink py-2 bg-paper hover:bg-paper-2/40 transition-colors"
                    >
                      <span className="font-bold">G</span> Google Auth
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOAuth("GitHub")}
                      className="flex items-center justify-center gap-1.5 border border-rule hover:border-ink py-2 bg-paper hover:bg-paper-2/40 transition-colors"
                    >
                      <Github className="w-3.5 h-3.5" /> GitHub
                    </button>
                  </div>
                </div>
              </>
            ) : (
              /* MFA Challenge Screen */
              <div className="space-y-4 text-center py-4">
                <div className="flex justify-center">
                  <div className="p-3 border border-ink rounded-full bg-ledger">
                    <ShieldCheck className="w-6 h-6 text-positive" />
                  </div>
                </div>
                <h3 className="font-serif text-lg text-ink">Enter TOTP Security Token</h3>
                <p className="text-[11px] text-muted-foreground font-sans leading-relaxed">
                  Clearance checks require a 6-digit Multi-Factor Token (MFA) from your authenticator app.
                </p>

                <div className="space-y-2 text-left">
                  <label className="text-muted-foreground block text-center uppercase text-[10px]">6-DIGIT CODE</label>
                  <input
                    type="text"
                    maxLength={6}
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value)}
                    placeholder="104256"
                    className="w-full p-2.5 border border-ink text-center text-lg outline-none font-bold tracking-widest bg-paper"
                    autoFocus
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setMfaRequired(false)}
                    className="w-1/2 border border-ink py-2.5 uppercase tracking-wide hover:bg-paper-2 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 bg-ink text-paper font-bold py-2.5 uppercase tracking-wide hover:bg-ink-soft transition-colors"
                  >
                    Verify Code
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </AppShell>
  );
}
export default AuthPage;
