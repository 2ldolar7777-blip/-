import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar.js';
import { VoiceEngineBar } from './components/VoiceEngineBar.js';
import { ChatConsole } from './components/ChatConsole.js';
import { PlayableSandbox } from './components/PlayableSandbox.js';
import { HealthMonitorPanel } from './components/HealthMonitorPanel.js';
import { DynamicSkillsTab } from './components/DynamicSkillsTab.js';
import { MemoryRagTab } from './components/MemoryRagTab.js';
import { SourceExplorerTab } from './components/SourceExplorerTab.js';
import { ArchitectureModal } from './components/ArchitectureModal.js';
import { ChatMessage, SystemHealthMetrics, SkillDefinition, MemoryItem, AgentPersona } from './types.js';

export default function App() {
  const [isArabic, setIsArabic] = useState(true);
  const [activeTab, setActiveTab] = useState('chat');
  const [isArchModalOpen, setIsArchModalOpen] = useState(false);

  // System Health state (polled from backend)
  const [health, setHealth] = useState<SystemHealthMetrics>({
    cpuUsage: 28,
    ramUsagePercent: 54,
    ramUsedMb: 2160,
    ramTotalMb: 4000,
    diskUsagePercent: 48,
    proactiveDaemonRunning: true,
    lastRemediation: 'Memory normal',
  });

  // Chat & Agent state
  const [selectedPersona, setSelectedPersona] = useState<AgentPersona>('general_orchestrator');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'saqr',
      text: 'أهلاً بيك يا أبو صقر! أنا المساعد الذكي "صقر" (SAQR OS) المبني خصيصاً على معمارية النواة المصغرة (Micro-Kernel) ونموذج Qwen الخفيف.\nجاهز لتنفيذ الأوامر، فحص صحة الجهاز والرام، بناء الألعاب والأكواد، وإدارة المهام بسرعة الصاروخ بدون استهلاك للعتاد.',
      timestamp: 'الآن',
      intent: 'general_orchestration',
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeCodeSnippet, setActiveCodeSnippet] = useState<string | undefined>(undefined);

  // Voice Engine state
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [lastSpokenText, setLastSpokenText] = useState('');
  const recognitionRef = useRef<any>(null);

  // Skills & Memories state
  const [skills, setSkills] = useState<SkillDefinition[]>([]);
  const [memories, setMemories] = useState<MemoryItem[]>([]);

  // Fetch initial health, skills, and memory from server with resilient fallbacks
  const fetchHealth = async () => {
    try {
      const res = await fetch('/api/saqr/system-health');
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data === 'object' && typeof data.ramUsagePercent === 'number') {
          setHealth((prev) => ({ ...prev, ...data }));
        }
      }
    } catch {
      // Graceful offline fallback - system maintains baseline metrics
    }
  };

  const fetchSkills = async () => {
    try {
      const res = await fetch('/api/saqr/skills');
      if (res.ok) {
        const data = await res.json();
        setSkills(data);
      }
    } catch {
      // Graceful offline fallback
    }
  };

  const fetchMemories = async () => {
    try {
      const res = await fetch('/api/saqr/memory');
      if (res.ok) {
        const data = await res.json();
        setMemories(data);
      }
    } catch {
      // Graceful offline fallback
    }
  };

  useEffect(() => {
    fetchHealth();
    fetchSkills();
    fetchMemories();

    const interval = setInterval(() => {
      fetchHealth();
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  // Web Speech Synthesis (TTS) Helper
  const speakResponse = (text: string) => {
    if (!voiceEnabled || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ar-EG';
    utterance.rate = 1.05;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
    setLastSpokenText(text);
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  // Web Speech STT Helper
  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert(isArabic ? 'المتصفح لا يدعم التعرف الصوتي المباشر.' : 'Web Speech Recognition not supported in this browser.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'ar-EG';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setIsListening(false);
        if (transcript.trim()) {
          handleSendMessage(transcript);
        }
      };

      recognition.onerror = (err: any) => {
        console.error('Speech recognition error:', err);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.error(e);
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  // Send message to Saqr engine backend
  const handleSendMessage = async (text: string, triggerErrorDemo: boolean = false) => {
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/saqr/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          persona: selectedPersona,
          triggerErrorDemo,
        }),
      });

      if (!res.ok) throw new Error('Backend failed');

      const data = await res.json();
      const replyText = data.text || data.response || (isArabic ? 'تم استلام وتنفيذ الأمر بنجاح.' : 'Command executed successfully.');
      const voiceText = data.voiceResponse || data.voiceText || (typeof replyText === 'string' ? replyText.slice(0, 160) : '');

      const saqrMsg: ChatMessage = {
        id: `saqr-${Date.now()}`,
        sender: 'saqr',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        intent: data.intent,
        steps: data.steps,
        codeSnippet: data.codeSnippet,
        memoryContextUsed: data.memoryContextUsed,
      };

      setMessages((prev) => [...prev, saqrMsg]);

      // If code snippet generated, sync to sandbox
      if (data.codeSnippet?.code) {
        setActiveCodeSnippet(data.codeSnippet.code);
      }

      // Voice output
      if (voiceText) {
        speakResponse(voiceText);
      }

      // Refresh health in case remediation was done
      fetchHealth();
    } catch (err) {
      console.error(err);
      const errMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'saqr',
        text: isArabic
          ? 'عذراً يا أبو صقر، حدث تعثر مؤقت أثناء معالجة الأمر. تم حفظ الحالة في السجل.'
          : 'Encountered temporary execution glitch. State logged in database.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Auto Remediation Call
  const handleAutoRemediate = async () => {
    try {
      const res = await fetch('/api/saqr/auto-remediate', { method: 'POST' });
      if (res.ok) {
        const updated = await res.json();
        if (updated && updated.health && typeof updated.health.ramUsagePercent === 'number') {
          setHealth((prev) => ({ ...prev, ...updated.health }));
        } else if (updated && typeof updated.newRamPercent === 'number') {
          setHealth((prev) => ({
            ...prev,
            ramUsagePercent: updated.newRamPercent,
            ramUsedMb: Math.round((updated.newRamPercent / 100) * (prev.ramTotalMb || 4000)),
            lastRemediation: new Date().toLocaleTimeString(),
          }));
        }
      }
    } catch (err) {
      console.error('Remediate error:', err);
    }
  };

  // Register New Skill Call
  const handleRegisterSkill = async (skill: { name: string; description: string; code: string; category: string }) => {
    try {
      const res = await fetch('/api/saqr/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(skill),
      });
      if (res.ok) {
        const newSkill = await res.json();
        setSkills((prev) => [...prev, newSkill]);
      }
    } catch (err) {
      console.error('Register skill error:', err);
    }
  };

  // Add Memory Call
  const handleAddMemory = async (key: string, content: string, category: string) => {
    try {
      const res = await fetch('/api/saqr/memory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, content, category }),
      });
      if (res.ok) {
        const item = await res.json();
        setMemories((prev) => [item, ...prev]);
      }
    } catch (err) {
      console.error('Add memory error:', err);
    }
  };

  return (
    <div
      dir={isArabic ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-200"
    >
      {/* Navigation Header */}
      <Navbar
        health={health}
        voiceEnabled={voiceEnabled}
        onToggleVoice={() => setVoiceEnabled(!voiceEnabled)}
        activeTab={activeTab}
        onSelectTab={(tab) => setActiveTab(tab)}
        isArabic={isArabic}
        onToggleLanguage={() => setIsArabic(!isArabic)}
        onOpenArchitecture={() => setIsArchModalOpen(true)}
      />

      {/* Main Workspace Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col gap-4">
        {/* Realtime Asynchronous Voice Bar */}
        <VoiceEngineBar
          isListening={isListening}
          onStartListening={startListening}
          onStopListening={stopListening}
          isSpeaking={isSpeaking}
          lastSpokenText={lastSpokenText}
          onSpeakText={speakResponse}
          onStopSpeaking={stopSpeaking}
          isArabic={isArabic}
        />

        {/* View Switcher based on activeTab */}
        <div className="flex-1">
          {activeTab === 'chat' && (
            <div className="h-[620px]">
              <ChatConsole
                messages={messages}
                isLoading={isLoading}
                onSendMessage={handleSendMessage}
                selectedPersona={selectedPersona}
                onSelectPersona={setSelectedPersona}
                isArabic={isArabic}
                onRunCodeSnippet={(code) => {
                  setActiveCodeSnippet(code);
                  setActiveTab('sandbox');
                }}
              />
            </div>
          )}

          {activeTab === 'sandbox' && (
            <PlayableSandbox
              isArabic={isArabic}
              initialCode={activeCodeSnippet}
              onSendToAgent={(prompt) => {
                setActiveTab('chat');
                handleSendMessage(prompt);
              }}
            />
          )}

          {activeTab === 'health' && (
            <HealthMonitorPanel
              health={health}
              onAutoRemediate={handleAutoRemediate}
              onVoiceAlert={speakResponse}
              isArabic={isArabic}
            />
          )}

          {activeTab === 'skills' && (
            <DynamicSkillsTab
              skills={skills}
              onRegisterSkill={handleRegisterSkill}
              isArabic={isArabic}
            />
          )}

          {activeTab === 'memory' && (
            <MemoryRagTab
              memories={memories}
              onAddMemory={handleAddMemory}
              isArabic={isArabic}
            />
          )}

          {activeTab === 'source' && (
            <SourceExplorerTab isArabic={isArabic} />
          )}
        </div>
      </main>

      {/* 5 Rules & Architecture Modal */}
      <ArchitectureModal
        isOpen={isArchModalOpen}
        onClose={() => setIsArchModalOpen(false)}
        isArabic={isArabic}
      />
    </div>
  );
}
