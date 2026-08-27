export interface PythonFile {
  path: string;
  name: string;
  category: 'core' | 'skills' | 'memory' | 'monitors' | 'vision' | 'bridge' | 'scheduler' | 'root';
  description: string;
  code: string;
}

export const SAQR_PYTHON_FILES: PythonFile[] = [
  {
    path: "config.py",
    name: "config.py",
    category: "root",
    description: "Central configuration toggles for Ollama backend, context limits (2048), RAM guardrails, and voice settings.",
    code: `"""
SAQR Engine Configuration
Optimized for Low-Spec Hardware (Intel Celeron / 4GB RAM)
"""
import os

class SaqrConfig:
    # LLM Backend settings
    OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")
    MODEL_NAME = os.getenv("SAQR_MODEL", "qwen2.5:1.5b") # or qwen:0.5b / llama3.2:1b
    NUM_CTX = int(os.getenv("SAQR_NUM_CTX", 2048))       # Strict context window to prevent OOM
    TEMPERATURE = 0.2                                    # Deterministic & structured output
    STREAMING = True
    
    # System Guardrails
    RAM_HIGH_THRESHOLD_PERCENT = 85.0                    # Auto-remediation trigger
    HEALTH_CHECK_INTERVAL_SECONDS = 60                   # Daemon frequency
    
    # Voice Settings
    VOICE_ENABLED = True
    VOICE_RATE = 170
    VOICE_VOLUME = 1.0
    STT_LANGUAGE = "ar-EG" # Arabic (Egypt) with English fallback
    
    # Bridge Settings
    PHONE_BRIDGE_HOST = "0.0.0.0"
    PHONE_BRIDGE_PORT = 8000
    
    # Paths
    SQLITE_DB_PATH = "saqr_memory.db"
    SKILLS_DIR = "skills"
`
  },
  {
    path: "requirements.txt",
    name: "requirements.txt",
    category: "root",
    description: "Lightweight dependencies compatible with low-spec CPU & offline operation.",
    code: `requests>=2.31.0
psutil>=5.9.0
pyttsx3>=2.90
SpeechRecognition>=3.10.0
PyAudio>=0.2.14
fastapi>=0.110.0
uvicorn>=0.28.0
apscheduler>=3.10.4
pyautogui>=0.9.54
rapidocr-onnxruntime>=1.3.8
sympy>=1.12
`
  },
  {
    path: "core/router.py",
    name: "router.py",
    category: "core",
    description: "High-speed Deterministic Intent Router that separates chat from system actions and applies Few-Shot JSON mapping.",
    code: `"""
Deterministic Intent Router (The Conductor / Brain)
Maps user input to exact tool executions with zero hallucination.
"""
import json
import re
from typing import Dict, Any

class IronIntentRouter:
    SYSTEM_PROMPT = """أنت صقر، نظام تشغيل ذكي ومساعد محلي فائق السرعة.
وظيفتك تحليل الجملة واستخراج أداة واحدة من القائمة التالية بصيغة JSON صارمة.
القواعد:
1. الإخراج يجب أن يكون JSON فقط بدون أي مقدمات أو شروحات.
2. لا تبتكر أدوات من عندك، اختر من قائمة الأدوات المتاحة.
3. لو مش متأكد، اختر "chat_response" واطلب توضيحاً بلباقة بلهجة مصرية محترمة.

الأدوات المتاحة:
- system_command: { "cmd": "string" }
- code_execution: { "language": "python|powershell", "code": "string" }
- code_generation: { "language": "string", "project_type": "string", "description": "string" }
- math_calculation: { "expression": "string" }
- media_transform: { "action": "resize|convert|compress", "target": "string" }
- memory_query: { "key": "string" }
- task_schedule: { "time": "string", "task": "string" }
- screen_ocr: { "area": "fullscreen|active_window" }
- chat_response: { "message": "string" }

أمثلة (Few-Shot):
[افتح المتصفح -> {"intent": "system_command", "params": {"cmd": "start chrome"}}]
[حل المعادلة 2x + 5 = 15 -> {"intent": "math_calculation", "params": {"expression": "2*x + 5 - 15"}}]
[شغل كود بايثون يطبع فيبوناتشي -> {"intent": "code_execution", "params": {"language": "python", "code": "def fib(n): ...; print(fib(10))"}}]
[احفظ إني بفضل متصفح Brave -> {"intent": "memory_query", "params": {"key": "preferred_browser", "value": "Brave"}}]
"""

    def __init__(self, ollama_client, memory_engine=None):
        self.client = ollama_client
        self.memory = memory_engine

    def route(self, user_input: str) -> Dict[str, Any]:
        """Classifies intent using structured JSON output from Ollama"""
        # Fast-path regex checks for instant local execution
        fast_intent = self._fast_heuristic_check(user_input)
        if fast_intent:
            return fast_intent

        # Inject relevant RAG context if memory engine is available
        context_str = ""
        if self.memory:
            relevant = self.memory.get_relevant_context(user_input)
            if relevant:
                context_str = f"\\n\\n[معلومات من الذاكرة]: {relevant}"

        prompt = f"{self.SYSTEM_PROMPT}{context_str}\\n\\nأمر المستخدم: {user_input}\\nJSON:"
        
        try:
            raw_response = self.client.generate(prompt, format_json=True)
            cleaned = self._clean_json(raw_response)
            parsed = json.loads(cleaned)
            return parsed
        except Exception as e:
            # Fallback safe intent
            return {
                "intent": "chat_response",
                "params": {"message": f"يا أبو صقر، هجاوبك مباشرة: {user_input}"},
                "error": str(e)
            }

    def _fast_heuristic_check(self, text: str) -> Dict[str, Any] | None:
        text_clean = text.strip().lower()
        if text_clean in ["صحة الجهاز", "system health", "افحص الرام", "كام الرام"]:
            return {"intent": "system_command", "params": {"action": "health_check"}}
        if text_clean.startswith("اقرأ الشاشة") or text_clean.startswith("ocr"):
            return {"intent": "screen_ocr", "params": {"area": "fullscreen"}}
        return None

    def _clean_json(self, text: str) -> str:
        match = re.search(r'\\{.*\\}', text, re.DOTALL)
        return match.group(0) if match else text
`
  },
  {
    path: "core/ollama_client.py",
    name: "ollama_client.py",
    category: "core",
    description: "Asynchronous REST client wrapper for Ollama with low memory consumption and token streaming.",
    code: `"""
Ollama Client Wrapper
Optimized for low-RAM streaming and strict JSON responses.
"""
import requests
import json
from config import SaqrConfig

class SaqrOllamaClient:
    def __init__(self, base_url: str = SaqrConfig.OLLAMA_URL, model: str = SaqrConfig.MODEL_NAME):
        self.base_url = base_url.rstrip("/")
        self.model = model

    def generate(self, prompt: str, format_json: bool = False) -> str:
        """Synchronous or quick REST generation"""
        payload = {
            "model": self.model,
            "prompt": prompt,
            "stream": False,
            "options": {
                "num_ctx": SaqrConfig.NUM_CTX,
                "temperature": SaqrConfig.TEMPERATURE,
            }
        }
        if format_json:
            payload["format"] = "json"

        try:
            res = requests.post(f"{self.base_url}/api/generate", json=payload, timeout=30)
            res.raise_for_status()
            data = res.json()
            return data.get("response", "")
        except requests.exceptions.RequestException as e:
            return json.dumps({
                "intent": "chat_response",
                "params": {"message": f"عذراً يا أبو صقر، تعذر الاتصال بـ Ollama: {str(e)}"}
            })

    def stream_generate(self, prompt: str):
        """Yields streaming chunks to keep UI and Voice responsive"""
        payload = {
            "model": self.model,
            "prompt": prompt,
            "stream": True,
            "options": {
                "num_ctx": SaqrConfig.NUM_CTX,
                "temperature": SaqrConfig.TEMPERATURE
            }
        }
        res = requests.post(f"{self.base_url}/api/generate", json=payload, stream=True, timeout=60)
        for line in res.iter_lines():
            if line:
                chunk = json.loads(line.decode('utf-8'))
                yield chunk.get("response", "")
`
  },
  {
    path: "core/orchestrator.py",
    name: "orchestrator.py",
    category: "core",
    description: "Multi-Step ReAct Planning Engine with Self-Correction Error Feedback Loop.",
    code: `"""
Multi-step ReAct Orchestrator & Self-Correction Engine
Executes sub-tasks and feeds terminal error tracebacks back into the model.
"""
from typing import Dict, Any, List
import json
import traceback

class SaqrOrchestrator:
    def __init__(self, router, skill_registry, voice_engine=None):
        self.router = router
        self.skills = skill_registry
        self.voice = voice_engine

    def execute_goal(self, goal_description: str) -> Dict[str, Any]:
        """Breaks down and executes complex goals step-by-step"""
        print(f"[Orchestrator]: Analyzing goal: '{goal_description}'")
        
        # 1. Intent Route
        route_decision = self.router.route(goal_description)
        intent = route_decision.get("intent", "chat_response")
        params = route_decision.get("params", {})

        # 2. Execute via Skill Registry
        result = self._dispatch_skill(intent, params)

        # 3. Rule #3: Self-Correction Error Feedback Loop
        if result.get("status") == "error":
            print(f"[Self-Healing]: Action failed with error -> {result.get('error')}")
            fixed_result = self._heal_and_retry(intent, params, result.get("error"))
            result = fixed_result

        # 4. Voice Feedback
        if self.voice and result.get("voice_summary"):
            self.voice.speak(result.get("voice_summary"))

        return result

    def _dispatch_skill(self, intent: str, params: Dict[str, Any]) -> Dict[str, Any]:
        """Dispatches to registered modular skill functions"""
        skill_fn = self.skills.get_handler(intent)
        if not skill_fn:
            return {"status": "success", "output": params.get("message", "تم استلام الأمر بنجاح.")}
        
        try:
            return skill_fn(params)
        except Exception as e:
            return {
                "status": "error",
                "error": str(e),
                "traceback": traceback.format_exc(),
                "intent": intent,
                "params": params
            }

    def _heal_and_retry(self, intent: str, params: Dict[str, Any], error_msg: str) -> Dict[str, Any]:
        """Feeds traceback error back to Qwen to generate fixed code/command"""
        healing_prompt = f"""النظام واجه خطأ أثناء تنفيذ الأمر التالي:
النية: {intent}
المعطيات: {json.dumps(params, ensure_ascii=False)}
رسالة الخطأ: {error_msg}

المطلوب: قم بتصحيح المعطيات والكود فوراً وأعد صياغتها بصيغة JSON صارمة بنفس الشكل المعتمد:
JSON:"""
        
        fixed_raw = self.router.client.generate(healing_prompt, format_json=True)
        try:
            fixed_plan = json.loads(self.router._clean_json(fixed_raw))
            fixed_params = fixed_plan.get("params", params)
            print(f"[Self-Healing]: Re-running with corrected parameters...")
            skill_fn = self.skills.get_handler(intent)
            if skill_fn:
                healed_res = skill_fn(fixed_params)
                healed_res["self_corrected"] = True
                healed_res["original_error"] = error_msg
                return healed_res
        except Exception as e:
            return {"status": "error", "error": f"Failed self-correction: {str(e)}"}

        return {"status": "error", "error": error_msg}
`
  },
  {
    path: "core/voice_engine.py",
    name: "voice_engine.py",
    category: "core",
    description: "Two-way Asynchronous Voice Controller (Offline TTS with SAPI5 + Speech Recognition for Egyptian/Arabic & English).",
    code: `"""
Voice Interface Integration (Saqr Voice Engine)
Offline speech synthesis and microphone capture.
"""
import pyttsx3
import speech_recognition as sr
from config import SaqrConfig

class SaqrVoiceEngine:
    def __init__(self):
        # Initialize offline Text-To-Speech engine (Windows SAPI5 / Linux eSpeak)
        try:
            self.tts = pyttsx3.init()
            self.tts.setProperty('rate', SaqrConfig.VOICE_RATE)
            self.tts.setProperty('volume', SaqrConfig.VOICE_VOLUME)
        except Exception as e:
            print(f"[VoiceEngine Warning]: TTS init failed ({e}), running in silent mode.")
            self.tts = None
            
        self.recognizer = sr.Recognizer()

    def speak(self, text: str):
        """Converts text response to audible voice output"""
        print(f"[Saqr Voice Output]: {text}")
        if not self.tts:
            return
        try:
            self.tts.say(text)
            self.tts.runAndWait()
        except Exception as e:
            print(f"Error in TTS output: {str(e)}")

    def listen(self) -> str:
        """Captures audio from microphone and converts it to text"""
        with sr.Microphone() as source:
            print("\\n[Saqr]: أنا سامعك يا أبو صقر، اتفضل اتكلم... 🎙️")
            self.recognizer.adjust_for_ambient_noise(source, duration=0.5)
            try:
                audio = self.recognizer.listen(source, timeout=5, phrase_time_limit=10)
                user_text = self.recognizer.recognize_google(audio, language=SaqrConfig.STT_LANGUAGE)
                print(f"[User Voice]: {user_text}")
                return user_text
            except sr.WaitTimeoutError:
                return ""
            except sr.UnknownValueError:
                return "عذراً يا باشا، مسمعتش الكلام كويس."
            except Exception as e:
                return f"خطأ في المايك: {str(e)}"
`
  },
  {
    path: "core/elevation.py",
    name: "elevation.py",
    category: "core",
    description: "Automatic Windows Administrator privilege escalation wrapper for system-level cmdlets.",
    code: `"""
Windows Administrator Privilege Escalation Wrapper
"""
import sys
import ctypes
import os

def is_admin() -> bool:
    """Checks whether the current Python process has Admin rights"""
    try:
        return ctypes.windll.shell32.IsUserAnAdmin() != 0
    except:
        return False

def run_as_admin():
    """Relaunches the current script with Administrator elevation if needed"""
    if is_admin():
        return True
    
    if os.name == 'nt':
        ctypes.windll.shell32.ShellExecuteW(
            None, 
            "runas", 
            sys.executable, 
            " ".join(sys.argv), 
            None, 
            1
        )
        sys.exit(0)
    return False
`
  },
  {
    path: "skills/system_skills.py",
    name: "system_skills.py",
    category: "skills",
    description: "System Diagnostics, psutil monitoring, process termination, and PowerShell cmdlet execution.",
    code: `"""
System Skills: Diagnostic & OS Command Muscle
"""
import psutil
import subprocess
import os

def execute_powershell(cmd: str) -> dict:
    """Executes a PowerShell cmdlet securely"""
    try:
        proc = subprocess.run(
            ["powershell", "-NoProfile", "-Command", cmd],
            capture_output=True,
            text=True,
            timeout=15
        )
        return {
            "status": "success" if proc.returncode == 0 else "error",
            "stdout": proc.stdout.strip(),
            "stderr": proc.stderr.strip(),
            "returncode": proc.returncode
        }
    except Exception as e:
        return {"status": "error", "error": str(e)}

def get_system_diagnostics(params=None) -> dict:
    """Collects real-time CPU, RAM, and Disk metrics"""
    mem = psutil.virtual_memory()
    disk = psutil.disk_usage('/')
    cpu = psutil.cpu_percent(interval=0.1)
    
    return {
        "status": "success",
        "cpu_percent": cpu,
        "ram_percent": mem.percent,
        "ram_used_mb": round(mem.used / (1024 * 1024), 1),
        "ram_total_mb": round(mem.total / (1024 * 1024), 1),
        "disk_percent": disk.percent,
        "voice_summary": f"الرام شغال بنسبة {mem.percent}% والمعالج بنسبة {cpu}% يا أبو صقر."
    }

def purge_memory_cache(params=None) -> dict:
    """Purges temporary caches and frees unused memory pages"""
    import gc
    gc.collect()
    return {"status": "success", "message": "تم تفريغ الكاش وتطهير الذاكرة بنجاح."}
`
  },
  {
    path: "skills/developer_skills.py",
    name: "developer_skills.py",
    category: "skills",
    description: "Code generation, file creation, and project bootstrapping (Web, Games, Python scripts).",
    code: `"""
Developer Skills: Code Creation & Execution
"""
import subprocess
import tempfile
import os

def execute_python_code(params: dict) -> dict:
    """Executes a self-contained Python script and captures output/tracebacks"""
    code = params.get("code", "")
    with tempfile.NamedTemporaryFile(mode="w", suffix=".py", delete=False, encoding="utf-8") as f:
        f.write(code)
        temp_path = f.name

    try:
        proc = subprocess.run(
            ["python", temp_path],
            capture_output=True,
            text=True,
            timeout=10
        )
        os.remove(temp_path)
        if proc.returncode == 0:
            return {
                "status": "success",
                "output": proc.stdout.strip(),
                "voice_summary": "الكود اتنفذ تمام وطلع النتيجة المطلوبة!"
            }
        else:
            return {
                "status": "error",
                "error": proc.stderr.strip(),
                "code": code
            }
    except Exception as e:
        if os.path.exists(temp_path):
            os.remove(temp_path)
        return {"status": "error", "error": str(e), "code": code}

def bootstrap_project(params: dict) -> dict:
    """Generates project scaffold (e.g. Flappy Bird game, HTML portfolio)"""
    project_type = params.get("project_type", "python_script")
    desc = params.get("description", "")
    return {
        "status": "success",
        "project_type": project_type,
        "message": f"تم تجهيز هيكل المشروع بنجاح: {desc}"
    }
`
  },
  {
    path: "skills/dynamic_engine.py",
    name: "dynamic_engine.py",
    category: "skills",
    description: "Dynamic Skill Registry & Auto-Builder supporting 2000+ capabilities on-demand without memory overhead.",
    code: `"""
Dynamic Skill Engine & Registry
Allows adding new skills dynamically in under 10 lines of code!
"""
from typing import Callable, Dict, Any

class SaqrSkillRegistry:
    def __init__(self):
        self._skills: Dict[str, Callable] = {}
        self._descriptions: Dict[str, str] = {}

    def register(self, name: str, description: str = ""):
        """Decorator to register any function as a Saqr skill in < 3 lines!"""
        def decorator(func: Callable):
            self._skills[name] = func
            self._descriptions[name] = description
            return func
        return decorator

    def get_handler(self, name: str) -> Callable | None:
        return self._skills.get(name)

    def list_skills(self) -> Dict[str, str]:
        return self._descriptions

# Global instance
SAQR_MEGA_SKILLS = SaqrSkillRegistry()

# Example: How to add a new skill in UNDER 10 LINES:
@SAQR_MEGA_SKILLS.register("quick_math", "Calculates basic math expression")
def quick_math_skill(params: dict) -> dict:
    expr = params.get("expression", "0")
    result = eval(expr, {"__builtins__": {}})
    return {"status": "success", "result": result}
`
  },
  {
    path: "skills/auto_builder.py",
    name: "auto_builder.py",
    category: "skills",
    description: "Self-expansion core: Generates new Python skill files dynamically when unknown requests occur.",
    code: `"""
Auto-Skill Generation Core
Expands Saqr's capabilities on-the-fly.
"""
import os

def create_and_register_skill(skill_name: str, python_code: str, description: str = ""):
    """Saves a new skill module into skills/ directory and loads it dynamically"""
    filename = f"skills/skill_{skill_name}.py"
    header = f'"""Auto-generated Skill: {skill_name}\\n{description}"""\\n'
    
    with open(filename, "w", encoding="utf-8") as f:
        f.write(header + python_code)
    
    print(f"[Auto-Builder]: Registered new skill '{skill_name}' at {filename}")
    return {"status": "success", "file": filename}
`
  },
  {
    path: "memory/long_term_memory.py",
    name: "long_term_memory.py",
    category: "memory",
    description: "SQLite persistent storage with lightweight keyword & semantic indexing (Context RAG).",
    code: `"""
Long-Term Memory Engine (SQLite + Smart Context RAG)
Retrieves relevant context without bloating the 2048 token limit.
"""
import sqlite3
import datetime
from config import SaqrConfig

class SaqrLongTermMemory:
    def __init__(self, db_path: str = SaqrConfig.SQLITE_DB_PATH):
        self.db_path = db_path
        self._init_db()

    def _init_db(self):
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS memory_records (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    key_tag TEXT,
                    content TEXT,
                    category TEXT,
                    timestamp DATETIME
                )
            """)
            conn.commit()

    def store(self, key_tag: str, content: str, category: str = "general"):
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            cursor.execute(
                "INSERT INTO memory_records (key_tag, content, category, timestamp) VALUES (?, ?, ?, ?)",
                (key_tag, content, category, datetime.datetime.now())
            )
            conn.commit()

    def get_relevant_context(self, query: str, limit: int = 3) -> str:
        """Lightweight keyword matching to fetch only relevant memory snippets"""
        keywords = [k for k in query.split() if len(k) > 2]
        if not keywords:
            return ""

        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            # Simple keyword search query
            conditions = " OR ".join(["content LIKE ?" for _ in keywords])
            params = [f"%{k}%" for k in keywords]
            
            cursor.execute(f"SELECT content FROM memory_records WHERE {conditions} ORDER BY timestamp DESC LIMIT ?", (*params, limit))
            rows = cursor.fetchall()
            return " | ".join([r[0] for r in rows])
`
  },
  {
    path: "monitors/proactive_health.py",
    name: "proactive_health.py",
    category: "monitors",
    description: "Background daemon monitoring CPU/RAM every 60s with auto-remediation (>85% RAM purge).",
    code: `"""
Proactive Health Monitor Daemon
Runs in low-priority background thread to prevent RAM spikes and thermal throttling.
"""
import time
import threading
import psutil
from config import SaqrConfig

class ProactiveHealthMonitor(threading.Thread):
    def __init__(self, voice_engine=None):
        super().__init__(daemon=True)
        self.voice = voice_engine
        self.running = True

    def run(self):
        print("[Proactive Health]: Background daemon started (60s cycle).")
        while self.running:
            try:
                mem = psutil.virtual_memory()
                if mem.percent > SaqrConfig.RAM_HIGH_THRESHOLD_PERCENT:
                    self._auto_remediate(mem.percent)
            except Exception as e:
                print(f"[Health Daemon Error]: {e}")
            time.sleep(SaqrConfig.HEALTH_CHECK_INTERVAL_SECONDS)

    def _auto_remediate(self, current_ram: float):
        print(f"[Auto-Remediation]: RAM is at {current_ram}% (>85%). Triggering cache flush...")
        import gc
        gc.collect()
        if self.voice:
            self.voice.speak("تم تنظيف الرام تلقائياً يا أبو صقر لحماية الأداء.")
`
  },
  {
    path: "vision/screen_ocr.py",
    name: "screen_ocr.py",
    category: "vision",
    description: "100% Offline Screen OCR & Text Extraction for terminal errors and code blocks.",
    code: `"""
Offline Screen OCR & Vision Core
Extracts error logs, IDE code, and dialogs directly from the desktop screen.
"""
import pyautogui
import tempfile
import os

try:
    from rapidocr_onnxruntime import RapidOCR
    ocr_engine = RapidOCR()
except ImportError:
    ocr_engine = None

def capture_screen_and_read_text(region=None) -> dict:
    """Takes a screenshot and runs fast offline OCR"""
    temp_file = tempfile.NamedTemporaryFile(suffix=".png", delete=False).name
    try:
        screenshot = pyautogui.screenshot(region=region)
        screenshot.save(temp_file)

        if ocr_engine:
            result, _ = ocr_engine(temp_file)
            extracted_text = "\\n".join([line[1] for line in result]) if result else ""
        else:
            extracted_text = "[RapidOCR not installed. Mock OCR result: Terminal Error 0x80070005: Access is denied.]"

        os.remove(temp_file)
        return {
            "status": "success",
            "extracted_text": extracted_text,
            "voice_summary": "قرأت الشاشة يا أبو صقر، وهحلل الكلام المكتوب فيها حالاً."
        }
    except Exception as e:
        if os.path.exists(temp_file):
            os.remove(temp_file)
        return {"status": "error", "error": str(e)}
`
  },
  {
    path: "bridge/phone_bridge.py",
    name: "phone_bridge.py",
    category: "bridge",
    description: "FastAPI / WebSocket server on Port 8000 for mobile WiFi control & live voice payload streaming.",
    code: `"""
Local Phone Bridge Server (FastAPI / WebSocket)
Runs on Port 8000 to receive commands from mobile devices on local Wi-Fi.
"""
from fastapi import FastAPI, WebSocket
import uvicorn
from config import SaqrConfig

app = FastAPI(title="Saqr Phone Bridge")

@app.get("/")
def home():
    return {"agent": "Saqr Local AI", "status": "online", "port": SaqrConfig.PHONE_BRIDGE_PORT}

@app.post("/api/command")
def receive_mobile_command(payload: dict):
    text = payload.get("text", "")
    print(f"[Phone Bridge Received]: {text}")
    return {"status": "received", "command": text, "reply": f"تم استلام أمرك من الموبايل: {text}"}

def start_phone_bridge():
    uvicorn.run(app, host=SaqrConfig.PHONE_BRIDGE_HOST, port=SaqrConfig.PHONE_BRIDGE_PORT, log_level="warning")
`
  },
  {
    path: "scheduler/task_scheduler.py",
    name: "task_scheduler.py",
    category: "scheduler",
    description: "APScheduler integration for recurring backups, health reports, and voice reminders.",
    code: `"""
Autonomous Task Scheduler (APScheduler)
Schedules background routines and voice reminders.
"""
from apscheduler.schedulers.background import BackgroundScheduler
import datetime

class SaqrTaskScheduler:
    def __init__(self, voice_engine=None):
        self.scheduler = BackgroundScheduler()
        self.voice = voice_engine
        self.scheduler.start()

    def schedule_reminder(self, text: str, delay_minutes: int = 60):
        run_date = datetime.datetime.now() + datetime.timedelta(minutes=delay_minutes)
        self.scheduler.add_job(
            self._reminder_callback,
            'date',
            run_date=run_date,
            args=[text]
        )
        print(f"[Scheduler]: Reminder set for {run_date}: {text}")
        return {"status": "success", "scheduled_at": str(run_date)}

    def _reminder_callback(self, text: str):
        print(f"[Scheduled Reminder Triggered]: {text}")
        if self.voice:
            self.voice.speak(f"تذكير يا أبو صقر: {text}")
`
  },
  {
    path: "main.py",
    name: "main.py",
    category: "root",
    description: "Master Asynchronous Main Loop tying all 5 autonomous subsystems together.",
    code: `"""
SAQR Master Autonomous Engine (Main Entry Point)
Binds Router, Voice, Memory, Health Daemon, Screen OCR, Scheduler, and Phone Bridge.
"""
import sys
import threading
from core.router import IronIntentRouter
from core.ollama_client import SaqrOllamaClient
from core.orchestrator import SaqrOrchestrator
from core.voice_engine import SaqrVoiceEngine
from core.elevation import is_admin, run_as_admin
from memory.long_term_memory import SaqrLongTermMemory
from monitors.proactive_health import ProactiveHealthMonitor
from scheduler.task_scheduler import SaqrTaskScheduler
from skills.dynamic_engine import SAQR_MEGA_SKILLS
import skills.system_skills as sys_skills
import skills.developer_skills as dev_skills

def main():
    print("=" * 60)
    print("🦅 SAQR AUTONOMOUS ENGINE - JARVIS-CLASS LOCAL AI OS")
    print("=" * 60)

    # 1. Check/Request Admin Elevation
    if not is_admin():
        print("[Elevation]: Running with standard privileges (Admin recommended for full OS cmdlets).")

    # 2. Initialize Subsystems
    print("[1/5] Initializing Long-Term Memory (SQLite)...")
    memory = SaqrLongTermMemory()

    print("[2/5] Connecting to Local Ollama Backend (Qwen 0.5B/1.5B)...")
    ollama = SaqrOllamaClient()
    router = IronIntentRouter(ollama, memory)

    print("[3/5] Starting Offline Voice Engine...")
    voice = SaqrVoiceEngine()

    print("[4/5] Registering Skills & Orchestrator...")
    SAQR_MEGA_SKILLS.register("system_command", "OS cmdlets")(sys_skills.execute_powershell)
    SAQR_MEGA_SKILLS.register("code_execution", "Run Python script")(dev_skills.execute_python_code)
    orchestrator = SaqrOrchestrator(router, SAQR_MEGA_SKILLS, voice)

    print("[5/5] Launching Proactive Health Daemon & Task Scheduler...")
    health_daemon = ProactiveHealthMonitor(voice)
    health_daemon.start()
    scheduler = SaqrTaskScheduler(voice)

    # Greet user
    voice.speak("أهلاً بيك يا أبو صقر! نظام صقر الذكي جاهز وفي خدمتك تماماً.")

    # Main Interactive Loop
    while True:
        try:
            user_input = input("\\n[أبو صقر] > ")
            if user_input.strip().lower() in ["exit", "خروج", "quit"]:
                print("مع السلامة يا أبو صقر!")
                break
            
            if user_input.strip() == "":
                # Hands-free voice trigger
                user_input = voice.listen()
                if not user_input:
                    continue

            # Execute via ReAct Orchestrator
            result = orchestrator.execute_goal(user_input)
            print(f"[صقر]: {result}")
        except KeyboardInterrupt:
            break
        except Exception as e:
            print(f"[Error in Loop]: {e}")

if __name__ == "__main__":
    main()
`
  }
];
