import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { AppShell } from "@/components/app-shell";
import { Toaster, toast } from "sonner";
import { Server, Database, RefreshCw, Cpu, Activity, UserCheck, Trash2, ArrowUpRight } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Portal — InvestIQ AI" },
      { name: "description", content: "Platform performance, user database management, and index job syncing control rooms." },
    ],
  }),
  component: AdminPage,
});

type SysLog = {
  time: string;
  module: string;
  msg: string;
  type: "info" | "success" | "warn" | "error";
};

type UserAccount = {
  id: string;
  name: string;
  email: string;
  role: "Guest" | "Registered" | "Premium" | "Admin";
  lastActive: string;
};

const INITIAL_USERS: UserAccount[] = [
  { id: "usr-01", name: "Keshav Yadav", email: "keshav@firm.com", role: "Admin", lastActive: "Just Now" },
  { id: "usr-02", name: "Sarah Jenkins", email: "sarah.j@hedge-capital.com", role: "Premium", lastActive: "2 min ago" },
  { id: "usr-03", name: "Michael Vance", email: "mvance@advisor-desk.org", role: "Registered", lastActive: "15 min ago" },
  { id: "usr-04", name: "Guest Session 104", email: "anon-104@investiq.net", role: "Guest", lastActive: "1 hr ago" },
  { id: "usr-05", name: "James Bond", email: "double07@mi6.gov.uk", role: "Premium", lastActive: "5 hrs ago" },
];

