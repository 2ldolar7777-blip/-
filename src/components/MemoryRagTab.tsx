import React, { useState } from 'react';
import { Database, Plus, Search, ShieldCheck, Cpu, Clock, Tag, Sparkles, CheckCircle2 } from 'lucide-react';
import { MemoryItem } from '../types.js';
import confetti from 'canvas-confetti';

interface MemoryRagTabProps {
  memories: MemoryItem[];
  onAddMemory: (key: string, content: string, category: string) => void;
  isArabic: boolean;
}

export const MemoryRagTab: React.FC<MemoryRagTabProps> = ({
  memories,
  onAddMemory,
  isArabic,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newKey, setNewKey] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState('project');

  const filteredMemories = memories.filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return m.key.toLowerCase().includes(q) || m.content.toLowerCase().includes(q) || m.category.toLowerCase().includes(q);
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKey.trim() || !newContent.trim()) return;
    onAddMemory(newKey.trim(), newContent.trim(), newCategory);
    setShowAddModal(false);
    setNewKey('');
    setNewContent('');
    confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-900/40 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-black text-white">
                {isArabic ? 'الذاكرة السياقية الموجهة (Smart Context RAG & SQLite)' : 'Smart Context RAG & Persistent Memory'}
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
                Rule #4 Engine
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {isArabic
                ? 'استرجاع السياق بدقة بالكلمات المفتاحية دون تجاوز حد سياق 2048 توكن على النماذج الخفيفة'
                : 'Injects past user preferences without exceeding the 2048 token context window limit.'}
            </p>
          </div>
        </div>

        <button
          id="add-memory-btn"
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-950/50 transition whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{isArabic ? 'حفظ ذاكرة جديدة' : 'Add New Memory'}</span>
        </button>
      </div>

      {/* RAG Context Window Inspector */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
            <Cpu className="w-4 h-4 text-emerald-400" />
            <span>{isArabic ? 'محاكي الفلترة السياقية (RAG Filter Simulation)' : 'RAG Semantic Keyword Filter'}</span>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5 rtl:left-auto rtl:right-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isArabic ? 'ابحث في الذاكرة (مثال: بايثون، أبو صقر)...' : 'Search SQLite memory records...'}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-1.5 px-8 text-xs text-slate-200 focus:border-emerald-500 outline-none"
            />
          </div>
        </div>

        <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400 space-y-1">
          <div className="flex justify-between items-center text-[11px] font-mono">
            <span>Context Window Token Limit: <strong className="text-emerald-400">2048 Tokens</strong></span>
            <span>RAG Mode: <strong className="text-teal-400">FastEmbed / SQLite LIKE Index</strong></span>
          </div>
          <p className="text-[11px] text-slate-500">
            {isArabic
              ? 'عندما يسأل المستخدم عن مشروع ما، يسحب المحرك السجل المطابق فقط ويحقنه في البرومبت ليقول: "يا أبو صقر، هل نكمل على نفس مشروع بايثون اللي كنا شغالين عليه؟"'
              : 'Keywords dynamically pull only matching records to enrich the system prompt in real time.'}
          </p>
        </div>
      </div>

      {/* Memories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredMemories.map((mem) => (
          <div
            key={mem.id}
            className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between hover:border-slate-700 transition"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm text-emerald-400 flex items-center gap-1.5 font-mono">
                  <Tag className="w-3.5 h-3.5" />
                  <span>{mem.key}</span>
                </span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                  {mem.category}
                </span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                {mem.content}
              </p>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500 font-mono">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-600" />
                <span>{new Date(mem.timestamp).toLocaleDateString()}</span>
              </span>
              <span className="text-emerald-400/80 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>Indexed in SQLite</span>
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Memory Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>{isArabic ? 'إضافة معلومة جديدة في ذاكرة صقر' : 'Store New Memory Record'}</span>
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-200">
                ✕
              </button>
            </div>

            <form onSubmit={handleAdd} className="space-y-3">
              <div className="text-xs">
                <label className="text-slate-300 block mb-1 font-bold">{isArabic ? 'المفتاح التمييزي (Key):' : 'Memory Key / Tag:'}</label>
                <input
                  type="text"
                  required
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value)}
                  placeholder="e.g. favorite_ide"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:border-emerald-500 outline-none font-mono"
                />
              </div>

              <div className="text-xs">
                <label className="text-slate-300 block mb-1 font-bold">{isArabic ? 'التصنيف:' : 'Category:'}</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:border-emerald-500 outline-none"
                >
                  <option value="project">Project / Task</option>
                  <option value="preference">User Preference</option>
                  <option value="command_log">Command Log</option>
                  <option value="snippet">Code Snippet</option>
                </select>
              </div>

              <div className="text-xs">
                <label className="text-slate-300 block mb-1 font-bold">{isArabic ? 'محتوى المعلومة:' : 'Memory Content:'}</label>
                <textarea
                  rows={3}
                  required
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="e.g. يفضل المستخدم العمل بـ VS Code وتصدير المشاريع كـ ZIP"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 font-mono text-slate-200 text-xs focus:border-emerald-500 outline-none leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  {isArabic ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-md"
                >
                  {isArabic ? 'حفظ في SQLite' : 'Save to SQLite'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
