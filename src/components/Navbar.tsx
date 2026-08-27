import React from 'react';
import { Cpu, ShieldCheck, Volume2, VolumeX, Sparkles, Terminal, Activity, FileCode2, Layers, BookOpen } from 'lucide-react';
import { SystemHealthMetrics } from '../types.js';

interface NavbarProps {
  health: SystemHealthMetrics;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  activeTab: string;
  onSelectTab: (tab: string) => void;
  isArabic: boolean;
  onToggleLanguage: () => void;
  onOpenArchitecture: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  health,
  voiceEnabled,
  onToggleVoice,
  activeTab,
  onSelectTab,
  isArabic,
  onToggleLanguage,
  onOpenArchitecture,
}) => {
  const tabs = [
    { id: 'chat', label: isArabic ? 'غرفة العمليات الذكية' : 'Operations & Chat', icon: Terminal },
    { id: 'sandbox', label: isArabic ? 'مختبر الألعاب والأكواد' : 'Playable Sandbox', icon: Sparkles },
    { id: 'health', label: isArabic ? 'مراقب العتاد والرعاية' : 'Proactive Health', icon: Activity },
    { id: 'skills', label: isArabic ? 'سجل المهارات الديناميكية' : 'Dynamic Skills', icon: Layers },
    { id: 'memory', label: isArabic ? 'الذاكرة الذكية RAG' : 'Smart Memory', icon: ShieldCheck },
    { id: 'source', label: isArabic ? 'كود المحرك Python' : 'Engine Source', icon: FileCode2 },
  ];

  const ramPercent = health?.ramUsagePercent ?? 54;
  const ramMb = health?.ramUsedMb ?? 2160;
  const cpuPercent = health?.cpuUsage ?? 28;

  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Hardware Specs */}
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-900/40 border border-emerald-500/30 text-emerald-400 font-bold text-xl shadow-lg shadow-emerald-950/50">
              <span>🦅</span>
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-1.5">
                  <span>SAQR OS</span>
                  <span className="text-xs px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">v2.5 Local</span>
                </h1>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-2 font-mono">
                <span className="flex items-center gap-1 text-slate-300">
                  <Cpu className="w-3 h-3 text-emerald-400" />
                  Qwen 1.5B (4GB Celeron)
                </span>
                <span className="text-slate-600">•</span>
                <span className="text-emerald-400/90 font-medium">Micro-Kernel ReAct</span>
              </p>
            </div>
          </div>

          {/* Quick Realtime Hardware Mini-Stats */}
          <div className="hidden md:flex items-center gap-3 bg-slate-900/70 border border-slate-800 px-3 py-1.5 rounded-lg text-xs font-mono">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">RAM:</span>
              <span className={`font-bold ${ramPercent > 80 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {ramPercent}%
              </span>
              <span className="text-slate-500">({ramMb}MB / 4GB)</span>
            </div>
            <div className="w-px h-3 bg-slate-700" />
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">CPU:</span>
              <span className="font-bold text-teal-400">{cpuPercent}%</span>
            </div>
            <div className="w-px h-3 bg-slate-700" />
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-emerald-300">Daemon Active (60s)</span>
            </div>
          </div>

          {/* Actions & Toggles */}
          <div className="flex items-center gap-2">
            {/* Architecture Blueprint Modal Trigger */}
            <button
              id="arch-btn"
              onClick={onOpenArchitecture}
              className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-800/50 transition-all"
              title="معمارية صقر والقواعد الخمسة"
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">{isArabic ? 'المعمارية والهندسة' : '5 Rules & Blueprint'}</span>
            </button>

            {/* Voice Engine Toggle */}
            <button
              id="voice-toggle-btn"
              onClick={onToggleVoice}
              className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg border transition-all ${
                voiceEnabled
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-sm shadow-emerald-900/30'
                  : 'bg-slate-800/60 text-slate-400 border-slate-700 hover:text-slate-200'
              }`}
              title={voiceEnabled ? 'المحرك الصوتي نشط' : 'تفعيل المحرك الصوتي'}
            >
              {voiceEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{voiceEnabled ? (isArabic ? 'الصوت نشط' : 'Voice ON') : (isArabic ? 'الصوت متوقف' : 'Voice OFF')}</span>
            </button>

            {/* Language Switch */}
            <button
              id="lang-switch-btn"
              onClick={onToggleLanguage}
              className="text-xs font-bold px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
            >
              {isArabic ? 'English' : 'عربي'}
            </button>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="flex items-center space-x-1 rtl:space-x-reverse overflow-x-auto py-2 border-t border-slate-900/80 no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                onClick={() => onSelectTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-sm shadow-emerald-950/50 font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
