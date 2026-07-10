import React, { useState, useEffect, useRef } from "react";
import { Search, Terminal, Sliders, Eye, Calendar, Settings, X, Cpu, Moon, Sun, ShieldAlert, BarChart3, HelpCircle } from "lucide-react";

export default function CommandPalette({ isOpen, onClose, navigateTo, activeTab, toggleDarkMode, darkMode, startSimulation }) {
  const [search, setSearch] = useState("");
  const paletteRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const commands = [
    { id: "dash", label: "Go to Dashboard", category: "Navigation", icon: Cpu, action: () => navigateTo("dashboard") },
    { id: "exp", label: "Go to Candidate Explorer", category: "Navigation", icon: Eye, action: () => navigateTo("explorer") },
    { id: "flow", label: "Go to Workflow Visualizer", category: "Navigation", icon: Sliders, action: () => navigateTo("visualizer") },
    { id: "cal", label: "Go to Scheduler", category: "Navigation", icon: Calendar, action: () => navigateTo("scheduler") },
    { id: "an", label: "Go to Analytics & Costs", category: "Navigation", icon: BarChart3, action: () => navigateTo("analytics") },
    { id: "play", label: "Go to Prompt Playground", category: "Navigation", icon: Settings, action: () => navigateTo("playground") },
    { id: "sec", label: "Go to Red Team Security", category: "Navigation", icon: ShieldAlert, action: () => navigateTo("verification") },
    { id: "sim", label: "Trigger Agent Pipeline Simulation", category: "System Actions", icon: Terminal, action: () => { startSimulation(); onClose(); } },
    { id: "dark", label: `Switch to ${darkMode ? "Light" : "Dark"} Mode`, category: "System Actions", icon: darkMode ? Sun : Moon, action: () => { toggleDarkMode(); onClose(); } }
  ];

  const filteredCommands = commands.filter(cmd =>
    cmd.label.toLowerCase().includes(search.toLowerCase()) ||
    cmd.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div 
        ref={paletteRef}
        className="w-full max-w-xl glass-panel rounded-xl shadow-2xl border border-white/10 dark:border-white/5 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center px-4 py-3 border-b border-gray-200 dark:border-gray-800">
          <Search className="w-5 h-5 text-gray-400 mr-3" />
          <input
            autoFocus
            type="text"
            placeholder="Type a command or search screens... (Esc to close)"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 bg-transparent border-0 outline-none text-gray-900 dark:text-gray-100 placeholder-gray-400 text-sm font-sans"
          />
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-xs font-mono font-medium text-gray-400 bg-gray-100 dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-700">ESC</kbd>
        </div>

        <div className="max-h-[300px] overflow-y-auto p-2">
          {filteredCommands.length === 0 ? (
            <div className="py-6 text-center text-gray-500 dark:text-gray-400 text-sm">
              No matching commands found.
            </div>
          ) : (
            <div>
              {["Navigation", "System Actions"].map(category => {
                const categoryCmds = filteredCommands.filter(c => c.category === category);
                if (categoryCmds.length === 0) return null;
                return (
                  <div key={category}>
                    <div className="px-3 py-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                      {category}
                    </div>
                    {categoryCmds.map(cmd => {
                      const Icon = cmd.icon;
                      return (
                        <button
                          key={cmd.id}
                          onClick={() => {
                            cmd.action();
                            onClose();
                          }}
                          className="w-full flex items-center px-3 py-2.5 rounded-lg text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600 transition-colors group"
                        >
                          <Icon className="w-4 h-4 mr-3 text-gray-400 group-hover:text-white" />
                          <span className="flex-1">{cmd.label}</span>
                          <span className="text-xs text-gray-400 group-hover:text-blue-200 font-mono">⌘K</span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div className="px-4 py-2 border-t border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-slate-900/50 flex items-center justify-between text-xs text-gray-400">
          <span>Use <kbd className="font-mono bg-gray-100 dark:bg-gray-800 px-1 rounded">↑↓</kbd> to navigate, <kbd className="font-mono bg-gray-100 dark:bg-gray-800 px-1 rounded">Enter</kbd> to select</span>
          <span className="flex items-center gap-1"><HelpCircle className="w-3.5 h-3.5" /> Cmd+K triggers palette</span>
        </div>
      </div>
    </div>
  );
}
