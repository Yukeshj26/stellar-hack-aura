import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  Home, Map as MapIcon, Radio, Zap, Wind, AlertTriangle, Settings,
  Search, Bell, Check, X, Shield, Users, Activity, Clock, ChevronRight,
  Radar, TowerControl, Waves, Gauge, TrendingUp, TrendingDown, Minus,
  Satellite, Bot, HeartPulse, Signal, RotateCw, Orbit, Lock, Siren, LifeBuoy,
} from "lucide-react";

// ---------------------------------------------------------------------------
// AURA — Adaptive Universal Response Authority
// Elysium Station Command Center · Kepler-442 orbit · Operation Lifeline
// ---------------------------------------------------------------------------

const SECTORS = [
  { id: "command", name: "Command", x: 200, y: 150, r: 22, kind: "hub" },
  { id: "bay1", name: "Bay 1", x: 90, y: 90, r: 14, kind: "hab" },
  { id: "bay2", name: "Bay 2", x: 90, y: 210, r: 14, kind: "hab" },
  { id: "bay3", name: "Bay 3", x: 200, y: 260, r: 14, kind: "hab" },
  { id: "sector4", name: "Sector 4", x: 320, y: 110, r: 14, kind: "power" },
  { id: "solar", name: "Solar Array", x: 340, y: 220, r: 14, kind: "power" },
  { id: "medbay", name: "Med Bay", x: 200, y: 40, r: 14, kind: "hab" },
];

const LINKS = [
  ["command", "bay1"], ["command", "bay2"], ["command", "bay3"],
  ["command", "sector4"], ["command", "solar"], ["command", "medbay"],
];

const ANOMALY_TEMPLATES = [
  { key: "power", sector: "Sector 4", message: "Power dip detected. Reserve grid reroute recommended.", action: "Rerouting reserve grid to Sector 4", severity: "high" },
  { key: "oxygen", sector: "Bay 3", message: "O2 concentration below threshold. Scrubber boost recommended.", action: "Boosting scrubber output in Bay 3", severity: "high" },
  { key: "hull", sector: "Bay 1", message: "Micro-fracture signature detected. Bulkhead seal recommended.", action: "Sealing bulkhead near Bay 1", severity: "critical" },
  { key: "comms", sector: "Solar Array", message: "Comms lag rising above nominal band.", action: "Switching to backup relay", severity: "low" },
  { key: "power2", sector: "Med Bay", message: "Minor voltage fluctuation on life-support bus.", action: "Stabilizing voltage regulator", severity: "low" },
];

const STAGES = ["Launch", "Orbit Insertion", "Colony Active"];

const CREW = [
  { id: 1, name: "Cmdr. R. Alvarez", role: "Colony Commander", sector: "Command", hr: 72, o2: 99, status: "online" },
  { id: 2, name: "Eng. T. Osei", role: "Mission Engineer", sector: "Sector 4", hr: 88, o2: 97, status: "online" },
  { id: 3, name: "Off. M. Chen", role: "Life Support Officer", sector: "Bay 3", hr: 76, o2: 98, status: "online" },
  { id: 4, name: "Dr. L. Fontaine", role: "Medical Officer", sector: "Med Bay", hr: 70, o2: 99, status: "online" },
  { id: 5, name: "Spec. K. Rao", role: "AI Operations", sector: "Command", hr: 81, o2: 98, status: "online" },
  { id: 6, name: "Tech. J. Bakker", role: "Solar Array Tech", sector: "Solar Array", hr: 90, o2: 96, status: "eva" },
  { id: 7, name: "Off. N. Ibrahim", role: "Bay 1 Habitat Lead", sector: "Bay 1", hr: 74, o2: 98, status: "online" },
  { id: 8, name: "Spec. A. Kowalski", role: "Navigation", sector: "Command", hr: 69, o2: 99, status: "away" },
];

const SUBSYSTEMS = [
  { name: "Life Support", status: "nominal", uptime: 99.98 },
  { name: "Power Grid", status: "nominal", uptime: 99.91 },
  { name: "Comms Array", status: "warning", uptime: 98.42 },
  { name: "Navigation", status: "nominal", uptime: 100 },
  { name: "AI Core — Primary", status: "nominal", uptime: 99.99 },
  { name: "AI Core — Backup", status: "standby", uptime: 100 },
];

function clamp(v, min = 0, max = 100) { return Math.max(min, Math.min(max, v)); }
function pad(n) { return String(Math.floor(n)).padStart(2, "0"); }

function useMissionClock() {
  const [t, setT] = useState(14 * 3600 + 22 * 60);
  useEffect(() => {
    const id = setInterval(() => setT((v) => v + 37), 2200);
    return () => clearInterval(id);
  }, []);
  const h = pad((t / 3600) % 24), m = pad((t / 60) % 60), s = pad(t % 60);
  return `SOL 47 · ${h}:${m}:${s}`;
}

