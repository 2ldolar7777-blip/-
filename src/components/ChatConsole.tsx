import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, RefreshCw, Sparkles, CheckCircle2, AlertTriangle, Terminal, Code2, ShieldAlert, Cpu, Wrench, Play, Copy, Check } from 'lucide-react';
import { ChatMessage, AgentPersona } from '../types.js';

interface ChatConsoleProps {
  messages: ChatMessage[];
  isLoading: boolean;
  onSendMessage: (text: string, triggerErrorDemo?: boolean) => void;
  selectedPersona: AgentPersona;
  onSelectPersona: (p: AgentPersona) => void;
  isArabic: boolean;
  onRunCodeSnippet?: (code: string, lang: string) => void;
}

export const ChatConsole: React.FC<ChatConsoleProps> = ({
  messages,
  isLoading,
  onSendMessage,
  selectedPersona,
  onSelectPersona,
  isArabic,
  onRunCodeSnippet,
}) => {
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const handleCopyCode = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const quickPrompts = [
    { text: isArabic ? 'هل أنت تعمل بنموذج محلي ولا أونلاين؟' : 'Are you running locally or online?', icon: Cpu },
    { text: isArabic ? 'افحص صحة الجهاز والرام (psutil)' : 'Check system health & RAM', icon: Cpu },
    { text: isArabic ? 'جرب الخطأ وحلقة التصحيح الذاتي' : 'Test Error & Self-Healing Loop', icon: ShieldAlert, isErrorDemo: true },
    { text: isArabic ? 'ابني لعبة فلابي بيرد بايثون' : 'Build Flappy Bird Python Game', icon: Sparkles },
    { text: isArabic ? 'اقرأ الشاشة واستخرج كود الخطأ (OCR)' : 'OCR screen & extract error code', icon: Terminal },
    { text: isArabic ? 'حل المعادلة: 2x^2 + 7x - 15 = 0' : 'Solve equation: 2x^2 + 7x - 15 = 0', icon: Wrench },
  ];

  const personas = [
    { id: 'general_orchestrator', label: isArabic ? 'الموجه العام (Orchestrator)' : 'General Orchestrator', desc: 'ReAct Plan & Routing' },
    { id: 'system_admin', label: isArabic ? 'مسؤول النظام (SysAdmin)' : 'System Administrator', desc: 'PowerShell / Diagnostics' },
    { id: 'software_architect', label: isArabic ? 'مهندس البرمجيات والألعاب' : 'Software & Game Architect', desc: 'Python / Web / Apps' },
    { id: 'stem_solver', label: isArabic ? 'حلال الرياضيات والمنطق' : 'STEM & Logic Solver', desc: 'Symbolic Math / Physics' },
    { id: 'media_utility', label: isArabic ? 'معالجة الوسائط والصور' : 'Media Utility', desc: 'Image & Scripts' },
  ];

  return (
    <div className="flex flex-col h-full bg-slate-900/60 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
      {/* Persona Sub-Agent Selector */}
      <div className="p-3 border-b border-slate-800/80 bg-slate-950/60 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Bot className="w-4 h-4 text-emerald-400" />
            <span>{isArabic ? 'السياق التخصصي للموديل:' : 'Active System Persona:'}</span>
          </span>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {personas.map((p) => (
            <button
              key={p.id}
              onClick={() => onSelectPersona(p.id as AgentPersona)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                selectedPersona === p.id
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold'
                  : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.sender === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            <div className="flex items-start gap-2.5 max-w-3xl w-full">
              {msg.sender === 'saqr' && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500/30 to-teal-900/60 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold shrink-0 shadow-md">
                  🦅
                </div>
              )}

              <div
                className={`flex-1 rounded-2xl p-4 transition-all shadow-md ${
                  msg.sender === 'user'
                    ? 'bg-emerald-600/90 text-white rounded-br-none ml-auto max-w-xl'
                    : 'bg-slate-950/80 text-slate-200 border border-slate-800 rounded-bl-none'
                }`}
              >
                {/* Meta header for Saqr replies */}
                {msg.sender === 'saqr' && (
                  <div className="flex items-center justify-between flex-wrap gap-2 pb-2 mb-2 border-b border-slate-800/80 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-emerald-400">صقر (SAQR OS)</span>
                      {msg.intent && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-800/60 text-emerald-300 text-[10px] font-mono">
                          Intent: {msg.intent}
                        </span>
                      )}
                    </div>
                    {msg.memoryContextUsed && msg.memoryContextUsed.length > 0 && (
                      <span className="text-[10px] text-teal-400/90 bg-teal-950/40 border border-teal-800/40 px-2 py-0.5 rounded-full flex items-center gap-1 font-mono">
                        <span>🧠 RAG Context: {msg.memoryContextUsed.length} snippet</span>
                      </span>
                    )}
                  </div>
                )}

                {/* Main Message Text */}
                <div className="text-sm leading-relaxed whitespace-pre-wrap font-medium">
                  {msg.text}
                </div>

                {/* Self-Correction Loop Banner (Rule #3) */}
                {msg.codeSnippet?.hasError && (
                  <div className="mt-3 p-3 rounded-xl bg-amber-950/40 border border-amber-600/40 text-amber-200 text-xs space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-amber-400">
                      <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>{isArabic ? 'رصد خطأ Terminal -> تفعيل حلقة التصحيح الذاتي فوراً ⚡' : 'Terminal Traceback Caught -> Self-Healing Loop Triggered ⚡'}</span>
                    </div>
                    <div className="p-2 rounded bg-slate-950/90 border border-rose-900/60 font-mono text-[11px] text-rose-300">
                      <code>{msg.codeSnippet.code}</code>
                    </div>
                    {msg.codeSnippet.fixedCode && (
                      <div className="space-y-1">
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isArabic ? 'الكود المصحح تلقائياً بعد تغذية الـ Traceback للموديل:' : 'Self-Corrected Code:'}</span>
                        </span>
                        <div className="p-2 rounded bg-slate-950/90 border border-emerald-800/60 font-mono text-[11px] text-emerald-300">
                          <code>{msg.codeSnippet.fixedCode}</code>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Code Snippet Box (if provided) */}
                {msg.codeSnippet && !msg.codeSnippet.hasError && (
                  <div className="mt-3 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden text-xs">
                    <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900/80 border-b border-slate-800">
                      <span className="font-mono text-slate-400 flex items-center gap-1.5">
                        <Code2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{msg.codeSnippet.filename || msg.codeSnippet.language}</span>
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleCopyCode(msg.id, msg.codeSnippet!.code)}
                          className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200 transition"
                        >
                          {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedId === msg.id ? (isArabic ? 'تم النسخ' : 'Copied') : (isArabic ? 'نسخ' : 'Copy')}</span>
                        </button>
                        {onRunCodeSnippet && (
                          <button
                            onClick={() => onRunCodeSnippet(msg.codeSnippet!.code, msg.codeSnippet!.language)}
                            className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-600/80 hover:bg-emerald-500 text-white font-bold text-[10px] transition"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>{isArabic ? 'تشغيل بالمختبر' : 'Run in Sandbox'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                    <pre className="p-3 font-mono text-emerald-300 text-[11px] overflow-x-auto leading-relaxed">
                      <code>{msg.codeSnippet.code}</code>
                    </pre>
                    {msg.codeSnippet.output && (
                      <div className="p-2.5 bg-slate-900/50 border-t border-slate-800/80 font-mono text-slate-300 text-[11px]">
                        <span className="text-slate-500 block mb-0.5">Terminal Output:</span>
                        <div className="text-emerald-400">{msg.codeSnippet.output}</div>
                      </div>
                    )}
                  </div>
                )}

                {/* Multi-step ReAct breakdown */}
                {msg.steps && msg.steps.length > 0 && (
                  <div className="mt-3 space-y-2 border-t border-slate-800/60 pt-2.5">
                    <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1.5">
                      <Terminal className="w-3 h-3 text-emerald-400" />
                      <span>{isArabic ? 'خطوات تنفيذ ReAct المباشرة (Multi-Step Execution):' : 'ReAct Multi-step Execution Trace:'}</span>
                    </span>
                    <div className="space-y-1.5">
                      {msg.steps.map((step, idx) => (
                        <div
                          key={step.id || idx}
                          className="flex items-start gap-2 text-xs p-2 rounded-lg bg-slate-900/60 border border-slate-800 font-mono"
                        >
                          <div className="mt-0.5">
                            {step.status === 'completed' ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            ) : step.status === 'failed' ? (
                              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                            ) : (
                              <RefreshCw className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold text-slate-200">
                              {step.thought}
                            </div>
                            <div className="text-[10px] text-emerald-400/80 mt-0.5">
                              🔧 Action: <code className="text-slate-300">{step.action}</code>
                            </div>
                            {step.observation && (
                              <div className="text-[10px] text-slate-400 mt-0.5">
                                👁️ Observation: {step.observation}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="text-[10px] text-slate-500 mt-2 text-right">
                  {msg.timestamp}
                </div>
              </div>

              {msg.sender === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 font-bold shrink-0">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-950/80 border border-slate-800 max-w-md animate-pulse">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              🦅
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-emerald-400">
                {isArabic ? 'صقر يحلل القصد ويختار الأداة المناسبة...' : 'Routing intent & selecting deterministic skill...'}
              </p>
              <p className="text-[10px] text-slate-500 font-mono">
                {isArabic ? 'تطبيق قاعدة Conductor & Execution Pattern...' : 'Evaluating Few-shot JSON mapping without hallucination'}
              </p>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Bar */}
      <div className="px-4 py-2 bg-slate-950/80 border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto no-scrollbar">
        <span className="text-[11px] font-bold text-slate-400 shrink-0">
          {isArabic ? 'أوامر سريعة:' : 'Quick Prompts:'}
        </span>
        {quickPrompts.map((qp, idx) => {
          const Icon = qp.icon;
          return (
            <button
              key={idx}
              id={`quick-prompt-${idx}`}
              onClick={() => onSendMessage(qp.text, qp.isErrorDemo)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-emerald-500/40 transition whitespace-nowrap"
            >
              <Icon className="w-3 h-3 text-emerald-400" />
              <span>{qp.text}</span>
            </button>
          );
        })}
      </div>

      {/* Command Input Box */}
      <form onSubmit={handleSubmit} className="p-3 bg-slate-950 border-t border-slate-800 flex items-center gap-2">
        <input
          id="saqr-chat-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isArabic ? 'اكتب أمرك لصقر (مثال: "افحص الرام"، "ابني كود"، "حل معادلة")...' : 'Send command to Saqr agent (e.g. "Check RAM", "Build Python app", "Run OCR")...'}
          className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
        />
        <button
          id="send-command-btn"
          type="submit"
          disabled={!input.trim() || isLoading}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-bold text-sm flex items-center gap-2 transition shadow-lg shadow-emerald-950/50"
        >
          <span>{isArabic ? 'إرسال' : 'Dispatch'}</span>
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
