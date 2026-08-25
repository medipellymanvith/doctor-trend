"use client";

import { useState, useRef, useEffect } from "react";
import { X, Send, Sparkles, Bot, RotateCcw, BrainCircuit } from "lucide-react";

import { useAuth } from "@/lib/AuthContext";
import { SAMPLE_CSV_CONTENT } from "@/data/mockData";

interface ChatMessage {
  id: string;
  sender: "ai" | "user";
  text: string;
  timestamp: string;
}

function formatInline(text: string) {
  const parts = text.split(/(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, index) => {
    if (part.startsWith("***") && part.endsWith("***") && part.length > 6) {
      return (
        <strong key={index} className="font-semibold text-slate-900 italic">
          {part.slice(3, -3)}
        </strong>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={index}
          className="px-1.5 py-0.5 rounded bg-slate-100 text-blue-700 font-mono text-[11px] font-medium border border-slate-200/80"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={index} className="italic text-slate-800">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
}

function renderFormattedMessage(text: string, isUser: boolean) {
  if (isUser) {
    return <p className="whitespace-pre-wrap">{text}</p>;
  }

  const lines = text.split(/\r?\n/);
  return lines.map((line, idx) => {
    const trimmed = line.trim();

    if (!trimmed) {
      return <div key={idx} className="h-1.5" />;
    }

    if (trimmed === "---" || trimmed === "***" || trimmed === "--" || trimmed === "•") {
      return <hr key={idx} className="my-2 border-slate-200" />;
    }

    if (trimmed.startsWith("### ")) {
      return (
        <h4
          key={idx}
          className="font-bold text-slate-900 text-xs sm:text-sm mt-2 mb-1 flex items-center gap-1.5"
        >
          {formatInline(trimmed.replace(/^###\s+/, ""))}
        </h4>
      );
    }

    if (trimmed.startsWith("## ")) {
      return (
        <h3
          key={idx}
          className="font-bold text-slate-900 text-sm mt-2.5 mb-1 pb-0.5 border-b border-slate-100"
        >
          {formatInline(trimmed.replace(/^##\s+/, ""))}
        </h3>
      );
    }

    if (trimmed.startsWith("# ")) {
      return (
        <h2 key={idx} className="font-extrabold text-slate-900 text-sm mt-3 mb-1">
          {formatInline(trimmed.replace(/^#\s+/, ""))}
        </h2>
      );
    }

    const bulletMatch = trimmed.match(/^([*•-])\s+(.*)/);
    if (bulletMatch) {
      return (
        <div key={idx} className="flex items-start gap-2 pl-1 my-0.5 leading-snug">
          <span className="text-blue-500 font-bold text-xs select-none mt-0.5">•</span>
          <span className="text-slate-700 flex-1">{formatInline(bulletMatch[2])}</span>
        </div>
      );
    }

    const numberMatch = trimmed.match(/^(\d+[\.)])\s+(.*)/);
    if (numberMatch) {
      return (
        <div key={idx} className="flex items-start gap-2 pl-1 my-0.5 leading-snug">
          <span className="text-blue-600 font-bold text-xs min-w-4 select-none">
            {numberMatch[1]}
          </span>
          <span className="text-slate-700 flex-1">{formatInline(numberMatch[2])}</span>
        </div>
      );
    }

    return (
      <p key={idx} className="text-slate-700 leading-relaxed my-0.5">
        {formatInline(line)}
      </p>
    );
  });
}

export function AiChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-1",
      sender: "ai",
      text: `Hello ${user?.username ?? ""} 👋 I am your **DiseaseTrack AI Copilot**. I have direct access to your currently loaded dataset in the **Data Information** tab. Ask me anything about specific disease counts, patient demographics, regional epicenters, or dataset columns!`,
      timestamp: "Just now",
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen, isTyping]);

  const suggestedQuestions = [
    { label: "Peak season risks", query: "Summarize peak season risks" },
    {
      label: "Dengue outbreak stats",
      query: "Which location has highest dengue cases?",
    },
    { label: "August surge anomaly", query: "Explain August surge anomaly" },
    { label: "Action plan", query: "Recommend preventative action plan" },
  ];

  const getLoadedDatasetInfo = () => {
    try {
      if (typeof window !== "undefined") {
        const saved = localStorage.getItem("disease_dataset");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (
            parsed.records &&
            Array.isArray(parsed.records) &&
            parsed.records.length > 0
          ) {
            return {
              fileName: parsed.fileName || "Uploaded Dataset",
              rowCount: parsed.rowCount || parsed.records.length,
              columnCount:
                parsed.columnCount || (parsed.headers ? parsed.headers.length : 0),
              headers: parsed.headers || Object.keys(parsed.records[0]),
              sampleRows: parsed.records.slice(0, 10),
              isCleaned: !!parsed.isCleaned,
            };
          }
        }
      }
    } catch (err) {
      console.error("Error reading dataset for AI chat:", err);
    }

    // Fallback to demo CSV content so AI always has accurate data-information context
    const lines = SAMPLE_CSV_CONTENT.split(/\r?\n/).filter(
      (l) => l.trim().length > 0,
    );
    const headers = lines[0]
      .split(",")
      .map((h) => h.trim().replace(/^"|"$/g, ""));
    const sampleRows: Array<Record<string, string>> = [];
    for (let i = 1; i <= Math.min(8, lines.length - 1); i++) {
      const cols = lines[i]
        .split(",")
        .map((c) => c.trim().replace(/^"|"$/g, ""));
      const rowObj: Record<string, string> = {};
      headers.forEach((h, idx) => {
        rowObj[h] = cols[idx] || "";
      });
      sampleRows.push(rowObj);
    }

    return {
      fileName: "state_epidemiology_demo_2025.csv",
      rowCount: lines.length - 1,
      columnCount: headers.length,
      headers,
      sampleRows,
      isCleaned: false,
    };
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputText;
    if (!query.trim()) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsTyping(true);

    const datasetInfo = getLoadedDatasetInfo();

    try {
      const res = await fetch("/api/chat-model", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: query,
          datasetInfo,
        }),
      });

      const data = await res.json();
      const reply =
        data.success && data.answer
          ? data.answer
          : "Sorry, I couldn't process that. Please try again.";

      const aiMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: reply,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch {
      const errorMessage: ChatMessage = {
        id: `ai-error-${Date.now()}`,
        sender: "ai",
        text: "⚠️ Network error. Please check your connection and try again.",
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: "ai",
        text: `Chat cleared. Ready for your next epidemiological inquiry, Dr.${user?.username || "Doctor"}!`,
        timestamp: "Just now",
      },
    ]);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group flex items-center gap-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-3.5 rounded-full shadow-2xl hover:shadow-blue-500/50 transition-all duration-300 transform hover:scale-105 active:scale-95 cursor-pointer glow-pulse"
        >
          <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white animate-spin-slow" />
          </div>
          <span className="font-bold text-sm tracking-wide">Ask AI</span>
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 border border-white" />
        </button>
      )}

      {/* Floating Chat Panel Widget */}
      {isOpen && (
        <div className="w-[360px] sm:w-[420px] h-[580px] max-h-[85vh] bg-white rounded-3xl shadow-2xl border border-slate-200/90 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-300">
          {/* Widget Header */}
          <div className="bg-gradient-to-r from-[#0F172A] to-[#1E293B] text-white p-4 flex items-center justify-between shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-white shadow-md shadow-blue-500/30">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
                  DiseaseTrack Copilot
                  <span className="text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded bg-blue-500/30 text-blue-300 border border-blue-400/30">
                    Gemini
                  </span>
                </h3>
                <p className="text-[11px] text-slate-300 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Online • Clinical Decision Support
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 text-slate-300">
              <button
                onClick={handleClearChat}
                title="Reset conversation"
                className="p-1.5 hover:bg-slate-700/60 rounded-lg transition-colors cursor-pointer text-slate-300 hover:text-white"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Close chat"
                className="p-1.5 hover:bg-slate-700/60 rounded-lg transition-colors cursor-pointer text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Suggested Prompt Pills */}
          <div className="bg-slate-50/90 border-b border-slate-100 p-2.5 overflow-x-auto no-scrollbar flex items-center gap-1.5 shrink-0">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1 shrink-0">
              Suggestions:
            </span>
            {suggestedQuestions.map((q) => (
              <button
                key={q.label}
                onClick={() => handleSendMessage(q.query)}
                className="text-[11px] font-medium bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 px-2.5 py-1 rounded-full border border-slate-200 hover:border-blue-300 shadow-2xs whitespace-nowrap transition-colors cursor-pointer shrink-0"
              >
                {q.label}
              </button>
            ))}
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-50/40">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${
                  msg.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.sender === "ai" && (
                  <div className="w-7 h-7 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed shadow-2xs ${
                    msg.sender === "user"
                      ? "bg-blue-600 text-white rounded-tr-xs"
                      : "bg-white text-slate-800 border border-slate-200/80 rounded-tl-xs"
                  }`}
                >
                  {/* Rich markdown formatting for AI responses */}
                  <div className="space-y-1.5 text-xs sm:text-sm">
                    {renderFormattedMessage(msg.text, msg.sender === "user")}
                  </div>
                  <div className="flex items-center justify-between mt-1.5 pt-1 border-t border-slate-100/60">
                    <span
                      className={`text-[10px] ${
                        msg.sender === "user"
                          ? "text-blue-200"
                          : "text-slate-400"
                      }`}
                    >
                      {msg.timestamp}
                    </span>
                    {msg.sender === "ai" && (
                      <button
                        onClick={() => navigator.clipboard.writeText(msg.text)}
                        className="text-[10px] text-slate-400 hover:text-blue-600 font-medium ml-2 cursor-pointer transition-colors"
                        title="Copy answer"
                      >
                        Copy
                      </button>
                    )}
                  </div>
                </div>

                {msg.sender === "user" && (
                  <div className="w-7 h-7 rounded-xl bg-slate-800 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm font-bold text-[11px]">
                    DS
                  </div>
                )}
              </div>
            ))}

            {/* AI Typing Indicator */}
            {isTyping && (
              <div className="flex gap-2.5 items-center">
                <div className="w-7 h-7 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-white border border-slate-200/80 rounded-2xl rounded-tl-xs px-4 py-3 shadow-2xs flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce [animation-delay:0.4s]" />
                  <span className="text-xs text-slate-400 ml-1 font-medium">
                    Analyzing dataset trends...
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white border-t border-slate-200/80 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask about cases, peak months, hotspots..."
              className="flex-1 bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-slate-800 text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isTyping}
              className="w-10 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:pointer-events-none text-white flex items-center justify-center transition-all shadow-md shadow-blue-500/25 cursor-pointer shrink-0 active:scale-95"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
