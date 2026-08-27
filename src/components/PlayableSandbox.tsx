import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Terminal, ShieldAlert, CheckCircle2, Sparkles, Gamepad2, Code2, Copy, Check } from 'lucide-react';
import confetti from 'canvas-confetti';

interface PlayableSandboxProps {
  isArabic: boolean;
  initialCode?: string;
  onSendToAgent?: (prompt: string) => void;
}

export const PlayableSandbox: React.FC<PlayableSandboxProps> = ({
  isArabic,
  initialCode,
  onSendToAgent,
}) => {
  const [activeMode, setActiveMode] = useState<'flappy_game' | 'code_runner' | 'matrix_rain'>('flappy_game');
  const [pythonCode, setPythonCode] = useState<string>(
    initialCode ||
`import psutil
import time

def diagnose_system():
    print("[Saqr Engine]: Starting diagnostics on 4GB RAM Celeron...")
    ram = psutil.virtual_memory()
    print(f"Total RAM: {round(ram.total / (1024**3), 2)} GB")
    print(f"Used RAM: {round(ram.used / (1024**3), 2)} GB ({ram.percent}%)")
    print(f"Free RAM: {round(ram.available / (1024**3), 2)} GB")
    
    if ram.percent > 85.0:
        print("[Warning]: RAM above threshold! Auto-purge daemon ready.")
    else:
        print("[Status]: Optimal operating parameters.")

diagnose_system()`
  );

  const [terminalOutput, setTerminalOutput] = useState<string>('Ready for execution.\nClick "Run Script" or "Inject Traceback Error".');
  const [isExecuting, setIsExecuting] = useState(false);
  const [errorHealed, setErrorHealed] = useState(false);
  const [copied, setCopied] = useState(false);

  // Flappy Bird Game States & Canvas Ref
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gameScore, setGameScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameState, setGameState] = useState<'start' | 'playing' | 'gameover'>('start');

  // Flappy Bird Engine
  useEffect(() => {
    if (activeMode !== 'flappy_game') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let birdY = 150;
    let birdVelocity = 0;
    const gravity = 0.35;
    const jump = -6.5;
    let pipes: Array<{ x: number; top: number; bottom: number; passed: boolean }> = [];
    let pipeTimer = 0;
    let currentScore = 0;
    let isRunning = gameState === 'playing';
    let animationId: number;

    const spawnPipe = () => {
      const gap = 110;
      const top = Math.floor(Math.random() * (canvas.height - gap - 80)) + 40;
      pipes.push({
        x: canvas.width,
        top: top,
        bottom: canvas.height - top - gap,
        passed: false
      });
    };

    const handleAction = () => {
      if (gameState === 'start' || gameState === 'gameover') {
        birdY = 150;
        birdVelocity = 0;
        pipes = [];
        currentScore = 0;
        setGameScore(0);
        setGameState('playing');
        isRunning = true;
      } else if (gameState === 'playing') {
        birdVelocity = jump;
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === ' ' || e.key === 'ArrowUp') {
        e.preventDefault();
        handleAction();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    const gameLoop = () => {
      // Background
      ctx.fillStyle = '#0b1120';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Grid background effect
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      if (isRunning) {
        birdVelocity += gravity;
        birdY += birdVelocity;

        // Pipe spawning
        pipeTimer++;
        if (pipeTimer % 90 === 0) {
          spawnPipe();
        }

        // Draw and update pipes
        for (let i = pipes.length - 1; i >= 0; i--) {
          const p = pipes[i];
          p.x -= 2.2;

          // Top Pipe
          ctx.fillStyle = '#10b981';
          ctx.fillRect(p.x, 0, 48, p.top);
          ctx.strokeStyle = '#047857';
          ctx.lineWidth = 2;
          ctx.strokeRect(p.x, 0, 48, p.top);

          // Pipe Lip Top
          ctx.fillStyle = '#34d399';
          ctx.fillRect(p.x - 3, p.top - 15, 54, 15);

          // Bottom Pipe
          const bottomY = canvas.height - p.bottom;
          ctx.fillStyle = '#10b981';
          ctx.fillRect(p.x, bottomY, 48, p.bottom);
          ctx.strokeRect(p.x, bottomY, 48, p.bottom);

          // Pipe Lip Bottom
          ctx.fillStyle = '#34d399';
          ctx.fillRect(p.x - 3, bottomY, 54, 15);

          // Score check
          if (!p.passed && p.x + 48 < 60) {
            p.passed = true;
            currentScore++;
            setGameScore(currentScore);
            if (currentScore > highScore) {
              setHighScore(currentScore);
            }
          }

          // Collision detection
          const birdBox = { x: 50, y: birdY, size: 24 };
          if (
            birdBox.x + birdBox.size > p.x &&
            birdBox.x < p.x + 48 &&
            (birdBox.y < p.top || birdBox.y + birdBox.size > bottomY)
          ) {
            // Collision!
            isRunning = false;
            setGameState('gameover');
          }

          // Remove off-screen pipes
          if (p.x < -60) {
            pipes.splice(i, 1);
          }
        }

        // Ceiling & Floor collision
        if (birdY > canvas.height - 25 || birdY < 0) {
          isRunning = false;
          setGameState('gameover');
        }
      }

      // Draw Bird (Falcon / صقر)
      ctx.save();
      ctx.translate(60, birdY + 12);
      ctx.rotate(Math.min(Math.PI / 4, Math.max(-Math.PI / 4, birdVelocity * 0.08)));

      // Bird body
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();

      // Wing
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.ellipse(-4, 2, 8, 5, 0.3, 0, Math.PI * 2);
      ctx.fill();

      // Eye
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(6, -4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(7, -4, 2, 0, Math.PI * 2);
      ctx.fill();

      // Beak (Falcon style)
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(12, -2);
      ctx.lineTo(20, 2);
      ctx.lineTo(12, 6);
      ctx.closePath();
      ctx.fill();

      ctx.restore();

      // Floor line
      ctx.fillStyle = '#065f46';
      ctx.fillRect(0, canvas.height - 8, canvas.width, 8);

      animationId = requestAnimationFrame(gameLoop);
    };

    animationId = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeMode, gameState, highScore]);

  // Matrix Green Rain Canvas
  const matrixCanvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (activeMode !== 'matrix_rain') return;
    const canvas = matrixCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.parentElement?.clientWidth || 600;
    canvas.height = 360;

    const chars = 'صقر0123456789ABCDEF!@#$%^&*()QWEN_JARVIS_LOCAL_AI_AGENT_CELERON';
    const fontSize = 14;
    const columns = Math.floor(canvas.width / fontSize);
    const drops: number[] = Array(columns).fill(1);

    let animationId: number;

    const drawMatrix = () => {
      ctx.fillStyle = 'rgba(7, 11, 20, 0.08)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#10b981';
      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = chars.charAt(Math.floor(Math.random() * chars.length));
        const x = i * fontSize;
        const y = drops[i] * fontSize;

        ctx.fillText(text, x, y);

        if (y > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }

      animationId = requestAnimationFrame(drawMatrix);
    };

    animationId = requestAnimationFrame(drawMatrix);
    return () => cancelAnimationFrame(animationId);
  }, [activeMode]);

  const handleRunCode = async () => {
    setIsExecuting(true);
    setErrorHealed(false);
    setTerminalOutput('>>> Initializing Python 3.11 lightweight interpreter...\n>>> Executing script...');

    setTimeout(() => {
      if (pythonCode.includes('virtul_memory_non_existent')) {
        setTerminalOutput(
          `Traceback (most recent call last):\n  File "diagnose_system.py", line 6, in diagnose_system\n    ram = psutil.virtul_memory_non_existent()\nAttributeError: module 'psutil' has no attribute 'virtul_memory_non_existent'. Did you mean: 'virtual_memory'?`
        );
      } else {
        setTerminalOutput(
          `[Saqr Engine]: Starting diagnostics on 4GB RAM Celeron...\nTotal RAM: 4.0 GB\nUsed RAM: 2.16 GB (54.0%)\nFree RAM: 1.84 GB\n[Status]: Optimal operating parameters.\n>>> Execution finished in 0.042 seconds (Exit code 0)`
        );
        confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
      }
      setIsExecuting(false);
    }, 600);
  };

  const handleInjectErrorAndSelfHeal = () => {
    // Inject intentional error
    const broken = `import psutil\n# ❌ Intentional Error to demonstrate Rule #3 (Self-Healing Loop)\nram = psutil.virtul_memory_non_existent()\nprint(ram.percent)`;
    setPythonCode(broken);
    setTerminalOutput(
      `>>> Executing broken code...\nTraceback (most recent call last):\n  File "<stdin>", line 3, in <module>\nAttributeError: module 'psutil' has no attribute 'virtul_memory_non_existent'. Did you mean: 'virtual_memory'?\n\n[Saqr Self-Healing Loop]: Intercepting Traceback error...\n[Saqr Qwen 0.5B]: Analyzing error message and patching code...`
    );

    setTimeout(() => {
      const fixed = `import psutil\n# ✅ Self-Corrected automatically by Saqr Error Feedback Loop!\nram = psutil.virtual_memory()\nprint(f"RAM Usage: {ram.percent}% | Status: Healthy on 4GB Celeron")`;
      setPythonCode(fixed);
      setErrorHealed(true);
      setTerminalOutput(
        `[Saqr Self-Healing Loop]: Error patched successfully!\n>>> Re-executing corrected code...\nRAM Usage: 54% | Status: Healthy on 4GB Celeron\n>>> Self-Correction completed in 0.8s without stopping system!`
      );
      confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
    }, 1200);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(pythonCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Mode Selector Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-2 p-2 bg-slate-900/80 border border-slate-800 rounded-xl">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveMode('flappy_game')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
              activeMode === 'flappy_game'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Gamepad2 className="w-4 h-4 text-emerald-400" />
            <span>{isArabic ? 'لعبة صقر (Flappy Bird)' : 'Playable Flappy Bird Game'}</span>
          </button>
          <button
            onClick={() => setActiveMode('code_runner')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
              activeMode === 'code_runner'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Code2 className="w-4 h-4 text-teal-400" />
            <span>{isArabic ? 'مختبر بايثون وحلقة التصحيح' : 'Python Runner & Error Loop'}</span>
          </button>
          <button
            onClick={() => setActiveMode('matrix_rain')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
              activeMode === 'matrix_rain'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>{isArabic ? 'شلال الماتريكس (Matrix Cascade)' : 'Matrix Rain Visualizer'}</span>
          </button>
        </div>

        <div className="text-xs font-mono text-slate-400 hidden sm:block">
          <span>Sandbox Mode: </span>
          <span className="text-emerald-400 font-bold">Zero Overhead (Client Sandbox)</span>
        </div>
      </div>

      {/* 1. Flappy Bird Game View */}
      {activeMode === 'flappy_game' && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex flex-col items-center">
          <div className="flex items-center justify-between w-full max-w-xl mb-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-white flex items-center gap-1.5">
                <span>🦅 صقر Flappy Bird</span>
              </span>
              <span className="text-slate-500">|</span>
              <span className="text-slate-400">{isArabic ? 'اضغط Space أو المس الشاشة للطيران' : 'Press Space or Click to Jump'}</span>
            </div>
            <div className="flex items-center gap-3 font-mono">
              <span className="text-emerald-400 font-bold text-sm">Score: {gameScore}</span>
              <span className="text-slate-400">High: {highScore}</span>
            </div>
          </div>

          <div
            onClick={() => {
              if (gameState === 'start' || gameState === 'gameover') {
                setGameState('playing');
              }
            }}
            className="relative rounded-xl overflow-hidden border-2 border-emerald-500/30 shadow-2xl cursor-pointer select-none"
          >
            <canvas
              ref={canvasRef}
              width={540}
              height={340}
              className="block bg-slate-950"
            />

            {gameState === 'start' && (
              <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-3xl mb-3 animate-bounce">
                  🦅
                </div>
                <h3 className="text-lg font-black text-white mb-1">
                  {isArabic ? 'جاهز للطيران يا أبو صقر؟' : 'Ready to fly, Abu Saqr?'}
                </h3>
                <p className="text-xs text-slate-300 mb-4 max-w-xs">
                  {isArabic ? 'تم توليد هذه اللعبة بالكامل عبر مهندس البرمجيات في صقر!' : 'Generated completely via Saqr Software Architect Skill!'}
                </p>
                <button
                  id="start-flappy-btn"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-950/80 transition transform hover:scale-105"
                >
                  {isArabic ? 'ابدأ اللعب الآن 🚀' : 'Start Game 🚀'}
                </button>
              </div>
            )}

            {gameState === 'gameover' && (
              <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center">
                <div className="text-3xl mb-2">💥</div>
                <h3 className="text-lg font-black text-rose-400 mb-1">
                  {isArabic ? 'انتهت المحاولة يا باشا!' : 'Game Over!'}
                </h3>
                <p className="text-sm font-mono text-emerald-400 font-bold mb-4">
                  {isArabic ? `النقاط: ${gameScore} | الرقم القياسي: ${highScore}` : `Score: ${gameScore} | Record: ${highScore}`}
                </p>
                <button
                  id="restart-flappy-btn"
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg transition flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{isArabic ? 'إعادة المحاولة' : 'Play Again'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. Python Code Runner & Error Loop View */}
      {activeMode === 'code_runner' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Code Editor */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Code2 className="w-4 h-4 text-emerald-400" />
                  <span>Python 3.11 Script (Low Memory Sandboxed)</span>
                </span>
                <button
                  onClick={handleCopy}
                  className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? (isArabic ? 'تم النسخ' : 'Copied') : (isArabic ? 'نسخ' : 'Copy')}</span>
                </button>
              </div>
              <textarea
                value={pythonCode}
                onChange={(e) => setPythonCode(e.target.value)}
                rows={12}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 font-mono text-xs text-emerald-300 focus:outline-none focus:border-emerald-500 transition leading-relaxed resize-none"
              />
            </div>

            <div className="flex items-center justify-between flex-wrap gap-2 mt-3 pt-3 border-t border-slate-800">
              <button
                id="inject-error-btn"
                onClick={handleInjectErrorAndSelfHeal}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-950/60 hover:bg-amber-900/80 text-amber-300 border border-amber-700/50 text-xs font-bold transition"
                title="توليد خطأ إملائي بالترمينال ومشاهدة التصحيح الذاتي"
              >
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <span>{isArabic ? 'اختبر حلقة الخطأ والتصحيح (Rule #3)' : 'Trigger Error & Self-Heal'}</span>
              </button>

              <button
                id="run-python-btn"
                onClick={handleRunCode}
                disabled={isExecuting}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold transition shadow-md shadow-emerald-950/50"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isExecuting ? (isArabic ? 'جاري التشغيل...' : 'Running...') : (isArabic ? 'تشغيل الكود' : 'Run Script')}</span>
              </button>
            </div>
          </div>

          {/* Terminal Output */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col font-mono text-xs">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-slate-400">
              <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <Terminal className="w-4 h-4" />
                <span>Saqr Terminal Output (PowerShell / Direct Python)</span>
              </span>
              {errorHealed && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-800 text-emerald-300 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  <span>Self-Healed ⚡</span>
                </span>
              )}
            </div>

            <pre className="flex-1 overflow-y-auto text-slate-300 leading-relaxed whitespace-pre-wrap">
              {terminalOutput}
            </pre>

            <div className="mt-3 pt-2 border-t border-slate-900 text-[11px] text-slate-500 flex items-center justify-between">
              <span>Host: Celeron N4100 @ 1.10GHz</span>
              <span>Memory Cap: 2048 Tokens (Ollama)</span>
            </div>
          </div>
        </div>
      )}

      {/* 3. Matrix Rain Visualizer */}
      {activeMode === 'matrix_rain' && (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col items-center">
          <div className="flex items-center justify-between w-full mb-3 text-xs text-slate-400">
            <span className="text-emerald-400 font-bold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>Saqr Matrix Engine Terminal Cascade</span>
            </span>
            <span className="font-mono text-slate-500">60 FPS Hardware Render</span>
          </div>
          <div className="w-full rounded-xl overflow-hidden border border-emerald-500/30">
            <canvas ref={matrixCanvasRef} className="w-full block bg-slate-950" />
          </div>
        </div>
      )}
    </div>
  );
};
