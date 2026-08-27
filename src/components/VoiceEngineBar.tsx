import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, Square, Sparkles, Sliders } from 'lucide-react';

interface VoiceEngineBarProps {
  isListening: boolean;
  onStartListening: () => void;
  onStopListening: () => void;
  isSpeaking: boolean;
  lastSpokenText: string;
  onSpeakText: (text: string) => void;
  onStopSpeaking: () => void;
  isArabic: boolean;
}

export const VoiceEngineBar: React.FC<VoiceEngineBarProps> = ({
  isListening,
  onStartListening,
  onStopListening,
  isSpeaking,
  lastSpokenText,
  onSpeakText,
  onStopSpeaking,
  isArabic,
}) => {
  const [showSettings, setShowSettings] = useState(false);
  const [speechRate, setSpeechRate] = useState(1.05);
  const [speechPitch, setSpeechPitch] = useState(1.0);
  const [personaVoice, setPersonaVoice] = useState<'egyptian_jarvis' | 'standard_arabic' | 'english'>('egyptian_jarvis');
  const [waveformLevels, setWaveformLevels] = useState<number[]>([20, 35, 60, 45, 80, 50, 30, 65, 40, 25, 55, 30]);

  const animationFrameRef = useRef<number | null>(null);

  // Waveform animation when listening or speaking
  useEffect(() => {
    if (isListening || isSpeaking) {
      const updateWaveform = () => {
        setWaveformLevels(prev =>
          prev.map(() => Math.floor(Math.random() * 85) + 15)
        );
        animationFrameRef.current = requestAnimationFrame(updateWaveform);
      };
      animationFrameRef.current = requestAnimationFrame(updateWaveform);
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      setWaveformLevels([15, 20, 15, 25, 20, 15, 20, 15, 25, 15, 20, 15]);
    }
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isListening, isSpeaking]);

  return (
    <div className="bg-slate-900/90 border border-emerald-500/20 rounded-2xl p-3.5 shadow-xl shadow-slate-950/60 backdrop-blur-md relative overflow-hidden">
      {/* Glow background when active */}
      {(isListening || isSpeaking) && (
        <div className="absolute inset-0 bg-emerald-500/5 pointer-events-none animate-pulse" />
      )}

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 relative z-10">
        {/* Left: Status & Micro-Engine info */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className={`relative flex items-center justify-center w-11 h-11 rounded-xl border transition-all ${
            isListening
              ? 'bg-rose-500/20 border-rose-500/50 text-rose-400 animate-pulse'
              : isSpeaking
              ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
              : 'bg-slate-800/80 border-slate-700 text-slate-400'
          }`}>
            {isListening ? (
              <Mic className="w-5 h-5 animate-bounce" />
            ) : isSpeaking ? (
              <Volume2 className="w-5 h-5 animate-pulse" />
            ) : (
              <MicOff className="w-5 h-5" />
            )}
            {(isListening || isSpeaking) && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full animate-ping" />
            )}
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                {isListening
                  ? (isArabic ? 'صقر يستمع إليك الآن... 🎙️' : 'Listening to User...')
                  : isSpeaking
                  ? (isArabic ? 'صقر يتحدث صوتياً... 🔊' : 'Speaking Response...')
                  : (isArabic ? 'محرك الصوت غير المتزامن (Voice Engine)' : 'Asynchronous Voice Controller')}
              </span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-emerald-400 font-mono border border-slate-700">
                SAPI5 / WebSpeech (ar-EG)
              </span>
            </div>
            <p className="text-xs text-slate-400 line-clamp-1 italic">
              {lastSpokenText || (isArabic ? '"أهلاً بيك يا أبو صقر، أنا سامعك وجاهز لأي أمر."' : '"Ready for your voice command, Abu Saqr."')}
            </p>
          </div>
        </div>

        {/* Center: Audio Waveform Visualizer */}
        <div className="flex items-center gap-1 h-8 px-3 py-1 bg-slate-950/60 rounded-lg border border-slate-800/80">
          {waveformLevels.map((lvl, idx) => (
            <div
              key={idx}
              className={`w-1 rounded-full transition-all duration-75 ${
                isListening
                  ? 'bg-gradient-to-t from-rose-500 to-amber-400'
                  : isSpeaking
                  ? 'bg-gradient-to-t from-emerald-500 to-teal-300'
                  : 'bg-slate-700'
              }`}
              style={{ height: `${lvl}%` }}
            />
          ))}
        </div>

        {/* Right: Controls & Buttons */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {isSpeaking ? (
            <button
              id="stop-speaking-btn"
              onClick={onStopSpeaking}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/50 hover:bg-rose-900/70 text-rose-300 border border-rose-800/60 text-xs font-semibold transition"
            >
              <Square className="w-3.5 h-3.5" />
              <span>{isArabic ? 'إيقاف الصوت' : 'Mute Voice'}</span>
            </button>
          ) : (
            <button
              id="re-speak-btn"
              onClick={() => onSpeakText(lastSpokenText || (isArabic ? "أهلاً يا أبو صقر، النظام شغال بأعلى سرعة!" : "Hello Abu Saqr, system running at peak speed!"))}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-medium transition"
              title="إعادة نطق آخر رد"
            >
              <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">{isArabic ? 'استماع' : 'Re-Play'}</span>
            </button>
          )}

          {/* Microphone Main Push-to-Talk / Toggle */}
          <button
            id="mic-action-btn"
            onClick={isListening ? onStopListening : onStartListening}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md ${
              isListening
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-950/50 animate-pulse'
                : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-950/50'
            }`}
          >
            <Mic className="w-4 h-4" />
            <span>{isListening ? (isArabic ? 'إنهاء التسجيل' : 'Stop Mic') : (isArabic ? 'تكلم الآن 🎙️' : 'Speak Voice')}</span>
          </button>

          {/* Voice Tuning Config */}
          <button
            id="voice-settings-btn"
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 rounded-lg bg-slate-800/60 hover:bg-slate-700 text-slate-400 hover:text-slate-200 border border-slate-700 transition"
            title="إعدادات الصوت والنبرة"
          >
            <Sliders className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Voice Tuning Popdown */}
      {showSettings && (
        <div className="mt-3 pt-3 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="text-slate-400 block mb-1 font-medium">{isArabic ? 'شخصية ونبرة الصوت:' : 'Persona Dialect:'}</label>
            <select
              value={personaVoice}
              onChange={(e) => setPersonaVoice(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-slate-200 text-xs focus:border-emerald-500 outline-none"
            >
              <option value="egyptian_jarvis">صقر المصري (يا أبو صقر / مصري ذكي)</option>
              <option value="standard_arabic">عربي فصحى قياسي (SAPI5)</option>
              <option value="english">English (Jarvis Class)</option>
            </select>
          </div>
          <div>
            <div className="flex justify-between text-slate-400 mb-1">
              <span>{isArabic ? 'سرعة الكلام (Rate):' : 'Speech Rate:'}</span>
              <span className="font-mono text-emerald-400">{speechRate}x</span>
            </div>
            <input
              type="range"
              min="0.7"
              max="1.5"
              step="0.05"
              value={speechRate}
              onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>
          <div>
            <div className="flex justify-between text-slate-400 mb-1">
              <span>{isArabic ? 'طبقة الصوت (Pitch):' : 'Pitch:'}</span>
              <span className="font-mono text-teal-400">{speechPitch}</span>
            </div>
            <input
              type="range"
              min="0.7"
              max="1.4"
              step="0.05"
              value={speechPitch}
              onChange={(e) => setSpeechPitch(parseFloat(e.target.value))}
              className="w-full accent-teal-500"
            />
          </div>
        </div>
      )}
    </div>
  );
};
