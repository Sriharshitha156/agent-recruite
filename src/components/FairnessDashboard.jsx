import React from "react";
import { ShieldCheck, Heart, UserX, Scale, BarChart3, AlertCircle, RefreshCw } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function FairnessDashboard({ activeCandidate }) {
  // Global aggregate stats
  const aggregateMetrics = {
    genderNeutrality: 97.4,
    nameNeutrality: 100.0,
    overallDiversity: 84.5,
    biasIndex: 2.8 // scale 0-10, lower is better
  };

  const candidate = activeCandidate;

  // Mock data for the chart comparing our candidates' neutrality scores
  const comparisonData = [
    { name: "Elena Rostova", "Gender Neutrality": 98, "Name Neutrality": 100, "Diversity Contribution": 89 },
    { name: "Marcus Vance", "Gender Neutrality": 96, "Name Neutrality": 100, "Diversity Contribution": 72 },
    { name: "Devon Reynolds", "Gender Neutrality": 97, "Name Neutrality": 100, "Diversity Contribution": 65 },
    { name: "Priyah Patel", "Gender Neutrality": 99, "Name Neutrality": 100, "Diversity Contribution": 94 },
    { name: "Alexei Volkov", "Gender Neutrality": 98, "Name Neutrality": 100, "Diversity Contribution": 40 }
  ];

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Gender Neutrality */}
        <div className="glass-panel p-4 rounded-xl border border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Gender Neutrality</span>
            <span className="text-xl font-bold font-mono text-blue-500">
              {candidate ? `${candidate.fairness.genderNeutrality}%` : `${aggregateMetrics.genderNeutrality}%`}
            </span>
            <span className="text-[9px] text-emerald-500 block">✓ Exceeded 95% target</span>
          </div>
          <div className="p-2.5 bg-blue-500/10 rounded-lg text-blue-500">
            <Heart className="w-5 h-5" />
          </div>
        </div>

        {/* Name Neutrality */}
        <div className="glass-panel p-4 rounded-xl border border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Name Scrub Index</span>
            <span className="text-xl font-bold font-mono text-purple-500">
              {candidate ? `${candidate.fairness.nameNeutrality}%` : `${aggregateMetrics.nameNeutrality}%`}
            </span>
            <span className="text-[9px] text-emerald-500 block">✓ 100% PII scrubbed</span>
          </div>
          <div className="p-2.5 bg-purple-500/10 rounded-lg text-purple-500">
            <UserX className="w-5 h-5" />
          </div>
        </div>

        {/* Diversity Score */}
        <div className="glass-panel p-4 rounded-xl border border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Diversity Yield</span>
            <span className="text-xl font-bold font-mono text-emerald-500">
              {candidate ? `${candidate.fairness.diversityContribution}%` : `${aggregateMetrics.overallDiversity}%`}
            </span>
            <span className="text-[9px] text-gray-400 block">Calculated via background mix</span>
          </div>
          <div className="p-2.5 bg-emerald-500/10 rounded-lg text-emerald-500">
            <Scale className="w-5 h-5" />
          </div>
        </div>

        {/* Bias Index */}
        <div className="glass-panel p-4 rounded-xl border border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Pipeline Bias Score</span>
            <span className="text-xl font-bold font-mono text-red-500">
              {candidate ? `${candidate.fairness.biasScore}%` : `${aggregateMetrics.biasIndex}%`}
            </span>
            <span className="text-[9px] text-emerald-500 block">↓ Goal is &lt;5% (Low)</span>
          </div>
          <div className="p-2.5 bg-red-500/10 rounded-lg text-red-500">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Graphs and Safeguards Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recharts chart */}
        <div className="lg:col-span-2 glass-panel p-5 rounded-xl border border-gray-200 dark:border-gray-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-800">
            <h3 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-500" />
              Neutrality Comparisons Across Candidates
            </h3>
            <span className="text-[10px] text-gray-400 font-mono">Live telemetry</span>
          </div>
          <div className="h-64 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} />
                <YAxis stroke="#94a3b8" domain={[0, 100]} fontSize={9} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "rgba(15, 23, 42, 0.9)", 
                    borderColor: "rgba(255, 255, 255, 0.1)",
                    borderRadius: "8px",
                    color: "#fff"
                  }} 
                />
                <Legend wrapperStyle={{ fontSize: 9 }} />
                <Bar dataKey="Gender Neutrality" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Diversity Contribution" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Active Safeguards */}
        <div className="glass-panel p-5 rounded-xl border border-gray-200 dark:border-gray-800 space-y-4">
          <h3 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider pb-3 border-b border-gray-200 dark:border-gray-800">
            Bias Mitigation Safeguards
          </h3>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">PII Scrubbing Engine</h4>
                <p className="text-[10px] text-gray-400 leading-relaxed">
                  Automatically isolates and strips names, locations, and personal identifiers prior to Resume Analyst evaluation.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">Semantic Neutralization</h4>
                <p className="text-[10px] text-gray-400 leading-relaxed">
                  Converts gender-specific pronouns and organizational keywords to neutral equivalents to eliminate legacy hiring pattern biases.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">Adversarial Red Team Audits</h4>
                <p className="text-[10px] text-gray-400 leading-relaxed">
                  Regular injection audits to verify that the scoring weights remain completely calibrated on factual tech requirements.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
