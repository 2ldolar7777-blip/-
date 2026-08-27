import React from 'react';
import { BookOpen, ShieldCheck, Zap, Cpu, Terminal, Sparkles, CheckCircle2, Layers, Activity, RefreshCw } from 'lucide-react';

interface ArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
  isArabic: boolean;
}

export const ArchitectureModal: React.FC<ArchitectureModalProps> = ({
  isOpen,
  onClose,
  isArabic,
}) => {
  if (!isOpen) return null;

  const rules = [
    {
      num: '1',
      title: isArabic ? 'البرومبت الهندسي المحكم (System Prompt & Few-Shot)' : '1. Strict System Prompt & Few-Shot Examples',
      desc: isArabic
        ? 'النهايات المفتوحة بتلخبط النماذج الصغيرة. السيستم برومبت صارم ومزود بأمثلة محددة لتحويل Qwen 0.5B إلى مُصنف أوامر دقيق بنسبة خطأ شبه معدومة.'
        : 'Constrains Qwen 0.5B into a deterministic JSON command classifier with zero open-ended hallucination.',
      bad: isArabic ? 'الغلط: "أنت مساعد ذكي، ساعد المستخدم في أي حاجة."' : 'Bad: "You are a helpful AI assistant, answer anything."',
      good: isArabic ? 'الصح: "أنت صقر، نظام تشغيل ذكي. وظيفتك تحليل الجملة واستخراج أداة واحدة بصيغة JSON صارمة. ممنوع الهبد."' : 'Good: "You are Saqr OS. Extract exactly one tool as strict JSON from the registry."'
    },
    {
      num: '2',
      title: isArabic ? 'فصل المخ عن العضلات (Conductor & Execution Pattern)' : '2. Brain vs Muscle (Conductor Pattern)',
      desc: isArabic
        ? 'المخ: Qwen دوره الوحيد هو فهم القصد واختيار الأداة. العضلات: أكواد بايثون وPowerShell ومكتبة psutil الجاهزة والمختبرة، فالنتيجة دائماً 100% صحيحة.'
        : 'Brain: LLM handles intent classification only. Muscle: Native Python/PowerShell scripts execute deterministically.',
      bad: isArabic ? 'النموذج يولد كود معقد من دماغه في كل مرة ويتعرض للخطأ.' : 'Model generates raw Python code from scratch on low specs.',
      good: isArabic ? 'النموذج يختار أداة جاهزة ومختبرة مسبقاً من سجل Mega Skills.' : 'Model calls pre-tested native micro-kernel skills.'
    },
    {
      num: '3',
      title: isArabic ? 'حلقة التصحيح الذاتي (Error Feedback Loop)' : '3. Error Feedback Loop (Self-Healing)',
      desc: isArabic
        ? 'لو صقر حاول ينفذ أمر وطلع خطأ في الـ Terminal: السيستم بياخد رسالة الخطأ (Traceback) ويبعتها تاني للموديل ويقوله صلح الخطأ. في ثانية، الموديل بيعدل الكود وينفذه بنجاح!'
        : 'Intercepts terminal tracebacks and feeds them back into Qwen to patch code within 1 second.',
      bad: isArabic ? 'النظام يتوقف ويقول "عذراً حدث خطأ".' : 'System crashes and outputs fatal error message.',
      good: isArabic ? 'إعادة تمرير الـ Traceback وتصحيح المتغيرات تلقائياً وإعادة التشغيل.' : 'Auto-repairs code via traceback feed and re-runs seamlessly.'
    },
    {
      num: '4',
      title: isArabic ? 'الذاكرة السياقية الموجهة (Smart Context RAG)' : '4. Smart Context RAG (SQLite Indexing)',
      desc: isArabic
        ? 'النماذج الصغيرة عندها حد أقصى للكونتكست (2048 توكن). قاعدة بيانات SQLite تستخدم بحث خفيف بالكلمات لسحب فقط الجمل ذات الصلة وحقنها في البرومبت بدون حشو.'
        : 'SQLite persistent memory stores preferences and retrieves only relevant keywords to stay strictly below 2048 tokens.',
      bad: isArabic ? 'حشو كل محادثات الماضي داخل البرومبت وتجاوز حد الذاكرة وبطء الاستجابة.' : 'Dumping whole chat logs into prompt causing OOM.',
      good: isArabic ? '"يا أبو صقر، هل أكمل على نفس مشروع بايثون اللي كنا شغالين عليه امبارح؟"' : 'Injects only relevant project snippets on demand.'
    },
    {
      num: '5',
      title: isArabic ? 'التوجيه الهيكلي الصارم (Strict Structured Outputs)' : '5. Strict Structured JSON Outputs',
      desc: isArabic
        ? 'منع الموديل من الرغي والتطويل في الكلام، وإجباره على إخراج بيانات JSON البرمجية لتتنفذ في الخلفية بسرعة الصاروخ.'
        : 'Forces format: json so the engine parses and dispatches tasks at lightning speed.',
      bad: isArabic ? 'كتابة مقدمات طويلة وشروحات غير مطلوبة قبل التنفيذ.' : 'Verbose conversational fluff before taking action.',
      good: isArabic ? 'إخراج JSON نقي يُنفذ في الخلفية فوراً بدون تأخير.' : 'Pure machine-readable JSON executed instantly.'
    }
  ];

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-4xl w-full p-6 space-y-6 shadow-2xl my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold text-xl">
              🦅
            </div>
            <div>
              <h2 className="text-lg font-black text-white">
                {isArabic ? 'معمارية صقر وقواعد الذكاء الخمسة' : 'SAQR System Architecture & 5 Golden Rules'}
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                "الذكاء مش دايماً بحجم الموديل، الذكاء بمعمارية السيستم اللي حواليه"
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition"
          >
            ✕
          </button>
        </div>

        {/* 5 Rules Cards */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
            <Zap className="w-4 h-4" />
            <span>{isArabic ? 'القواعد الهندسية الصارمة لكفاءة Qwen 0.5B على 4GB RAM:' : 'The 5 Engineering Rules:'}</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {rules.map((rule) => (
              <div
                key={rule.num}
                className="p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between space-y-2"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center font-mono">
                      {rule.num}
                    </span>
                    <h4 className="font-bold text-slate-200 text-xs">
                      {rule.title}
                    </h4>
                  </div>
                  <p className="text-slate-400 leading-relaxed text-[11px]">
                    {rule.desc}
                  </p>
                </div>

                <div className="space-y-1 pt-2 border-t border-slate-900 text-[10px] font-mono">
                  <div className="text-rose-400/90 bg-rose-950/30 p-1.5 rounded border border-rose-900/40">
                    {rule.bad}
                  </div>
                  <div className="text-emerald-300 bg-emerald-950/30 p-1.5 rounded border border-emerald-800/40 font-bold">
                    {rule.good}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Micro-Kernel Architecture Blueprint Summary */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-500/20 space-y-3 text-xs">
          <h4 className="font-bold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            <span>{isArabic ? 'معمارية النواة المصغرة (Micro-Kernel Design Blueprint):' : 'Micro-Kernel Subsystems Blueprint:'}</span>
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[11px]">
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              <span className="text-emerald-400 font-bold block">1. core/router.py</span>
              <span className="text-slate-400 text-[10px]">Deterministic Few-Shot Router</span>
            </div>
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              <span className="text-teal-400 font-bold block">2. core/voice_engine.py</span>
              <span className="text-slate-400 text-[10px]">Offline SAPI5 + Speech STT</span>
            </div>
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              <span className="text-emerald-400 font-bold block">3. skills/dynamic_engine.py</span>
              <span className="text-slate-400 text-[10px]">1500+ Cmdlets & Dynamic Skills</span>
            </div>
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              <span className="text-cyan-400 font-bold block">4. memory/long_term_memory.py</span>
              <span className="text-slate-400 text-[10px]">SQLite RAG Context Injector</span>
            </div>
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              <span className="text-amber-400 font-bold block">5. monitors/proactive_health.py</span>
              <span className="text-slate-400 text-[10px]">60s Daemon & &gt;85% Purge</span>
            </div>
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              <span className="text-purple-400 font-bold block">6. bridge/phone_bridge.py</span>
              <span className="text-slate-400 text-[10px]">Port 8000 FastAPI Wi-Fi Bridge</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-2 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition"
          >
            {isArabic ? 'فهمت المعمارية، إغلاق' : 'Close Blueprint'}
          </button>
        </div>
      </div>
    </div>
  );
};
