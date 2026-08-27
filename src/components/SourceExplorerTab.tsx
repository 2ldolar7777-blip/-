import React, { useState, useEffect } from 'react';
import { FileCode2, Folder, Copy, Check, Download, ExternalLink, Terminal, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface PythonFile {
  path: string;
  name: string;
  category: string;
  description: string;
  code: string;
}

interface SourceExplorerTabProps {
  isArabic: boolean;
}

export const SourceExplorerTab: React.FC<SourceExplorerTabProps> = ({ isArabic }) => {
  const [files, setFiles] = useState<PythonFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<PythonFile | null>(null);
  const [copied, setCopied] = useState(false);
  const [downloadAllStatus, setDownloadAllStatus] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/saqr/source-files')
      .then((res) => {
        if (!res.ok) throw new Error('Source files not ready');
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          setFiles(data);
          if (data.length > 0) {
            setSelectedFile(data[0]);
          }
        }
      })
      .catch(() => {
        // Handled silently during container boot
      });
  }, []);

  const handleCopy = () => {
    if (!selectedFile) return;
    navigator.clipboard.writeText(selectedFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSingle = (file: PythonFile) => {
    const blob = new Blob([file.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadAll = () => {
    // Generate individual downloads or JSON bundle
    files.forEach((file) => {
      handleDownloadSingle(file);
    });
    setDownloadAllStatus(isArabic ? 'تم تنزيل جميع ملفات بايثون للمحرك بنجاح!' : 'All Python source modules downloaded!');
    confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
    setTimeout(() => setDownloadAllStatus(null), 4000);
  };

  // Group files by folder category
  const categories = Array.from(new Set(files.map((f) => f.category)));

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-900/40 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <FileCode2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-black text-white">
                {isArabic ? 'مستكشف كود المحرك الأصلي (Python Source Code)' : 'Standalone Python Engine Codebase'}
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
                100% Offline Python
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {isArabic
                ? 'الهيكل المصدري الكامل لمشروع صقر كود بايثون جاهز للتشغيل على سطح المكتب عبر Ollama'
                : 'All modular Python files ready for local desktop execution with Ollama (qwen2.5:1.5b).'}
            </p>
          </div>
        </div>

        <button
          id="download-all-code-btn"
          onClick={handleDownloadAll}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-950/50 transition whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>{isArabic ? 'تنزيل حزمة بايثون كاملة' : 'Download Python Engine Files'}</span>
        </button>
      </div>

      {downloadAllStatus && (
        <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2 animate-fadeIn font-semibold">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>{downloadAllStatus}</span>
        </div>
      )}

      {/* Explorer Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Sidebar: File Tree */}
        <div className="lg:col-span-4 bg-slate-950 border border-slate-800 rounded-2xl p-3 space-y-3 font-mono text-xs max-h-[600px] overflow-y-auto">
          <div className="text-slate-400 text-[11px] uppercase tracking-wider font-bold px-2 pb-1 border-b border-slate-800 flex items-center justify-between">
            <span>Project File Tree</span>
            <span className="text-emerald-400 font-normal">{files.length} files</span>
          </div>

          <div className="space-y-2">
            {categories.map((cat) => (
              <div key={cat} className="space-y-1">
                <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-bold px-1.5 py-0.5">
                  <Folder className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="uppercase">{cat}/</span>
                </div>
                <div className="space-y-0.5 pl-3 rtl:pl-0 rtl:pr-3 border-l rtl:border-l-0 rtl:border-r border-slate-800">
                  {files
                    .filter((f) => f.category === cat)
                    .map((file) => {
                      const isSelected = selectedFile?.path === file.path;
                      return (
                        <button
                          key={file.path}
                          onClick={() => setSelectedFile(file)}
                          className={`w-full text-left rtl:text-right px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between transition ${
                            isSelected
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold'
                              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                          }`}
                        >
                          <span className="truncate">{file.name}</span>
                          <span className="text-[10px] text-slate-500 opacity-80">.py</span>
                        </button>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Code Viewer */}
        <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
          {selectedFile ? (
            <div className="space-y-3">
              {/* File Info Bar */}
              <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-slate-800 text-xs">
                <div className="flex items-center gap-2">
                  <FileCode2 className="w-4 h-4 text-emerald-400" />
                  <span className="font-mono font-bold text-white">{selectedFile.path}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 transition"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? (isArabic ? 'تم النسخ' : 'Copied') : (isArabic ? 'نسخ الكود' : 'Copy Code')}</span>
                  </button>
                  <button
                    onClick={() => handleDownloadSingle(selectedFile)}
                    className="flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 px-2.5 py-1 rounded bg-emerald-950/60 border border-emerald-800 transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isArabic ? 'تنزيل الملف' : 'Download'}</span>
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-400 italic">
                {selectedFile.description}
              </p>

              {/* Code text block */}
              <pre className="p-4 bg-slate-900/90 border border-slate-800 rounded-xl font-mono text-xs text-emerald-300 overflow-x-auto max-h-[480px] leading-relaxed select-text">
                <code>{selectedFile.code}</code>
              </pre>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-slate-500 text-xs">
              <span>اختر ملفاً من القائمة الجانبية لمعاينته</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
