import React from "react";
import { Info, HelpCircle, CheckCircle2, ShieldCheck, AlertCircle, Sparkles } from "lucide-react";

export default function ExplainabilityPanel({ candidate }) {
  if (!candidate) {
    return (
      <div className="glass-panel p-5 rounded-xl border border-gray-200 dark:border-gray-800 text-center text-gray-500 text-xs">
        No candidate selected. Choose a candidate to inspect AI explanations.
      </div>
    );
  }

  const { decision, why, evidence, confidence, alternatives } = candidate.explainability;

  // Timeline stage config
  const getTimelineStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-500/10" />;
      case "failed":
        return <AlertCircle className="w-5 h-5 text-red-500 fill-red-500/10" />;
      case "waiting":
        return <HelpCircle className="w-5 h-5 text-yellow-500 fill-yellow-500/10 animate-pulse" />;
      default:
        return <div className="w-5 h-5 rounded-full border-2 border-gray-300 dark:border-gray-700 bg-white dark:bg-slate-900" />;
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Explainability Breakdown */}
      <div className="glass-panel p-5 rounded-xl border border-gray-200 dark:border-gray-800 space-y-4">
        <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-3">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-500 animate-pulse" />
            AI Explainability Report
          </h3>
          <span className="text-[10px] bg-purple-500/10 text-purple-500 border border-purple-500/25 px-2 py-0.5 rounded-full font-semibold">
            Agent-Generated Decision Log
          </span>
        </div>

        <div className="space-y-3.5 text-xs">
          <div>
            <span className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Recommended Action</span>
            <p className="font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-500" />
              {decision}
            </p>
          </div>

          <div>
            <span className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Reasoning Analysis</span>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed bg-gray-50/50 dark:bg-slate-900/50 p-3 rounded-lg border border-gray-100 dark:border-slate-850">
              {why}
            </p>
          </div>

          <div>
            <span className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Supporting Evidence Ledger</span>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed font-mono text-[11px] bg-slate-950 text-emerald-400 p-2.5 rounded-lg border border-slate-900">
              {evidence}
            </p>
          </div>

          <div>
            <span className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Risk Profile & Alternatives</span>
            <p className="text-gray-600 dark:text-gray-400 italic">
              {alternatives}
            </p>
          </div>
        </div>

        {/* Confidence Meter */}
        <div className="pt-3 border-t border-gray-200 dark:border-gray-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Decision Confidence Index</span>
            <span className="font-bold font-mono text-purple-500">{confidence}%</span>
          </div>
          <div className="w-full h-2.5 bg-gray-100 dark:bg-slate-900 rounded-full overflow-hidden border border-gray-200 dark:border-slate-800">
            <div 
              style={{ width: `${confidence}%` }}
              className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full transition-all duration-500"
            />
          </div>
        </div>
      </div>

      {/* Recruitment Timeline */}
      <div className="glass-panel p-5 rounded-xl border border-gray-200 dark:border-gray-800 flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-3">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            Recruitment Timeline
          </h3>
          <span className="text-[9px] text-gray-400 font-mono">Real-time status</span>
        </div>

        {/* Timeline List */}
        <div className="flex-1 space-y-4 relative py-2">
          {/* Vertical connecting line */}
          <div className="absolute left-[9px] top-4 bottom-4 w-0.5 bg-gray-200 dark:bg-gray-800" />

          {candidate.timeline.map((item, index) => {
            const isCompleted = item.status === "completed";
            return (
              <div key={index} className="flex items-start gap-4 relative z-10">
                <div className="bg-white dark:bg-slate-950 rounded-full p-0.5">
                  {getTimelineStatusIcon(item.status)}
                </div>
                <div className="space-y-0.5 flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className={`text-xs font-bold ${
                      isCompleted 
                        ? "text-gray-800 dark:text-gray-200" 
                        : item.status === "failed" 
                          ? "text-red-500" 
                          : "text-gray-400"
                    }`}>
                      {item.stage}
                    </h4>
                    <span className="text-[9px] text-gray-400 font-mono">{item.date}</span>
                  </div>
                  <p className="text-[10px] text-gray-400 flex items-center gap-1">
                    Processed by: <span className="text-gray-500 dark:text-gray-300 font-mono">{item.agent}</span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
