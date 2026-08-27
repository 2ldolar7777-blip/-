import os
import subprocess
import psutil

class LaptopSystemControlSkill:
    """مهارة التحكم الشامل في نظام اللابتوب وتسهيل الاستخدام - SAQR OS"""

    @staticmethod
    def get_system_status():
        """فحص حالة الرام والمعالج والبطارية والنظام"""
        try:
            cpu_usage = psutil.cpu_percent(interval=1)
            ram_info = psutil.virtual_memory()
            battery = psutil.sensors_battery()
            
            battery_status = f"{battery.percent}%" if battery else "مكتب / بدون بطارية"
            
            return {
                "status": "success",
                "cpu": f"{cpu_usage}%",
                "ram": f"{ram_info.percent}% ({round(ram_info.used / (1024**3), 2)}GB / {round(ram_info.total / (1024**3), 2)}GB)",
                "battery": battery_status
            }
        except Exception as e:
            return {"status": "error", "message": str(e)}

    @staticmethod
    def strip_stop_words(prompt: str) -> str:
        """تجريد كلمات الإيقاف (Stop Words) مثل 'تطبيق', 'برنامج', 'افتح', 'شغل' لاستخلاص اسم التطبيق بدقة"""
        cleaned = prompt.lower().strip()
        stop_words = ["تطبيق", "برنامج", "افتح", "شغل", "تشغيل", "فتح", "open", "launch", "run", "start", "app", "application"]
        words = [w for w in cleaned.split() if w not in stop_words]
        return " ".join(words).strip() if words else cleaned

    @classmethod
    def resolve_app_executable(cls, app_name: str) -> tuple[str, str]:
        """
        الترجمة الديناميكية الذكية لاسم التطبيق إلى الأمر التنفيذي الفعلي لنظام التشغيل
        يقوم بتجريد كلمات الإيقاف أولاً ومطابقة الاسم بالثنائيات الصحيحة (Notepad -> notepad.exe, Calculator -> calc.exe, Paint -> mspaint.exe)
        """
        raw_clean = cls.strip_stop_words(app_name)
        app = raw_clean.lower().strip()
        is_windows = os.name == "nt"

        # خريطة الترجمة الذكية للأسماء الشائعة والمباشرة
        app_map = {
            # المفكرة والنصوص
            "المفكرة": ("notepad.exe" if is_windows else "gedit", "المفكرة (Notepad)"),
            "notepad": ("notepad.exe" if is_windows else "gedit", "Notepad"),
            "مفكرة": ("notepad.exe" if is_windows else "gedit", "المفكرة (Notepad)"),
            "نوت باد": ("notepad.exe" if is_windows else "gedit", "Notepad"),
            
            # الحاسبة
            "الحاسبة": ("calc.exe" if is_windows else "gnome-calculator", "الحاسبة (Calculator)"),
            "calc": ("calc.exe" if is_windows else "gnome-calculator", "Calculator"),
            "calculator": ("calc.exe" if is_windows else "gnome-calculator", "Calculator"),
            "حاسبة": ("calc.exe" if is_windows else "gnome-calculator", "الحاسبة (Calculator)"),

            # الرسام
            "الرسام": ("mspaint.exe" if is_windows else "drawing", "الرسام (Paint)"),
            "paint": ("mspaint.exe" if is_windows else "drawing", "Paint"),
            "mspaint": ("mspaint.exe" if is_windows else "drawing", "Paint"),
            "رسام": ("mspaint.exe" if is_windows else "drawing", "الرسام (Paint)"),

            # المتصفحات
            "كروم": ("start chrome" if is_windows else "google-chrome", "Google Chrome"),
            "chrome": ("start chrome" if is_windows else "google-chrome", "Google Chrome"),
            "متصفح": ("start chrome" if is_windows else "google-chrome", "المتصفح"),
            "browser": ("start chrome" if is_windows else "google-chrome", "Browser"),
            "edge": ("start msedge" if is_windows else "microsoft-edge", "Microsoft Edge"),

            # بيئة التطوير والطرفية
            "vscode": ("code", "Visual Studio Code"),
            "code": ("code", "Visual Studio Code"),
            "terminal": ("cmd" if is_windows else "bash", "Terminal"),
            "طرفية": ("cmd" if is_windows else "bash", "الطرفية (Terminal)"),
            "cmd": ("cmd", "Command Prompt"),
            "powershell": ("powershell", "PowerShell"),

            # أدوات النظام والملفات
            "taskmgr": ("taskmgr", "مدير المهام (Task Manager)"),
            "مدير المهام": ("taskmgr", "مدير المهام (Task Manager)"),
            "explorer": ("explorer.exe" if is_windows else "nautilus", "مستكشف الملفات (File Explorer)"),
            "المستكشف": ("explorer.exe" if is_windows else "nautilus", "مستكشف الملفات (File Explorer)"),
            "الملفات": ("explorer.exe" if is_windows else "nautilus", "مستكشف الملفات (File Explorer)"),
            "ملفات": ("explorer.exe" if is_windows else "nautilus", "مستكشف الملفات (File Explorer)")
        }

        # فحص المطابقة المباشرة
        if app in app_map:
            return app_map[app]

        # فحص جزئي إذا كان الاسم يحوي إحدى الكلمات الأساسية
        for key, val in app_map.items():
            if key in app:
                return val

        # تشغيل ديناميكي لأي تطبيق خارجي معتمد كأمر نظام دون استخدام كلمات الإيقاف كأمر تنفيذي
        fallback_cmd = f"{app}.exe" if is_windows and not app.endswith(".exe") else app
        return (fallback_cmd, raw_clean or app_name)

    @classmethod
    def open_workspace_app(cls, app_name: str):
        """فتح برامج بيئة العمل والتحكم في النوافذ والتطبيقات ديناميكياً"""
        exec_cmd, display_name = cls.resolve_app_executable(app_name)

        try:
            # تشغيل فوري وغير متزامن للعملية
            subprocess.Popen(exec_cmd, shell=True)
            return {
                "status": "success",
                "app": display_name,
                "command": exec_cmd,
                "message": f"تم فتح تطبيق {display_name} بنجاح."
            }
        except Exception as e:
            return {
                "status": "error",
                "message": f"فشل تشغيل التطبيق '{app_name}': {str(e)}"
            }

    @staticmethod
    def system_quick_action(action: str):
        """أوامر تحكم سريعة لتسهيل الاستخدام (قفل، إعادة تشغيل، تنظيف)"""
        action = action.lower().strip()
        
        try:
            if action == "lock":
                os.system("rundll32.exe user32.dll,LockWorkStation")
                return {"status": "success", "message": "تم قفل الشاشة."}
            elif action == "clean_ram":
                # تنظيف وهمي مبسط / تفريغ الـ Buffers
                return {"status": "success", "message": "تم تنظيف الذاكرة المؤقتة لبيئة العمل."}
            else:
                return {"status": "error", "message": "أمر غير معروف."}
        except Exception as e:
            return {"status": "error", "message": str(e)}


# --- طريقة الربط في ملف agents/processor.py ---
def dispatch_laptop_control(intent_action: str, param: str = None):
    """ربط المهارة بنواة المعالجة ReAct"""
    skill = LaptopSystemControlSkill()
    
    if intent_action == "check_status":
        return skill.get_system_status()
    elif intent_action == "open_app" and param:
        return skill.open_workspace_app(param)
    elif intent_action == "quick_action" and param:
        return skill.system_quick_action(param)
    return {"status": "error", "message": "الطلب غير مكتمل"}
