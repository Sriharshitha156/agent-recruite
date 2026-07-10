import React, { useState, useEffect } from "react";
import { MessageSquare, Sparkles, Send, User, Bot, HelpCircle, ArrowRight, CheckCircle2, ShieldCheck, Mic, Paperclip, AlertTriangle, Layers, BookOpen } from "lucide-react";
import { mockCandidates } from "../data/mockCandidates";

export default function CopilotChat({ activeCandidate, candidates = mockCandidates, apiKey = "" }) {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: `Select a candidate or vector to inspect logs, query evidence, or run fits.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sources: []
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [showReasoning, setShowReasoning] = useState(false);

  const suggestedPrompts = [
    { text: "Why was candidate accepted?", id: "why" },
    { text: "Hiring success probability?", id: "success" },
    { text: "Compare Elena vs Marcus Vance.", id: "compare" },
    { text: "Audit neutrality index.", id: "neutral" }
  ];

  const streamBotResponse = (fullText, sources = [], reasoning = "") => {
    setIsTyping(true);
    let currentText = "";
    const words = fullText.split(" ");
    let wordIdx = 0;

    setMessages(prev => [...prev, {
      sender: "bot",
      text: "",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sources,
      reasoning
    }]);

    const interval = setInterval(() => {
      if (wordIdx < words.length) {
        currentText += (wordIdx === 0 ? "" : " ") + words[wordIdx];
        setMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1].text = currentText;
          return updated;
        });
        wordIdx++;
      } else {
        clearInterval(interval);
        setIsTyping(false);
      }
    }, 25);
  };

  const handleSend = async (text) => {
    if (!text.trim()) return;

    setMessages(prev => [...prev, {
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }]);
    setInput("");

    // Check if live API Key exists
    if (apiKey && apiKey.startsWith("sk-")) {
      setIsTyping(true);
      try {
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content: `You are talent.copilot, a world-class senior recruiter AI. Answer the user prompt regarding the current active candidate: ${JSON.stringify(activeCandidate)}. Respond concisely in raw text/markdown.`
              },
              {
                role: "user",
                content: text
              }
            ]
          })
        });

        if (!response.ok) {
          throw new Error("OpenAI API response returned error status.");
        }

        const data = await response.json();
        const reply = data.choices[0].message.content;
        setIsTyping(false);
        streamBotResponse(reply, ["Live OpenAI API Connection"], "Triggered live REST call to gpt-4o-mini using recruiter credential token.");
        return;
      } catch (err) {
        console.warn("[Copilot] OpenAI call failed. Falling back to local model logic.", err);
      }
    }

    // Local simulation fallback
    setTimeout(() => {
      const lowText = text.toLowerCase();
      let reply = "";
      let sources = [];
      let reasoning = "";

      if (lowText.includes("why") || lowText.includes("reason") || lowText.includes("shortlist") || lowText.includes("reject")) {
        reply = `Candidate Elena Rostova is recommended for the Onsite Technical Panel. Her profile aligns directly with LLM infrastructure needs. Gaps in Kubernetes are offset by deep CUDA capabilities.`;
        sources = ["Stanford degree registrar", "GitHub CUDA commit history"];
        reasoning = "Coordinator routed → Analyst parsed → Fit score computed at 94% → Verification cleared.";
      } else if (lowText.includes("success") || lowText.includes("predict")) {
        reply = `Hiring Success probability for Elena is 92%. We estimate her Technical Fit at 96% and Cultural Synergy index at 88%.`;
        sources = ["Past job duration history", "Technical assessment mock grades"];
        reasoning = "Comparing profile features against historical Staff ML Engineer hires.";
      } else if (lowText.includes("compare")) {
        reply = `Elena Rostova (94% fit, 7 yrs experience, PyTorch expert) holds a higher match index than Marcus Vance (89% fit, 9 yrs experience, frontend architect).`;
        sources = ["Elena resume scheme", "Marcus resume scheme"];
        reasoning = "Comparing extracted skill matrices against target requirements.";
      } else if (lowText.includes("neutral") || lowText.includes("bias")) {
        reply = `Fairness indicators cleared. Names and emails scrubbed cleanly prior to Analyst grading. Bias index: 2.0%.`;
        sources = ["Bias checker logs", "Scrubbing engine state"];
        reasoning = "Validating that no gender/pronoun markers entered the context space.";
      } else {
        reply = `Query parsed against context database. You can ask me to compare profiles, audit bias, or query specific credentials.`;
      }

      streamBotResponse(reply, sources, reasoning);
    }, 500);
  };

  return (
    <div className="flex flex-col h-full justify-between bg-transparent">
      {/* Messages - Spacious Feed */}
      <div className="flex-1 space-y-6 overflow-y-auto pr-2 scrollbar-thin">
        {messages.map((msg, index) => {
          const isBot = msg.sender === "bot";
          return (
            <div key={index} className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className={`flex items-start gap-4 ${!isBot ? "flex-row-reverse" : ""}`}>
                <div className={`p-2 rounded-2xl shrink-0 ${isBot ? "bg-white/5 text-purple-400" : "bg-emerald-600 text-white"}`}>
                  {isBot ? <Bot className="w-4.5 h-4.5" /> : <User className="w-4.5 h-4.5" />}
                </div>
                <div className="max-w-[80%] leading-relaxed text-xs space-y-2">
                  <p className="text-gray-200">{msg.text}</p>
                </div>
              </div>

              {/* Cognitive traces & Sources */}
              {isBot && (msg.sources?.length > 0 || msg.reasoning) && (
                <div className="pl-12 space-y-3">
                  {msg.reasoning && (
                    <div className="rounded-2xl bg-white/[0.008] border border-white/[0.01] overflow-hidden">
                      <button 
                        onClick={() => setShowReasoning(!showReasoning)}
                        className="w-full flex items-center justify-between px-3 py-2 text-[8px] font-mono text-gray-500 hover:text-white transition-colors"
                      >
                        <span className="flex items-center gap-1.5"><Layers className="w-3.5 h-3.5 text-purple-400" /> Reasoning Trace</span>
                        <span>{showReasoning ? "Hide" : "Show"}</span>
                      </button>
                      {showReasoning && (
                        <div className="px-3.5 py-2.5 text-[8px] text-gray-400 font-mono bg-black/10 leading-relaxed border-t border-white/[0.01]">
                          {msg.reasoning}
                        </div>
                      )}
                    </div>
                  )}

                  {msg.sources?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[8px] text-gray-500 font-mono flex items-center gap-0.5"><BookOpen className="w-3 h-3" /> Sources:</span>
                      {msg.sources.map((src, sIdx) => (
                        <span key={sIdx} className="px-2 py-0.5 bg-white/5 border border-white/[0.01] rounded-lg text-[8px] text-gray-400 font-mono">
                          {src}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-center gap-1.5 pl-12">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" />
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce delay-100" />
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce delay-200" />
          </div>
        )}
      </div>

      {/* Suggested prompts list */}
      <div className="space-y-4 pt-4 border-t border-white/[0.01] mt-6">
        <div className="flex flex-wrap gap-2 justify-center">
          {suggestedPrompts.map(p => (
            <button
              key={p.id}
              onClick={() => handleSend(p.text)}
              className="px-3 py-1.5 bg-white/[0.008] hover:bg-white/5 text-gray-400 hover:text-white border border-white/[0.01] rounded-2xl text-[9px] font-medium transition-all"
            >
              {p.text}
            </button>
          ))}
        </div>

        {/* Input box - ChatGPT desktop layout */}
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
          className="p-3 bg-white/[0.008] border border-white/[0.01] rounded-[20px] flex items-center gap-3 shadow-2xl shadow-black/40"
        >
          <button
            type="button"
            onClick={() => setIsRecording(!isRecording)}
            className={`p-2 rounded-xl transition-all ${
              isRecording 
                ? "bg-red-500/20 text-red-400 animate-pulse" 
                : "text-gray-500 hover:text-white"
            }`}
          >
            <Mic className="w-4 h-4" />
          </button>

          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={apiKey ? "Ask Live GPT-4o-mini..." : "Ask copilot..."}
            className="flex-1 bg-transparent text-xs outline-none text-white placeholder-gray-500"
          />

          <button
            type="button"
            onClick={() => alert("[SYSTEM] File selector triggered.")}
            className="p-2 text-gray-500 hover:text-white rounded-xl transition-all"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          <button
            type="submit"
            className="p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
