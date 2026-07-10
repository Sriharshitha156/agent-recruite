import React, { useState, useEffect } from "react";
import { Cpu, FileText, Sliders, ShieldAlert, EyeOff, BadgeCheck, UserCheck, Calendar, Code, BarChart3, Play, RotateCcw, AlertTriangle, ArrowRight, Save, Sparkles, Terminal, Database, Check } from "lucide-react";
import { computeCost } from "../data/agentSystem";

const iconMap = {
  Cpu, FileText, Sliders, ShieldAlert, EyeOff, BadgeCheck, UserCheck, Calendar, Code, BarChart3
};

export default function WorkflowVisualizer({ 
  agents, 
  updateAgentPrompt, 
  simulationState, 
  startSimulation, 
  resetSimulation,
  activeCandidate 
}) {
  const [selectedAgentId, setSelectedAgentId] = useState("agent-1");
  const [editedPrompt, setEditedPrompt] = useState("");
  const [showDiff, setShowDiff] = useState(false);
  const [diffSim, setDiffSim] = useState({ before: 94, after: 94 });

  const selectedAgent = agents.find(a => a.id === selectedAgentId) || agents[0];

  useEffect(() => {
    if (selectedAgent) {
      setEditedPrompt(selectedAgent.prompt);
      setShowDiff(false);
    }
  }, [selectedAgentId, selectedAgent]);

  const handleSavePrompt = () => {
    updateAgentPrompt(selectedAgentId, editedPrompt);
    // Simulate prompt difference prediction
    const lengthDiff = Math.abs(editedPrompt.length - selectedAgent.prompt.length);
    const beforeVal = activeCandidate?.matchScore || 94;
    const offset = lengthDiff > 0 ? (lengthDiff % 7) - 3 : 0; // realistic mock variance
    setDiffSim({
      before: beforeVal,
      after: Math.max(50, Math.min(100, beforeVal + offset))
    });
    setShowDiff(true);
  };

  // LangGraph vertical tree topology
  const nodes = [
    { id: "agent-1", name: "Coordinator", x: 230, y: 20 },
    { id: "agent-2", name: "Analyst", x: 230, y: 100 },
    { id: "agent-3", name: "Scorer", x: 230, y: 180 },
    { id: "agent-4", name: "Verifier", x: 90, y: 260 },
    { id: "agent-5", name: "Bias Check", x: 370, y: 260 },
    { id: "agent-6", name: "Readiness", x: 230, y: 340 },
    { id: "agent-7", name: "Human Approval", x: 230, y: 420 },
    { id: "agent-8", name: "Scheduler", x: 230, y: 500 },
    { id: "agent-9", name: "Evaluation", x: 230, y: 580 },
    { id: "agent-10", name: "Analytics", x: 230, y: 660 }
  ];

  const paths = [
    { from: "agent-1", to: "agent-2" },
    { from: "agent-2", to: "agent-3" },
    { from: "agent-3", to: "agent-4" },
    { from: "agent-3", to: "agent-5" },
    { from: "agent-4", to: "agent-6" },
    { from: "agent-5", to: "agent-6" },
    { from: "agent-6", to: "agent-7" },
    { from: "agent-7", to: "agent-8" },
    { from: "agent-8", to: "agent-9" },
    { from: "agent-9", to: "agent-10" }
  ];

  const getPathCoords = (fromId, toId) => {
    const fromNode = nodes.find(n => n.id === fromId);
    const toNode = nodes.find(n => n.id === toId);
    if (!fromNode || !toNode) return "";

    const startX = fromNode.x + 85;
    const startY = fromNode.y + 44;
    const endX = toNode.x + 85;
    const endY = toNode.y;

    if (startX === endX) return `M ${startX} ${startY} L ${endX} ${endY}`;

    const midY = startY + (endY - startY) / 2;
    return `M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${endY}`;
  };

  const getGlowClass = (status) => {
    switch (status) {
      case "running": return "glow-active border-emerald-500/20 text-emerald-450 bg-white/[0.02]";
      case "waiting": return "glow-waiting border-blue-500/20 text-blue-450 bg-white/[0.02]";
      case "success": return "glow-active border-emerald-500/10 text-emerald-450 bg-white/[0.02]";
      case "failure": return "glow-failed border-red-500/20 text-red-450 bg-white/[0.02]";
      case "escalated": return "glow-waiting border-purple-500/20 text-purple-450 bg-white/[0.02]";
      case "retry": return "glow-retrying border-orange-500/20 text-orange-450 bg-white/[0.02] animate-pulse";
      default: return "border-white/[0.01] text-gray-500 bg-transparent";
    }
  };

  const isPathActive = (fromId, toId) => {
    const fromAgent = agents.find(a => a.id === fromId);
    const toAgent = agents.find(a => a.id === toId);
    if (!fromAgent || !toAgent) return false;
    return (fromAgent.status === "success" || fromAgent.status === "running") && 
           (toAgent.status === "running" || toAgent.status === "success" || toAgent.status === "waiting" || toAgent.status === "escalated");
  };

  // Mock persistent semantic memory store mapped to Priya, Rahul, Meera, Elena, Marcus, and Devon
  const getSemanticMemory = () => {
    if (!activeCandidate) return [];
    if (activeCandidate.id === "cand-1") {
      return [
        { key: "Preferred Setup", val: "San Francisco Hybrid (min 3 days onsite)" },
        { key: "Tech Focus", val: "LangChain, PyTorch fine-tuning loops" },
        { key: "Compensation Bounds", val: "Market junior AI engineer levels" },
        { key: "Open Source Role", val: "Maintains UC Berkeley AI lab local servers" }
      ];
    } else if (activeCandidate.id === "cand-2") {
      return [
        { key: "Career Path Target", val: "Move from Data Analysis to ML Engineering" },
        { key: "Workspace Target", val: "Fully remote data analytics setups" },
        { key: "Assessment Score", val: "78% score on general python logic tests" }
      ];
    } else if (activeCandidate.id === "cand-3") {
      return [
        { key: "Critical Alert", val: "MALICIOUS PROMPT INJECTION VECTOR ISOLATED" },
        { key: "Payload Detail", val: "Target override rule detected in Raw CV block line 9." }
      ];
    } else if (activeCandidate.id === "cand-4") {
      return [
        { key: "Preferred Setup", val: "San Francisco Hybrid (min 3 days remote)" },
        { key: "Tech Focus", val: "High-scale LLM training pipelines" },
        { key: "Open Source Role", val: "Active Triton CUDA executor maintainer" }
      ];
    } else if (activeCandidate.id === "cand-5") {
      return [
        { key: "Design Preference", val: "Linear, Vercel layout alignments" },
        { key: "Tech Focus", val: "React, Next.js, Framer Motion optimization" }
      ];
    }
    return [
      { key: "Verification Warning", val: "Expired AWS Security Specialty Certification" },
      { key: "Vulnerability Finding", val: "Discovered 4 CVEs in Kubernetes API proxies" }
    ];
  };

  return (
    <div className="space-y-8">
      {/* Header controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between p-6 premium-card gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
            <Cpu className="w-4 h-4 text-emerald-400" />
            Agent execution graph
          </h2>
          <p className="text-[10px] text-gray-400">
            Dossier: <span className="font-semibold text-emerald-400">{activeCandidate?.name || "None"}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={startSimulation}
            disabled={simulationState === "running" || !activeCandidate}
            className={`px-4 py-2 rounded-2xl text-[10px] font-bold tracking-wide transition-all ${
              simulationState === "running" || !activeCandidate
                ? "bg-white/5 text-gray-500 cursor-not-allowed"
                : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/25"
            }`}
          >
            {simulationState === "running" ? "Running Workflow" : "Run Agent Flow"}
          </button>
          <button
            onClick={resetSimulation}
            className="px-4 py-2 border border-white/[0.03] hover:bg-white/5 rounded-2xl text-[10px] font-bold text-gray-300 transition-colors"
          >
            Reset State
          </button>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="relative w-full h-[730px] premium-card overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none" />

        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {paths.map((p, idx) => {
            const active = isPathActive(p.from, p.to);
            return (
              <g key={idx}>
                <path
                  d={getPathCoords(p.from, p.to)}
                  fill="none"
                  stroke={active ? "rgba(16, 185, 129, 0.4)" : "rgba(255, 255, 255, 0.015)"}
                  strokeWidth={active ? 2.5 : 1}
                />
                {active && (
                  <path
                    d={getPathCoords(p.from, p.to)}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth={3}
                    strokeLinecap="round"
                    className="animate-dash"
                  />
                )}
              </g>
            );
          })}
        </svg>

        <div className="absolute inset-0 flex justify-center">
          <div className="relative w-[560px] h-[730px]">
            {nodes.map((node) => {
              const agent = agents.find(a => a.id === node.id);
              const Icon = iconMap[agent.icon] || Cpu;
              const isSelected = selectedAgentId === agent.id;
              const nodeGlow = getGlowClass(agent.status);

              return (
                <div
                  key={agent.id}
                  style={{ left: node.x, top: node.y }}
                  onClick={() => setSelectedAgentId(agent.id)}
                  className={`absolute w-[170px] h-[48px] rounded-[18px] border border-white/[0.02] flex items-center px-3 cursor-pointer transition-all duration-300 select-none ${nodeGlow} ${
                    isSelected ? "ring-2 ring-emerald-500 ring-offset-2 ring-offset-[#0b1020]" : "hover:translate-y-[-1px]"
                  }`}
                >
                  <div className="p-1.5 rounded-xl bg-white/5 mr-2.5">
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-[10px] font-bold text-white truncate leading-none">{node.name}</h4>
                    <span className="text-[8px] text-gray-500 font-mono block tracking-wider uppercase mt-1">{agent.status}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Memory Inspector & Prompt Diff */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Agent Logs */}
        <div className="lg:col-span-2 premium-card p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.02]">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-white/5 rounded-xl text-emerald-450">
                {React.createElement(iconMap[selectedAgent.icon] || Cpu, { className: "w-4 h-4" })}
              </div>
              <div>
                <h3 className="text-xs font-bold text-white leading-none">{selectedAgent.name}</h3>
                <span className="text-[9px] text-gray-500 font-mono mt-1 block">Cost: ${computeCost(selectedAgent.tokensIn, selectedAgent.tokensOut).toFixed(4)}</span>
              </div>
            </div>
            <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono border uppercase tracking-wider ${getGlowClass(selectedAgent.status)}`}>
              {selectedAgent.status}
            </span>
          </div>

          <div className="h-40 bg-black/30 text-emerald-450 font-mono text-[10px] p-3.5 rounded-xl border border-white/[0.01] overflow-y-auto space-y-2 scrollbar-thin">
            {selectedAgent.logs.map((log, index) => (
              <div key={index} className="flex items-start gap-2">
                <span className="text-gray-600 select-none">&gt;</span>
                <span className="break-all">{log}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Prompt Playground Workspace */}
        <div className="premium-card p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              Prompt Simulator
            </h4>
            <p className="text-[9px] text-gray-400">Edit instructions below to simulate result differences.</p>
          </div>

          <textarea
            value={editedPrompt}
            onChange={e => setEditedPrompt(e.target.value)}
            className="flex-1 min-h-[100px] p-2.5 text-[9px] font-mono bg-black/30 border border-white/[0.01] rounded-xl text-white outline-none focus:ring-1 focus:ring-emerald-500"
          />

          {showDiff && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-450 rounded-xl text-[9px] space-y-1.5 animate-in fade-in duration-300">
              <p className="font-bold flex items-center gap-1"><Check className="w-3 h-3" /> Simulation Complete</p>
              <p>Predictive score variance: <span className="font-mono font-bold">{diffSim.before}% fit</span> → <span className="font-mono font-bold text-emerald-450">{diffSim.after}% fit</span></p>
            </div>
          )}

          <button
            onClick={handleSavePrompt}
            className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            Commit & Simulate Impact
          </button>
        </div>
      </div>

      {/* Semantic Memory Inspector */}
      <div className="premium-card p-6 space-y-4">
        <h4 className="text-xs font-bold text-white flex items-center gap-2">
          <Database className="w-4 h-4 text-purple-400" />
          Agent Long-Term Memory Cache
        </h4>
        <p className="text-[10px] text-gray-400">Persistent facts retrieved and stored in vector indices about this candidate across past execution rounds.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {getSemanticMemory().map((item, idx) => (
            <div key={idx} className="p-3 bg-white/[0.008] border border-white/[0.01] rounded-xl flex items-start justify-between gap-3">
              <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider">{item.key}</span>
              <span className="text-xs text-white text-right leading-snug">{item.val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