function AdminPage() {
  const [users, setUsers] = useState<UserAccount[]>(INITIAL_USERS);
  const [logs, setLogs] = useState<SysLog[]>([
    { time: "15:02:11", module: "SEC_SYNC", msg: "Initialized crawler. Scanning trailing 10-K releases...", type: "info" },
    { time: "15:02:15", module: "VEC_DB", msg: "Re-indexing complete. 142 document nodes processed.", type: "success" },
    { time: "15:03:00", module: "REDIS", msg: "Evicted 12 expired stock price cache blocks.", type: "info" },
  ]);

  // Simulated metrics state
  const [metrics, setMetrics] = useState({
    cpu: 28,
    memory: 64,
    websockets: 14,
    queue: 0,
  });

  const [metricHistory, setMetricHistory] = useState<{ time: string; cpu: number; ws: number }[]>([
    { time: "15:00", cpu: 22, ws: 12 },
    { time: "15:01", cpu: 25, ws: 12 },
    { time: "15:02", cpu: 28, ws: 14 },
    { time: "15:03", cpu: 32, ws: 14 },
  ]);

  // Tick metrics and add logs
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics((prev) => {
        const nextCpu = Math.max(5, Math.min(95, prev.cpu + Math.floor((Math.random() - 0.5) * 8)));
        const nextWs = Math.max(2, prev.websockets + (Math.random() > 0.7 ? 1 : Math.random() > 0.7 ? -1 : 0));
        
        // Add to history
        setMetricHistory((hist) => {
          const now = new Date().toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
          const nextHist = [...hist, { time: now, cpu: nextCpu, ws: nextWs }].slice(-10);
          return nextHist;
        });

        return {
          ...prev,
          cpu: nextCpu,
          websockets: nextWs,
        };
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const addLog = (module: string, msg: string, type: SysLog["type"]) => {
    const now = new Date().toLocaleTimeString("en-US", { hour12: false });
    setLogs((prev) => [{ time: now, module, msg, type }, ...prev].slice(0, 15));
  };

  // Job triggers
  const triggerJob = (jobName: string) => {
    toast.loading(`Enqueuing ${jobName} background sync worker...`);
    setMetrics((prev) => ({ ...prev, queue: prev.queue + 1 }));

    setTimeout(() => {
      addLog("SYS_SCHED", `Worker dispatched for ${jobName} job. PID ${Math.floor(1000 + Math.random() * 9000)}`, "info");
      
      setTimeout(() => {
        setMetrics((prev) => ({ ...prev, queue: Math.max(0, prev.queue - 1) }));
        addLog(jobName.toUpperCase().replace(" ", "_"), `${jobName} job completed successfully.`, "success");
        toast.dismiss();
        toast.success(`${jobName} successfully sync'd!`);
      }, 3000);
    }, 1000);
  };

  const deleteUser = (id: string, name: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
    addLog("USER_DB", `Removed user access credentials: ${name}`, "warn");
    toast.error(`Deleted user account: ${name}`);
  };

  const changeUserRole = (id: string, newRole: UserAccount["role"]) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, role: newRole } : u))
    );
    addLog("USER_DB", `Modified user privilege tier to ${newRole} for ID ${id}`, "info");
    toast.success(`Role updated successfully to ${newRole}`);
  };

  return (
    <AppShell>
      <div className="grid grid-cols-12 gap-6 font-mono text-xs">
        {/* Header */}
        <div className="col-span-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="eyebrow mb-2">§ Administration & Control Tower</div>
            <h1 className="font-serif text-4xl md:text-5xl leading-tight text-ink normal-case">
              Admin <span className="italic">Console.</span>
            </h1>
          </div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-positive opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-positive"></span>
            </span>
            Root access granted
          </div>
        </div>

        {/* System metrics row */}
        <div className="col-span-12 md:col-span-3 border-2 border-ink bg-paper p-4">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-[10px] text-muted-foreground uppercase font-bold">CPU Core Load</div>
              <div className="font-serif text-3xl text-ink mt-1 font-bold">{metrics.cpu}%</div>
            </div>
            <Cpu className="w-5 h-5 text-muted-foreground" />
          </div>
          <div className="h-2 w-full bg-paper-2/40 border border-ink mt-3">
            <div className="h-full bg-ink transition-all duration-300" style={{ width: `${metrics.cpu}%` }} />
          </div>
        </div>

        <div className="col-span-12 md:col-span-3 border-2 border-ink bg-paper p-4">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-[10px] text-muted-foreground uppercase font-bold">RAM utilization</div>
              <div className="font-serif text-3xl text-ink mt-1 font-bold">{metrics.memory}%</div>
            </div>
            <Server className="w-5 h-5 text-muted-foreground" />
          </div>
          <div className="h-2 w-full bg-paper-2/40 border border-ink mt-3">
            <div className="h-full bg-ink transition-all duration-300" style={{ width: `${metrics.memory}%` }} />
          </div>
        </div>

        <div className="col-span-12 md:col-span-3 border-2 border-ink bg-paper p-4">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-[10px] text-muted-foreground uppercase font-bold">Active WS connections</div>
              <div className="font-serif text-3xl text-ink mt-1 font-bold">{metrics.websockets} clients</div>
            </div>
            <Activity className="w-5 h-5 text-muted-foreground" />
          </div>
          <div className="text-[10px] text-muted-foreground mt-3 font-sans leading-none">
            Ticker streaming tape connections
          </div>
        </div>

        <div className="col-span-12 md:col-span-3 border-2 border-ink bg-paper p-4">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-[10px] text-muted-foreground uppercase font-bold">Job sync queue</div>
              <div className="font-serif text-3xl text-ink mt-1 font-bold">{metrics.queue} pending</div>
            </div>
            <Database className="w-5 h-5 text-muted-foreground" />
          </div>
          <div className="text-[10px] text-muted-foreground mt-3 font-sans leading-none">
            Task execution logs
          </div>
        </div>

        {/* Charts & Job triggers */}
        <div className="col-span-12 lg:col-span-7 border-2 border-ink bg-paper p-4">
          <h3 className="font-serif text-lg mb-4 pb-2 border-b border-rule flex items-center justify-between">
            <span>System Telemetry Chart</span>
            <span className="text-[10px] text-muted-foreground uppercase font-mono">Live updates</span>
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metricHistory} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="time" stroke="var(--ink)" fontSize={10} />
                <YAxis stroke="var(--ink)" fontSize={10} />
                <Tooltip contentStyle={{ background: "var(--paper)", border: "1px solid var(--ink)" }} />
                <Line type="monotone" dataKey="cpu" name="CPU Load %" stroke="var(--ink)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="ws" name="WS Tapes" stroke="var(--muted)" strokeWidth={1} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-5 border-2 border-ink bg-paper p-4 flex flex-col justify-between">
          <div>
            <h3 className="font-serif text-lg mb-4 pb-2 border-b border-rule">Platform Jobs Dispatcher</h3>
            <div className="space-y-2">
              <button
                onClick={() => triggerJob("Sync SEC Edgar Filings")}
                className="w-full text-left p-3 border border-ink hover:bg-ink hover:text-paper font-bold flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>1. TRIGGER SEC EDGAR DATAFEED SYNC</span>
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                onClick={() => triggerJob("Index Vector Database")}
                className="w-full text-left p-3 border border-ink hover:bg-ink hover:text-paper font-bold flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>2. RE-BUILD EMBEDDING CHUNKS</span>
                <Database className="w-4 h-4" />
              </button>
              <button
                onClick={() => triggerJob("Purge Redis Memory Caches")}
                className="w-full text-left p-3 border border-ink hover:bg-ink hover:text-paper font-bold flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>3. PURGE LEVEL 2 MEMORY CACHE</span>
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-rule italic text-[11px] text-muted-foreground font-serif leading-relaxed">
            Dispatching tasks creates background worker nodes. Results are recorded inside syslog console logs.
          </div>
        </div>

        {/* User directory database table */}
        <div className="col-span-12 border-2 border-ink bg-card">
          <div className="border-b border-ink px-4 py-3 bg-paper-2/60 font-serif text-base font-bold">
            Simulated User Privilege Directory
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-paper-2/20 border-b border-ink">
                  <th className="p-3 border-r border-rule">User ID</th>
                  <th className="p-3 border-r border-rule">Name</th>
                  <th className="p-3 border-r border-rule">Email</th>
                  <th className="p-3 border-r border-rule">Active Clearance</th>
                  <th className="p-3 border-r border-rule">Last Sign-in</th>
                  <th className="p-3 text-center">Modify Access Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-paper-2/10">
                    <td className="p-3 border-r border-rule font-bold">{u.id}</td>
                    <td className="p-3 border-r border-rule font-semibold">{u.name}</td>
                    <td className="p-3 border-r border-rule font-sans">{u.email}</td>
                    <td className="p-3 border-r border-rule">
                      <span className="font-bold uppercase tracking-wider text-ink">{u.role}</span>
                    </td>
                    <td className="p-3 border-r border-rule text-muted-foreground">{u.lastActive}</td>
                    <td className="p-3 text-center flex items-center justify-center gap-2">
                      <select
                        value={u.role}
                        onChange={(e) => changeUserRole(u.id, e.target.value as any)}
                        className="bg-transparent border border-ink py-0.5 px-1.5 text-[10px]"
                      >
                        <option value="Guest">Guest</option>
                        <option value="Registered">Registered</option>
                        <option value="Premium">Premium</option>
                        <option value="Admin">Admin</option>
                      </select>
                      <button
                        onClick={() => deleteUser(u.id, u.name)}
                        className="p-1 border border-ink hover:bg-negative hover:text-paper hover:border-negative ml-2 text-muted-foreground"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Syslog tracking queue */}
        <div className="col-span-12 border-2 border-ink bg-card p-4">
          <h3 className="font-serif text-lg mb-3 pb-2 border-b border-rule">System Host Log (Syslog Stream)</h3>
          <div className="max-h-40 overflow-y-auto font-mono text-[10px] space-y-1.5 bg-paper-2/20 p-3 border border-rule">
            {logs.map((log, idx) => (
              <div key={idx} className="flex gap-2">
                <span className="text-muted-foreground">[{log.time}]</span>
                <span className="font-bold text-ink">[{log.module}]</span>
                <span
                  className={
                    log.type === "success"
                      ? "text-positive"
                      : log.type === "warn"
                        ? "text-negative"
                        : log.type === "error"
                          ? "text-negative font-bold"
                          : "text-ink/80"
                  }
                >
                  {log.msg}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
export default AdminPage;