function useUplinkCountdown() {
  const [secs, setSecs] = useState(47 * 60);
  useEffect(() => {
    const id = setInterval(() => setSecs((v) => (v <= 0 ? 47 * 60 : v - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  return `${pad(secs / 60)}:${pad(secs % 60)}`;
}

// ---------------------------------------------------------------------------
// Ambient space background
// ---------------------------------------------------------------------------
function Starfield() {
  const stars = useMemo(() => Array.from({ length: 140 }).map((_, i) => ({
    id: i,
    top: Math.random() * 100,
    left: Math.random() * 100,
    size: Math.random() * 1.6 + 0.4,
    delay: Math.random() * 5,
    dur: 2.5 + Math.random() * 3.5,
  })), []);
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full opacity-30 blur-3xl" style={{ background: "radial-gradient(circle, #22d3ee 0%, transparent 70%)" }} />
      <div className="absolute -bottom-40 -left-24 h-[28rem] w-[28rem] rounded-full opacity-20 blur-3xl" style={{ background: "radial-gradient(circle, #3b82f6 0%, transparent 70%)" }} />
      {stars.map((s) => (
        <div key={s.id} className="absolute rounded-full bg-white"
          style={{ top: `${s.top}%`, left: `${s.left}%`, width: s.size, height: s.size, animation: `aura-twinkle ${s.dur}s ease-in-out ${s.delay}s infinite` }} />
      ))}
    </div>
  );
}

function StatPill({ tone, children }) {
  const tones = {
    emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    amber: "bg-amber-500/10 text-amber-400 border-amber-500/30",
    red: "bg-red-500/10 text-red-400 border-red-500/30",
    cyan: "bg-cyan-500/10 text-cyan-400 border-cyan-500/30",
    slate: "bg-slate-500/10 text-slate-400 border-slate-500/30",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${tones[tone]}`}>
      {children}
    </span>
  );
}

function Panel({ title, icon: Icon, right, children, className = "" }) {
  return (
    <div className={`rounded-xl border border-slate-800 bg-slate-900/60 backdrop-blur-sm ${className}`}>
      {title && (
        <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-3">
          <div className="flex items-center gap-2">
            {Icon && <Icon size={14} className="text-cyan-400" />}
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300">{title}</h3>
          </div>
          {right}
        </div>
      )}
      <div className="p-4">{children}</div>
    </div>
  );
}

function Sparkbars({ data, color = "cyan" }) {
  const colors = { cyan: "bg-cyan-500", blue: "bg-blue-500", emerald: "bg-emerald-500" };
  const max = Math.max(...data, 1);
  return (
    <div className="flex h-14 items-end gap-1.5">
      {data.map((v, i) => (
        <div key={i} className={`w-full rounded-sm ${colors[color]} transition-all duration-500`}
          style={{ height: `${(v / max) * 100}%`, opacity: 0.35 + (i / data.length) * 0.65 }} />
      ))}
    </div>
  );
}

function VitalCard({ label, value, unit, tone, trend, icon: Icon, history }) {
  const toneBar = { emerald: "bg-emerald-500", blue: "bg-blue-500", cyan: "bg-cyan-500", amber: "bg-amber-500" };
  const toneText = { emerald: "text-emerald-400", blue: "text-blue-400", cyan: "text-cyan-400", amber: "text-amber-400" };
  const TrendIcon = trend > 0 ? TrendingUp : trend < 0 ? TrendingDown : Minus;
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-slate-400">
          <Icon size={13} />
          <span className="text-[10px] font-medium uppercase tracking-wider">{label}</span>
        </div>
        <TrendIcon size={12} className={trend > 0 ? "text-emerald-400" : trend < 0 ? "text-red-400" : "text-slate-600"} />
      </div>
      <div className={`font-mono text-2xl font-semibold tabular-nums ${toneText[tone]}`}>{value}{unit}</div>
      <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-slate-800">
        <div className={`h-full rounded-full ${toneBar[tone]} transition-all duration-700`} style={{ width: `${typeof value === "number" ? value : 70}%` }} />
      </div>
      {history && <div className="mt-3"><Sparkbars data={history} color={tone === "amber" ? "cyan" : tone} /></div>}
    </div>
  );
}

function SectorMap({ sectors, activeSector, onSelect, compact, lockedSectors = [], quarantinedSectors = [] }) {
  const statusColor = (s) => s === "critical" ? "#f87171" : s === "warning" ? "#fbbf24" : "#22d3ee";
  return (
    <svg viewBox="0 0 400 300" className={compact ? "h-48 w-full" : "h-80 w-full"}>
      {LINKS.map(([a, b], i) => {
        const from = sectors.find((s) => s.id === a);
        const to = sectors.find((s) => s.id === b);
        return <line key={i} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="#1e293b" strokeWidth="1.5" />;
      })}
      {sectors.map((s) => {
        const locked = lockedSectors.includes(s.id);
        const quarantined = quarantinedSectors.includes(s.id);
        return (
          <g key={s.id} onClick={() => onSelect(s.id)} className="cursor-pointer">
            {s.status && s.status !== "nominal" && (
              <circle cx={s.x} cy={s.y} r={s.r + 8} fill={statusColor(s.status)} opacity="0.18">
                <animate attributeName="r" values={`${s.r + 6};${s.r + 14};${s.r + 6}`} dur="2s" repeatCount="indefinite" />
              </circle>
            )}
            <circle cx={s.x} cy={s.y} r={s.r} fill={s.id === "command" ? "#0f172a" : "#0b1220"}
              stroke={activeSector === s.id ? "#22d3ee" : s.status ? statusColor(s.status) : "#334155"}
              strokeWidth={activeSector === s.id ? 2.5 : 1.5}
              strokeDasharray={locked || quarantined ? "4 2" : undefined} />
            {(locked || quarantined) && (
              <text x={s.x} y={s.y + 3} textAnchor="middle" style={{ fontSize: 10 }}>{locked ? "🔒" : "⚕"}</text>
            )}
            <text x={s.x} y={s.y + s.r + 14} textAnchor="middle" className="fill-slate-400" style={{ fontSize: 9, letterSpacing: "0.03em" }}>
              {s.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Bars24h({ data }) {
  const max = Math.max(...data.map((d) => Math.max(d.oxygen, d.power)), 1);
  return (
    <div className="flex h-24 items-end gap-2">
      {data.map((d, i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-0.5">
          <div className="flex w-full items-end gap-0.5" style={{ height: 80 }}>
            <div className="w-1/2 rounded-t-sm bg-blue-500/80 transition-all duration-500" style={{ height: `${(d.power / max) * 100}%` }} />
            <div className="w-1/2 rounded-t-sm bg-emerald-500/80 transition-all duration-500" style={{ height: `${(d.oxygen / max) * 100}%` }} />
          </div>
          <span className="text-[8px] text-slate-600">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

function NavItem({ icon: Icon, label, active, badge, onClick }) {
  return (
    <button onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
        active ? "bg-cyan-500/10 text-cyan-400" : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
      }`}>
      <Icon size={16} />
      <span className="flex-1 text-left">{label}</span>
      {badge > 0 && <span className="rounded-full bg-red-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-red-400">{badge}</span>}
    </button>
  );
}

function riskFor(status) {
  if (status === "critical") return 88;
  if (status === "warning") return 54;
  return 12 + Math.round(Math.random() * 8);
}

export default function AuraCommandCenter() {
  const clock = useMissionClock();
  const uplink = useUplinkCountdown();
  const [tab, setTab] = useState("home");
  const [activeSector, setActiveSector] = useState("sector4");

  const [oxygen, setOxygen] = useState(98);
  const [power, setPower] = useState(87);
  const [hull] = useState("Stable");
  const [crewCount] = useState(1200);

  const [oxHist, setOxHist] = useState([96, 97, 98, 97, 98, 99, 98]);
  const [pwHist, setPwHist] = useState([82, 85, 84, 88, 86, 87, 87]);

  const [sectors, setSectors] = useState(SECTORS.map((s) => ({ ...s, status: s.id === "sector4" ? "warning" : "nominal" })));

  const [alerts, setAlerts] = useState([
    { id: 1, sector: "Sector 4", message: "Sector 4 power dip detected", severity: "high", status: "pending", time: "SOL 47 · 14:22:00" },
    { id: 2, sector: "Bay 3", message: "O2 below threshold, Bay 3", severity: "high", status: "active", time: "SOL 47 · 14:22:00" },
    { id: 3, sector: "Solar Array", message: "Comms lag rising", severity: "low", status: "active", time: "SOL 47 · 14:22:00" },
  ]);

  const [pending, setPending] = useState({
    id: 1, sector: "Sector 4",
    message: "Sector 4 power dip detected. Rerouting reserve grid — confirm?",
    action: "Rerouting reserve grid to Sector 4", severity: "high",
  });

  const [log, setLog] = useState([
    { id: 1, time: "SOL 47 · 14:22:00", text: "AURA initialized. All systems nominal." },
    { id: 2, time: "SOL 47 · 14:22:00", text: "Sensors detected anomaly in Sector 4 — power dip." },
    { id: 3, time: "SOL 47 · 14:22:00", text: "Risk analysis complete: HIGH. Awaiting commander confirmation." },
  ]);

  const [autoThreshold, setAutoThreshold] = useState(60);
  const [overrideMode, setOverrideMode] = useState(false);
  const [failoverActive, setFailoverActive] = useState(false);
  const idRef = useRef(4);

  const [search, setSearch] = useState("");
  const [lockedSectors, setLockedSectors] = useState([]);
  const [quarantinedSectors, setQuarantinedSectors] = useState([]);
  const [evacuationActive, setEvacuationActive] = useState(false);
  const [protocolTarget, setProtocolTarget] = useState("");

  const [fleet, setFleet] = useState([
    { id: 1, name: "Repair Drone Alpha", type: "repair", status: "docked", sector: "Command", battery: 98 },
    { id: 2, name: "Repair Drone Beta", type: "repair", status: "docked", sector: "Command", battery: 91 },
    { id: 3, name: "Recon Bot Zeta", type: "recon", status: "docked", sector: "Command", battery: 100 },
    { id: 4, name: "Medical Auto-Cart", type: "medical", status: "docked", sector: "Med Bay", battery: 87 },
  ]);

  const pushLog = useCallback((text) => {
    setLog((l) => [{ id: idRef.current++, time: clock, text }, ...l].slice(0, 12));
  }, [clock]);

  // background telemetry drift
  useEffect(() => {
    const id = setInterval(() => {
      setOxygen((v) => clamp(+(v + (Math.random() - 0.5) * 1.2).toFixed(1), 80, 100));
      setPower((v) => clamp(+(v + (Math.random() - 0.5) * 1.6).toFixed(1), 55, 100));
      setOxHist((h) => [...h.slice(1), clamp(90 + Math.random() * 10, 80, 100)]);
      setPwHist((h) => [...h.slice(1), clamp(75 + Math.random() * 20, 55, 100)]);
    }, 3200);
    return () => clearInterval(id);
  }, []);

  // periodic self-diagnostic
  useEffect(() => {
    const id = setInterval(() => pushLog("Self-diagnostic pass complete. All subsystems within spec."), 42000);
    return () => clearInterval(id);
  }, [pushLog]);

  // occasional new anomaly
  useEffect(() => {
    const id = setInterval(() => {
      if (pending) return;
      if (Math.random() > 0.4) return;
      const t = ANOMALY_TEMPLATES[Math.floor(Math.random() * ANOMALY_TEMPLATES.length)];
      const newAlert = { id: idRef.current++, sector: t.sector, message: t.message, severity: t.severity, status: t.severity === "low" ? "active" : "pending", time: clock };
      setAlerts((a) => [newAlert, ...a].slice(0, 14));
      pushLog(`Sensors detected anomaly: ${t.sector} — ${t.message}`);
      const sid = SECTORS.find((s) => s.name === t.sector)?.id;
      if (sid) setSectors((ss) => ss.map((s) => s.id === sid ? { ...s, status: t.severity === "low" ? "warning" : t.severity } : s));

      if (!overrideMode && (t.severity === "low" || autoThreshold > 75)) {
        pushLog(`Low risk — AURA auto-resolved: ${t.action}.`);
        setAlerts((a) => a.map((al) => al.id === newAlert.id ? { ...al, status: "resolved" } : al));
        if (sid) setSectors((ss) => ss.map((s) => s.id === sid ? { ...s, status: "nominal" } : s));
      } else {
        if (overrideMode) pushLog(`Manual override active — queuing for commander review: ${t.message}`);
        setPending({ id: newAlert.id, sector: t.sector, message: t.message, action: t.action, severity: t.severity });
      }
    }, 9000);
    return () => clearInterval(id);
  }, [pending, autoThreshold, overrideMode, clock, pushLog]);

  function resolveSector(sectorName) {
    const sid = SECTORS.find((s) => s.name === sectorName)?.id;
    if (sid) setSectors((ss) => ss.map((s) => s.id === sid ? { ...s, status: "nominal" } : s));
  }

  function handleConfirm() {
    if (!pending) return;
    pushLog(`Commander confirmed. ${pending.action}. ${pending.sector} stabilizing.`);
    setAlerts((a) => a.map((al) => al.id === pending.id ? { ...al, status: "resolved" } : al));
    resolveSector(pending.sector);
    setPower((v) => clamp(v + 4));
    setOxygen((v) => clamp(v + 2));
    setPending(null);
  }

  function handleOverride() {
    if (!pending) return;
    pushLog(`Commander override. Manual control engaged for ${pending.sector}.`);
    setAlerts((a) => a.map((al) => al.id === pending.id ? { ...al, status: "overridden" } : al));
    resolveSector(pending.sector);
    setPending(null);
  }

  function deployDrone(droneId, targetSector) {
    const droneName = fleet.find((d) => d.id === droneId)?.name || "Unit";
    setFleet((f) => f.map((d) => d.id === droneId ? { ...d, status: "en route", sector: targetSector } : d));
    pushLog(`${droneName} dispatched to ${targetSector}. ETA 6s.`);
    setTimeout(() => {
      setFleet((f) => f.map((d) => d.id === droneId ? { ...d, status: "on site" } : d));
      pushLog(`${droneName} on site at ${targetSector}. Executing autonomous repair.`);
      setTimeout(() => {
        setFleet((f) => f.map((d) => d.id === droneId ? { ...d, status: "returning" } : d));
        pushLog(`${droneName} task complete. Returning to dock.`);
        setTimeout(() => {
          setFleet((f) => f.map((d) => d.id === droneId ? { ...d, status: "docked", sector: "Command", battery: clamp(d.battery - 6, 20, 100) } : d));
          pushLog(`${droneName} docked. Battery recharging.`);
        }, 5000);
      }, 4000);
    }, 6000);
  }

  function handleDeployDrone() {
    if (!pending) return;
    if (sectorIsRestricted(pending.sector)) { pushLog(`Deploy blocked — ${pending.sector} is locked down or quarantined.`); return; }
    const idle = fleet.find((d) => d.status === "docked");
    if (!idle) { pushLog("No response units available — all fleet currently deployed."); return; }
    const targetSector = pending.sector, pendId = pending.id;
    pushLog(`Deploying ${idle.name} to ${targetSector}. Autonomous repair sequence initiated.`);
    setAlerts((a) => a.map((al) => al.id === pendId ? { ...al, status: "resolved" } : al));
    resolveSector(targetSector);
    deployDrone(idle.id, targetSector);
    setPending(null);
  }

  function sectorIsRestricted(sectorName) {
    const sid = SECTORS.find((s) => s.name === sectorName)?.id;
    return lockedSectors.includes(sid) || quarantinedSectors.includes(sid);
  }

  function manualDeploy(droneId, targetSector) {
    if (!targetSector) return;
    if (sectorIsRestricted(targetSector)) { pushLog(`Deploy blocked — ${targetSector} is locked down or quarantined.`); return; }
    deployDrone(droneId, targetSector);
  }

  function dismissAlert(id) { setAlerts((a) => a.map((al) => al.id === id ? { ...al, status: "resolved" } : al)); }

  function runFailoverTest() {
    if (failoverActive) return;
    setFailoverActive(true);
    pushLog("Failover test initiated. Backup AI Core assuming primary role.");
    setTimeout(() => { setFailoverActive(false); pushLog("Primary AI Core restored. Failover test complete — 0 data loss."); }, 3200);
  }

  function lockdownSector() {
    if (!protocolTarget) { pushLog("Lockdown request ignored — no sector selected."); return; }
    const sid = SECTORS.find((s) => s.name === protocolTarget)?.id;
    if (!sid) return;
    setLockedSectors((l) => (l.includes(sid) ? l : [...l, sid]));
    pushLog(`Sector lockdown engaged: ${protocolTarget}. Access restricted, drone dispatch paused.`);
  }

  function releaseLockdown(sid) {
    const name = SECTORS.find((s) => s.id === sid)?.name;
    setLockedSectors((l) => l.filter((x) => x !== sid));
    pushLog(`Lockdown lifted: ${name}. Normal access restored.`);
  }

  function quarantineSector() {
    if (!protocolTarget) { pushLog("Quarantine request ignored — no sector selected."); return; }
    const sid = SECTORS.find((s) => s.name === protocolTarget)?.id;
    if (!sid) return;
    setQuarantinedSectors((l) => (l.includes(sid) ? l : [...l, sid]));
    pushLog(`Quarantine established: ${protocolTarget}. Crew movement restricted, drone dispatch paused.`);
  }

  function liftQuarantine(sid) {
    const name = SECTORS.find((s) => s.id === sid)?.name;
    setQuarantinedSectors((l) => l.filter((x) => x !== sid));
    pushLog(`Quarantine lifted: ${name}.`);
  }

  function toggleEvacuation() {
    setEvacuationActive((v) => {
      pushLog(v ? "Evacuation alert stood down. Crew resuming normal operations." : "COLONY-WIDE EVACUATION ALERT ISSUED. All personnel proceed to designated shelters.");
      return !v;
    });
  }

  function runSearch() {
    const q = search.trim().toLowerCase();
    if (!q) return;
    const navMatch = NAV.find((n) => n.label.toLowerCase().includes(q));
    if (navMatch) { setTab(navMatch.id); setSearch(""); return; }
    const sectorMatch = SECTORS.find((s) => s.name.toLowerCase().includes(q));
    if (sectorMatch) { setTab("map"); setActiveSector(sectorMatch.id); setSearch(""); return; }
    const crewMatch = CREW.find((c) => c.name.toLowerCase().includes(q));
    if (crewMatch) { setTab("crew"); setSearch(""); return; }
    pushLog(`Search: no match found for "${search}".`);
    setSearch("");
  }

  const pendingCount = alerts.filter((a) => a.status === "pending" || a.status === "active").length;
  const hullTone = hull === "Stable" ? "emerald" : "amber";

  const chartData = [
    { label: "-24h", oxygen: 92, power: 78 }, { label: "-20h", oxygen: 94, power: 82 },
    { label: "-16h", oxygen: 90, power: 75 }, { label: "-12h", oxygen: 96, power: 88 },
    { label: "-8h", oxygen: 93, power: 84 }, { label: "-4h", oxygen: 97, power: 86 },
    { label: "now", oxygen: oxygen, power: power },
  ];

  const NAV = [
    { id: "home", label: "Home", icon: Home },
    { id: "map", label: "Map", icon: MapIcon },
    { id: "mission", label: "Mission", icon: Radio },
    { id: "crew", label: "Crew", icon: HeartPulse },
    { id: "deploy", label: "Deploy", icon: Bot },
    { id: "energy", label: "Energy", icon: Zap },
    { id: "oxygen", label: "Oxygen", icon: Wind },
    { id: "systems", label: "Systems", icon: Satellite },
    { id: "alerts", label: "Alerts", icon: AlertTriangle, badge: pendingCount },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const statusTone = (s) => s === "critical" ? "red" : s === "warning" ? "amber" : s === "standby" ? "slate" : "emerald";

  return (
    <div className="relative flex h-full min-h-[760px] w-full flex-col bg-slate-950 text-slate-200" style={{ fontFamily: "Inter, ui-sans-serif, system-ui" }}>
      <Starfield />
      <div className="relative z-10 flex h-full flex-col">
        {evacuationActive && (
          <div className="flex items-center justify-between gap-3 bg-red-500/15 px-5 py-2 text-xs font-semibold text-red-300">
            <span className="flex items-center gap-2"><Siren size={13} className="animate-pulse" /> COLONY-WIDE EVACUATION ALERT ACTIVE — all personnel proceed to designated shelters.</span>
            <button onClick={toggleEvacuation} className="rounded-lg border border-red-400/40 px-2 py-1 text-[10px] hover:bg-red-500/10">Stand Down</button>
          </div>
        )}
        {/* Top bar */}
        <div className="flex items-center gap-4 border-b border-slate-800 bg-slate-950/80 px-5 py-3 backdrop-blur">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/10">
              <Radar size={16} className="text-cyan-400" />
            </div>
            <span className="font-mono text-sm font-bold tracking-[0.2em] text-slate-100">AURA</span>
          </div>
          <div className="mx-1 hidden h-5 w-px bg-slate-800 sm:block" />
          <div className="hidden items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-1.5 text-slate-500 focus-within:border-cyan-500/50 sm:flex sm:w-56">
            <Search size={13} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") runSearch(); }}
              placeholder="Search nav, sectors, crew…"
              className="w-full bg-transparent text-xs text-slate-300 placeholder:text-slate-500 focus:outline-none"
            />
          </div>
          <div className="flex-1" />
          <div className="hidden items-center gap-1.5 font-mono text-[11px] text-slate-500 lg:flex" title="Elysium Station orbital day / time">
            <Clock size={12} /> {clock}
          </div>
          <div className="hidden items-center gap-1.5 font-mono text-[11px] text-amber-400/90 md:flex" title="One-way Earth signal transit time">
            <Signal size={12} /> EARTH UPLINK {uplink}
          </div>
          <div className="hidden items-center gap-1.5 text-[11px] text-emerald-400 sm:flex">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            CORE ONLINE
          </div>
          <button className="relative rounded-lg p-2 text-slate-400 hover:bg-slate-800/60" onClick={() => setTab("alerts")}>
            <Bell size={16} />
            {pendingCount > 0 && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-red-500" />}
          </button>
          <div className="h-7 w-7 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600" />
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="hidden w-56 flex-col gap-1 overflow-y-auto border-r border-slate-800 bg-slate-950/50 p-3 sm:flex">
            {NAV.map((n) => (
              <NavItem key={n.id} icon={n.icon} label={n.label} active={tab === n.id} badge={n.badge || 0} onClick={() => setTab(n.id)} />
            ))}
            <div className="mt-auto space-y-2 rounded-lg border border-slate-800 bg-slate-900/40 p-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-500"><Orbit size={11} /> Orbital Distance</div>
              <div className="text-[11px] text-slate-400">0.014 AU · Kepler-442</div>
            </div>
          </div>

          {/* Mobile tab bar */}
          <div className="flex w-full gap-1 overflow-x-auto border-b border-slate-800 bg-slate-950/50 p-2 sm:hidden">
            {NAV.map((n) => (
              <button key={n.id} onClick={() => setTab(n.id)}
                className={`flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] ${tab === n.id ? "bg-cyan-500/10 text-cyan-400" : "text-slate-400"}`}>
                <n.icon size={13} /> {n.label}
              </button>
            ))}
          </div>

          {/* Main content */}
          <div className="flex-1 overflow-y-auto p-5">
            {tab === "home" && (
              <div className="space-y-5">
                <div>
                  <h1 className="text-lg font-semibold text-slate-100">Elysium Station — Colony Overview</h1>
                  <p className="text-xs text-slate-500">Kepler-442 orbit · Operation Lifeline · Day 47 · Earth uplink delay 47 min</p>
                </div>

                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  <VitalCard label="Oxygen" value={oxygen.toFixed(0)} unit="%" tone="emerald" trend={1} icon={Wind} history={oxHist} />
                  <VitalCard label="Power" value={power.toFixed(0)} unit="%" tone="blue" trend={power > 85 ? 1 : -1} icon={Zap} history={pwHist} />
                  <VitalCard label="Hull" value={hull} unit="" tone={hullTone} trend={0} icon={Shield} />
                  <VitalCard label="Crew" value={crewCount} unit="" tone="cyan" trend={0} icon={Users} />
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                  <Panel title="Sector Map — Elysium Station" icon={MapIcon} className="lg:col-span-2">
                    <SectorMap sectors={sectors} activeSector={activeSector} onSelect={setActiveSector} lockedSectors={lockedSectors} quarantinedSectors={quarantinedSectors} compact />
                  </Panel>

                  <Panel title="AI Assistant" icon={TowerControl}>
                    {pending ? (
                      <div className="space-y-3">
                        <StatPill tone={pending.severity === "critical" ? "red" : "amber"}>{pending.severity} risk</StatPill>
                        <p className="text-sm leading-relaxed text-slate-300">"{pending.message}"</p>
                        <div className="flex flex-col gap-2 pt-1">
                          <div className="flex gap-2">
                            <button onClick={handleConfirm} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400">
                              <Check size={13} /> Confirm
                            </button>
                            <button onClick={handleOverride} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-800">
                              <X size={13} /> Override
                            </button>
                          </div>
                          <button onClick={handleDeployDrone} className="flex items-center justify-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/5 px-3 py-2 text-xs font-semibold text-cyan-400 transition hover:bg-cyan-500/10">
                            <Bot size={13} /> Deploy Response Unit
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-2 py-6 text-center">
                        <Activity size={20} className="text-emerald-400" />
                        <p className="text-xs text-slate-500">All systems nominal.<br />No action required.</p>
                      </div>
                    )}
                  </Panel>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                  <Panel title="Threat Forecast — next 2h" icon={Radar} className="lg:col-span-2">
                    <div className="space-y-2.5">
                      {sectors.filter((s) => s.id !== "command").map((s) => {
                        const risk = riskFor(s.status);
                        return (
                          <div key={s.id} className="flex items-center gap-3">
                            <span className="w-24 shrink-0 text-[11px] text-slate-400">{s.name}</span>
                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                              <div className={`h-full rounded-full ${risk > 70 ? "bg-red-500" : risk > 40 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${risk}%` }} />
                            </div>
                            <span className="w-9 shrink-0 text-right font-mono text-[11px] text-slate-500">{risk}%</span>
                          </div>
                        );
                      })}
                    </div>
                  </Panel>

                  <Panel title="Mission Timeline" icon={Radio}>
                    <div className="relative pt-2">
                      <div className="h-1 w-full rounded-full bg-slate-800">
                        <div className="h-1 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500" style={{ width: "62%" }} />
                      </div>
                      <div className="mt-3 flex justify-between text-[10px] text-slate-500">
                        {STAGES.map((s, i) => <span key={s} className={i <= 1 ? "text-cyan-400" : ""}>{s}</span>)}
                      </div>
                    </div>
                  </Panel>
                </div>

                <Panel title="Energy / Oxygen — 24h" icon={Gauge}>
                  <div className="mb-2 flex gap-4 text-[10px] text-slate-500">
                    <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-blue-500/80" /> Power</span>
                    <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-emerald-500/80" /> Oxygen</span>
                  </div>
                  <Bars24h data={chartData} />
                </Panel>
              </div>
            )}

            {tab === "map" && (
              <div className="space-y-4">
                <h1 className="text-lg font-semibold text-slate-100">Sector Map</h1>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                  <Panel title="Elysium Station — Live Layout" icon={MapIcon} className="lg:col-span-2">
                    <SectorMap sectors={sectors} activeSector={activeSector} onSelect={setActiveSector} lockedSectors={lockedSectors} quarantinedSectors={quarantinedSectors} />
                  </Panel>
                  <Panel title="Sector Detail" icon={Waves}>
                    {(() => {
                      const s = sectors.find((x) => x.id === activeSector);
                      if (!s) return <p className="text-xs text-slate-500">Select a sector.</p>;
                      return (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="text-sm font-semibold text-slate-100">{s.name}</div>
                            <div className="flex gap-1.5">
                              {lockedSectors.includes(s.id) && <StatPill tone="red">locked</StatPill>}
                              {quarantinedSectors.includes(s.id) && <StatPill tone="cyan">quarantined</StatPill>}
                            </div>
                          </div>
                          <StatPill tone={statusTone(s.status)}>{s.status}</StatPill>
                          <p className="text-xs leading-relaxed text-slate-500">
                            {s.kind === "hub" ? "Central command node. Routes AURA directives to all connected sectors." :
                             s.kind === "power" ? "Power generation and distribution node." :
                             "Crew habitation module with life-support subsystems."}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {s.status !== "nominal" && (
                              <button onClick={() => resolveSector(s.name)} className="flex-1 rounded-lg bg-cyan-500 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400">
                                Mark Resolved
                              </button>
                            )}
                            {lockedSectors.includes(s.id) && (
                              <button onClick={() => releaseLockdown(s.id)} className="flex-1 rounded-lg border border-red-500/30 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/10">
                                Release Lockdown
                              </button>
                            )}
                            {quarantinedSectors.includes(s.id) && (
                              <button onClick={() => liftQuarantine(s.id)} className="flex-1 rounded-lg border border-cyan-500/30 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/10">
                                Lift Quarantine
                              </button>
                            )}
                            <button
                              disabled={sectorIsRestricted(s.name)}
                              onClick={() => { const idle = fleet.find((d) => d.status === "docked"); if (idle) deployDrone(idle.id, s.name); else pushLog("No response units available."); }}
                              className="flex-1 rounded-lg border border-slate-700 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40">
                              Send Drone
                            </button>
                          </div>
                        </div>
                      );
                    })()}
                  </Panel>
                </div>
              </div>
            )}

            {tab === "mission" && (
              <div className="space-y-4">
                <h1 className="text-lg font-semibold text-slate-100">Operation Lifeline</h1>
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  <Panel title="Uptime"><div className="font-mono text-2xl font-semibold text-emerald-400">99.9%</div></Panel>
                  <Panel title="Detect → Alert"><div className="font-mono text-2xl font-semibold text-cyan-400">3.2s</div></Panel>
                  <Panel title="Critical Incidents"><div className="font-mono text-2xl font-semibold text-slate-100">0</div></Panel>
                  <Panel title="Auto-Resolved">
                    <div className="font-mono text-2xl font-semibold text-blue-400">
                      {Math.round((alerts.filter((a) => a.status === "resolved").length / Math.max(alerts.length, 1)) * 100)}%
                    </div>
                  </Panel>
                </div>
                <Panel title="Mission Flow" icon={Radio}>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                    {["Sensors detect anomaly", "AURA analyzes risk", "Low risk auto-resolves / High risk alerts commander", "Human confirms, overrides, or deploys a unit", "AURA executes", "Event logged"].map((step, i, arr) => (
                      <React.Fragment key={step}>
                        <span className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2">{step}</span>
                        {i < arr.length - 1 && <ChevronRight size={13} className="text-slate-600" />}
                      </React.Fragment>
                    ))}
                  </div>
                </Panel>
                <Panel title="Event Log" icon={Activity}>
                  <div className="space-y-2">
                    {log.map((l) => (
                      <div key={l.id} className="flex gap-3 border-b border-slate-800/60 pb-2 text-xs last:border-0">
                        <span className="w-24 shrink-0 font-mono text-slate-600">{l.time}</span>
                        <span className="text-slate-400">{l.text}</span>
                      </div>
                    ))}
                  </div>
                </Panel>
              </div>
            )}

            {tab === "crew" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h1 className="text-lg font-semibold text-slate-100">Crew Comms Hub</h1>
                  <StatPill tone="emerald">{CREW.filter((c) => c.status === "online").length}/{CREW.length} online</StatPill>
                </div>
                <Panel title="Roster & Vitals" icon={HeartPulse}>
                  <div className="space-y-1">
                    {CREW.map((c) => (
                      <div key={c.id} className="flex flex-wrap items-center gap-3 rounded-lg px-2 py-2.5 text-sm hover:bg-slate-800/40">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[10px] font-semibold text-cyan-400">
                          {c.name.split(" ").map((p) => p[0]).slice(-2).join("")}
                        </div>
                        <div className="min-w-[10rem] flex-1">
                          <div className="text-slate-200">{c.name}</div>
                          <div className="text-[10px] text-slate-500">{c.role} · {c.sector}</div>
                        </div>
                        <div className="flex items-center gap-1 font-mono text-[11px] text-slate-400" title="Heart rate"><HeartPulse size={11} className="text-red-400" />{c.hr} bpm</div>
                        <div className="flex items-center gap-1 font-mono text-[11px] text-slate-400" title="Suit / cabin O2"><Wind size={11} className="text-emerald-400" />{c.o2}%</div>
                        <StatPill tone={c.status === "online" ? "emerald" : c.status === "eva" ? "amber" : "slate"}>{c.status}</StatPill>
                        <button onClick={() => pushLog(`Comm link opened with ${c.name}.`)} className="rounded-lg border border-slate-700 px-2.5 py-1 text-[10px] text-slate-400 hover:bg-slate-800">Hail</button>
                      </div>
                    ))}
                  </div>
                </Panel>
              </div>
            )}

            {tab === "deploy" && (
              <div className="space-y-4">
                <h1 className="text-lg font-semibold text-slate-100">Deployable Response Units</h1>
                <p className="text-xs text-slate-500">Autonomous drones AURA can dispatch ahead of, or instead of, a human response — cutting resolution time from minutes to seconds.</p>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {fleet.map((d) => (
                    <Panel key={d.id} title={d.name} icon={Bot} right={<StatPill tone={d.status === "docked" ? "emerald" : d.status === "on site" ? "cyan" : "amber"}>{d.status}</StatPill>}>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span>Location</span><span className="font-mono text-slate-300">{d.sector}</span>
                        </div>
                        <div>
                          <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500">
                            <span>Battery</span><span className="font-mono text-slate-300">{d.battery}%</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                            <div className="h-full rounded-full bg-cyan-500" style={{ width: `${d.battery}%` }} />
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <select id={`deploy-select-${d.id}`} defaultValue="" className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-[11px] text-slate-300">
                            <option value="" disabled>Target sector…</option>
                            {SECTORS.filter((s) => s.id !== "command").map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
                          </select>
                          <button
                            disabled={d.status !== "docked"}
                            onClick={() => { const sel = document.getElementById(`deploy-select-${d.id}`); manualDeploy(d.id, sel.value); }}
                            className="rounded-lg bg-cyan-500 px-3 py-1.5 text-[11px] font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-500">
                            Deploy
                          </button>
                        </div>
                      </div>
                    </Panel>
                  ))}
                </div>
              </div>
            )}

            {tab === "energy" && (
              <div className="space-y-4">
                <h1 className="text-lg font-semibold text-slate-100">Energy Systems</h1>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                  <VitalCard label="Grid Power" value={power.toFixed(0)} unit="%" tone="blue" trend={1} icon={Zap} history={pwHist} />
                  <Panel title="Reserve Grid" icon={Gauge}><div className="font-mono text-2xl font-semibold text-cyan-400">Standby</div><p className="mt-1 text-xs text-slate-500">Ready for auto-reroute on demand.</p></Panel>
                  <Panel title="Solar Array Output" icon={Zap}><div className="font-mono text-2xl font-semibold text-emerald-400">Nominal</div><p className="mt-1 text-xs text-slate-500">Kepler-442 exposure: 71% cycle.</p></Panel>
                </div>
                <Panel title="Power — 24h Trend" icon={Gauge}><Bars24h data={chartData} /></Panel>
              </div>
            )}

            {tab === "oxygen" && (
              <div className="space-y-4">
                <h1 className="text-lg font-semibold text-slate-100">Life Support — Oxygen</h1>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                  <VitalCard label="O2 Concentration" value={oxygen.toFixed(0)} unit="%" tone="emerald" trend={1} icon={Wind} history={oxHist} />
                  <Panel title="Scrubbers" icon={Wind}><div className="font-mono text-2xl font-semibold text-emerald-400">6 / 6</div><p className="mt-1 text-xs text-slate-500">All units operating within spec.</p></Panel>
                  <Panel title="Bay 3 Status" icon={Waves}><div className="font-mono text-2xl font-semibold text-slate-100">Monitored</div><p className="mt-1 text-xs text-slate-500">Last flagged sector — now stable.</p></Panel>
                </div>
                <Panel title="Oxygen — 24h Trend" icon={Gauge}><Bars24h data={chartData} /></Panel>
              </div>
            )}

            {tab === "systems" && (
              <div className="space-y-4">
                <h1 className="text-lg font-semibold text-slate-100">Systems & Reliability</h1>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                  <Panel title="Orbital Telemetry" icon={Orbit} className="lg:col-span-2">
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                      {[
                        ["Altitude", "812 km"], ["Velocity", "7.66 km/s"], ["Orbital Period", "5.4 hrs"], ["Distance", "0.014 AU"],
                      ].map(([k, v]) => (
                        <div key={k}>
                          <div className="text-[10px] uppercase tracking-wider text-slate-500">{k}</div>
                          <div className="font-mono text-sm text-cyan-400">{v}</div>
                        </div>
                      ))}
                    </div>
                  </Panel>
                  <Panel title="AI Core Redundancy" icon={Satellite}>
                    <div className="space-y-2 text-[11px]">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Primary Core</span>
                        <StatPill tone={failoverActive ? "amber" : "emerald"}>{failoverActive ? "standby" : "active"}</StatPill>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Backup Core</span>
                        <StatPill tone={failoverActive ? "emerald" : "slate"}>{failoverActive ? "active" : "standby"}</StatPill>
                      </div>
                    </div>
                    <button onClick={runFailoverTest} disabled={failoverActive} className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700 py-2 text-[11px] text-slate-300 hover:bg-slate-800 disabled:opacity-50">
                      <RotateCw size={12} className={failoverActive ? "animate-spin" : ""} /> {failoverActive ? "Failover in progress…" : "Run Failover Test"}
                    </button>
                  </Panel>
                </div>
                <Panel title="Subsystem Diagnostics" icon={Gauge}>
                  <div className="space-y-2">
                    {SUBSYSTEMS.map((s) => (
                      <div key={s.name} className="flex items-center justify-between border-b border-slate-800/60 py-2 text-xs last:border-0">
                        <span className="text-slate-300">{s.name}</span>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-slate-500">{s.uptime}% uptime</span>
                          <StatPill tone={statusTone(s.status)}>{s.status}</StatPill>
                        </div>
                      </div>
                    ))}
                  </div>
                </Panel>
              </div>
            )}

            {tab === "alerts" && (
              <div className="space-y-4">
                <h1 className="text-lg font-semibold text-slate-100">Alerts</h1>
                <Panel title="Emergency Protocols" icon={Siren}>
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <select value={protocolTarget} onChange={(e) => setProtocolTarget(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-[11px] text-slate-300">
                      <option value="">Target sector…</option>
                      {SECTORS.filter((s) => s.id !== "command").map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
                    </select>
                    <button onClick={lockdownSector} className="flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/5 px-3 py-2 text-xs text-red-300 hover:bg-red-500/10">
                      <Lock size={12} /> Lockdown Sector
                    </button>
                    <button onClick={quarantineSector} className="flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/5 px-3 py-2 text-xs text-cyan-300 hover:bg-cyan-500/10">
                      <LifeBuoy size={12} /> Quarantine Bay
                    </button>
                    <button onClick={toggleEvacuation} className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs ${evacuationActive ? "border-amber-400/50 bg-amber-500/15 text-amber-200" : "border-amber-500/30 bg-amber-500/5 text-amber-300 hover:bg-amber-500/10"}`}>
                      <Siren size={12} /> {evacuationActive ? "Stand Down Evacuation" : "Evacuation Alert"}
                    </button>
                  </div>
                  {(lockedSectors.length > 0 || quarantinedSectors.length > 0) && (
                    <div className="space-y-1.5 border-t border-slate-800/80 pt-3">
                      {lockedSectors.map((sid) => {
                        const name = SECTORS.find((s) => s.id === sid)?.name;
                        return (
                          <div key={`lock-${sid}`} className="flex items-center justify-between text-xs">
                            <span className="flex items-center gap-1.5 text-red-300"><Lock size={11} /> {name} — locked down</span>
                            <button onClick={() => releaseLockdown(sid)} className="rounded-lg border border-slate-700 px-2 py-1 text-[10px] text-slate-400 hover:bg-slate-800">Release</button>
                          </div>
                        );
                      })}
                      {quarantinedSectors.map((sid) => {
                        const name = SECTORS.find((s) => s.id === sid)?.name;
                        return (
                          <div key={`q-${sid}`} className="flex items-center justify-between text-xs">
                            <span className="flex items-center gap-1.5 text-cyan-300"><LifeBuoy size={11} /> {name} — quarantined</span>
                            <button onClick={() => liftQuarantine(sid)} className="rounded-lg border border-slate-700 px-2 py-1 text-[10px] text-slate-400 hover:bg-slate-800">Lift</button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </Panel>
                <div className="space-y-2">
                  {alerts.map((a) => (
                    <div key={a.id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3">
                      <div className="flex items-center gap-3">
                        <AlertTriangle size={14} className={a.severity === "critical" ? "text-red-400" : a.severity === "high" ? "text-amber-400" : "text-slate-500"} />
                        <div>
                          <div className="text-sm text-slate-200">{a.message}</div>
                          <div className="text-[10px] text-slate-500">{a.sector} · {a.time}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatPill tone={a.status === "resolved" ? "emerald" : a.status === "overridden" ? "cyan" : a.status === "pending" ? "amber" : "red"}>{a.status}</StatPill>
                        {a.status === "active" && (
                          <button onClick={() => dismissAlert(a.id)} className="rounded-lg border border-slate-700 px-2 py-1 text-[10px] text-slate-400 hover:bg-slate-800">Dismiss</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "settings" && (
              <div className="max-w-lg space-y-5">
                <h1 className="text-lg font-semibold text-slate-100">Settings</h1>
                <Panel title="Automation Threshold" icon={Shield}>
                  <p className="mb-3 text-xs text-slate-500">Anomalies below this confidence score are auto-resolved without commander confirmation.</p>
                  <input type="range" min="0" max="100" value={autoThreshold} onChange={(e) => setAutoThreshold(+e.target.value)} className="w-full accent-cyan-500" />
                  <div className="mt-1 font-mono text-sm text-cyan-400">{autoThreshold}%</div>
                </Panel>
                <Panel title="Manual Override Mode" icon={Settings}>
                  <button onClick={() => setOverrideMode((v) => !v)} className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${overrideMode ? "border-cyan-500/40 bg-cyan-500/10 text-cyan-400" : "border-slate-700 text-slate-400"}`}>
                    {overrideMode ? "Enabled" : "Disabled"}
                  </button>
                  <p className="mt-2 text-xs text-slate-500">When enabled, AURA queues every recommendation for commander review — including low-risk events.</p>
                </Panel>
                <Panel title="Data Backup" icon={Satellite}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Last snapshot to Earth relay</span>
                    <span className="font-mono text-slate-300">18 min ago</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Backup integrity</span>
                    <span className="font-mono text-emerald-400">100%</span>
                  </div>
                </Panel>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
