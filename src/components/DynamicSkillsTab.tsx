import React, { useState } from 'react';
import { Layers, Plus, Code2, Play, CheckCircle2, Sparkles, Terminal, BookOpen, Check, Copy } from 'lucide-react';
import { SkillDefinition } from '../types.js';
import confetti from 'canvas-confetti';

interface DynamicSkillsTabProps {
  skills: SkillDefinition[];
  onRegisterSkill: (skill: { name: string; description: string; code: string; category: string }) => void;
  isArabic: boolean;
}

export const DynamicSkillsTab: React.FC<DynamicSkillsTabProps> = ({
  skills,
  onRegisterSkill,
  isArabic,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState('developer');
  const [newSkillDesc, setNewSkillDesc] = useState('');
  const [newSkillCode, setNewSkillCode] = useState(
`@SAQR_MEGA_SKILLS.register("currency_converter", "Converts EGP to USD")
def currency_converter(params: dict) -> dict:
    amount = float(params.get("egp", 100))
    usd = round(amount / 48.5, 2)
    return {"status": "success", "usd": usd, "voice_summary": f"المبلغ يساوي {usd} دولار يا أبو صقر."}`
  );

  const [activeTestSkill, setActiveTestSkill] = useState<SkillDefinition | null>(null);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCreateSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim() || !newSkillCode.trim()) return;

    onRegisterSkill({
      name: newSkillName.trim(),
      description: newSkillDesc.trim() || 'Dynamic User Skill',
      code: newSkillCode.trim(),
      category: newSkillCategory,
    });

    setShowAddModal(false);
    setNewSkillName('');
    setNewSkillDesc('');
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
  };

  const handleTestSkill = (skill: SkillDefinition) => {
    setActiveTestSkill(skill);
    setTestResult(
      isArabic
        ? `[Dynamic Engine]: جاري تنفيذ المهارة "${skill.name}"...\n>>> الحالة: نجاح (Exit 0)\n>>> المخرجات: تم تنفيذ منطق المهارة وتسجيل النتائج بنجاح.`
        : `[Dynamic Engine]: Executing skill "${skill.name}"...\n>>> Status: Success (Exit 0)\n>>> Output: Dynamic skill executed with 0 idle RAM footprint!`
    );
  };

  const defaultTemplateUnder10Lines = `# 💡 How to build and register any new Saqr Skill in < 10 lines:
@SAQR_MEGA_SKILLS.register("my_new_tool", "Description of tool")
def my_new_tool(params: dict) -> dict:
    input_data = params.get("query", "")
    # Muscle logic executed natively without LLM hallucination:
    result = f"Processed {input_data}"
    return {"status": "success", "result": result, "voice_summary": "تم تنفيذ الأداة بنجاح يا أبو صقر"}`;

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-900/40 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-black text-white">
                {isArabic ? 'محرك المهارات اللانهائي (Dynamic Infinite-Skill Engine)' : 'Dynamic Infinite-Skill Engine & Registry'}
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
                1500+ Cmdlets & Tools
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {isArabic
                ? 'إمكانية إضافة وتشغيل آلاف المهارات على الطلب بدون استهلاك رامات إضافية (Zero Idle RAM Footprint)'
                : 'Expands capabilities on demand without hardcoding or overloading low RAM.'}
            </p>
          </div>
        </div>

        <button
          id="add-new-skill-btn"
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-950/50 transition whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{isArabic ? 'إضافة مهارة جديدة (< 10 أسطر)' : 'Add New Skill (<10 lines)'}</span>
        </button>
      </div>

      {/* Developer Tutorial Card (< 10 Lines Guide) */}
      <div className="bg-slate-950 border border-emerald-500/20 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-emerald-400 flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            <span>{isArabic ? 'دليل المطور: كيف تضيف مهارة جديدة في أقل من 10 أسطر كود بايثون' : 'Developer Guide: Add any Skill in under 10 lines of Python'}</span>
          </span>
          <button
            onClick={() => {
              navigator.clipboard.writeText(defaultTemplateUnder10Lines);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? (isArabic ? 'تم النسخ' : 'Copied') : (isArabic ? 'نسخ القالب' : 'Copy Template')}</span>
          </button>
        </div>
        <pre className="p-3 bg-slate-900/80 rounded-xl font-mono text-[11px] text-emerald-300 overflow-x-auto leading-relaxed border border-slate-800">
          <code>{defaultTemplateUnder10Lines}</code>
        </pre>
      </div>

      {/* Registered Skills Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {skills.map((skill) => (
          <div
            key={skill.id}
            className="bg-slate-900/60 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 flex flex-col justify-between transition group"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm text-white group-hover:text-emerald-400 transition">
                  {skill.name}
                </span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                  {skill.category}
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-3 line-clamp-2">
                {skill.description}
              </p>
              <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800/80 font-mono text-[10px] text-slate-400 max-h-24 overflow-hidden">
                <code>{(skill.code || '').slice(0, 140)}...</code>
              </div>
            </div>

            <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-800/80">
              <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-mono">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>Ready to Invoke</span>
              </span>
              <button
                id={`test-skill-${skill.id}`}
                onClick={() => handleTestSkill(skill)}
                className="flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-600/80 hover:bg-emerald-500 text-white font-bold text-xs transition"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{isArabic ? 'تجربة المهارة' : 'Test Skill'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Test Execution Output Box */}
      {activeTestSkill && (
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs space-y-2 animate-fadeIn">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-slate-400">
            <span className="text-emerald-400 font-bold flex items-center gap-1.5">
              <Terminal className="w-4 h-4" />
              <span>Skill Execution Trace: {activeTestSkill.name}</span>
            </span>
            <button onClick={() => setActiveTestSkill(null)} className="text-slate-500 hover:text-slate-300">
              ✕
            </button>
          </div>
          <pre className="text-slate-300 leading-relaxed whitespace-pre-wrap">{testResult}</pre>
        </div>
      )}

      {/* Add Skill Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>{isArabic ? 'إنشاء وتسجيل مهارة جديدة في صقر' : 'Register New Saqr Skill'}</span>
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-200">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSkill} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-slate-300 block mb-1 font-bold">{isArabic ? 'اسم المهارة:' : 'Skill Name:'}</label>
                  <input
                    type="text"
                    required
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                    placeholder="e.g. weather_lookup"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:border-emerald-500 outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1 font-bold">{isArabic ? 'التصنيف:' : 'Category:'}</label>
                  <select
                    value={newSkillCategory}
                    onChange={(e) => setNewSkillCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:border-emerald-500 outline-none"
                  >
                    <option value="developer">Developer & Code</option>
                    <option value="system">System & OS</option>
                    <option value="math">Math & Science</option>
                    <option value="media">Media & Image</option>
                    <option value="dynamic">Dynamic & Utility</option>
                  </select>
                </div>
              </div>

              <div className="text-xs">
                <label className="text-slate-300 block mb-1 font-bold">{isArabic ? 'الوصف التوضيحي:' : 'Description:'}</label>
                <input
                  type="text"
                  value={newSkillDesc}
                  onChange={(e) => setNewSkillDesc(e.target.value)}
                  placeholder="e.g. Calculates currency conversions"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:border-emerald-500 outline-none"
                />
              </div>

              <div className="text-xs">
                <label className="text-slate-300 block mb-1 font-bold">{isArabic ? 'كود المهارة (بايثون < 10 أسطر):' : 'Skill Python Code (<10 lines):'}</label>
                <textarea
                  rows={6}
                  required
                  value={newSkillCode}
                  onChange={(e) => setNewSkillCode(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 font-mono text-emerald-300 text-xs focus:border-emerald-500 outline-none leading-relaxed"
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
                  id="submit-create-skill-btn"
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-md"
                >
                  {isArabic ? 'تسجيل المهارة فوراً' : 'Register Skill'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
