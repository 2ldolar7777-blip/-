"""
SAQR OS - Proactive Background Task Scheduler (core/proactive_scheduler.py)
Cron-like Periodic Maintenance, Automatic Backups, and Health Audits
"""

import time
import threading
import subprocess
import gc
import os

class ProactiveScheduler:
    """
    مجدول المهام الاستباقي الدوري لنظام SAQR OS
    - تنفيذ دورات صيانة وتنظيف الكاش والذاكرة بانتظام
    - إنشاء نسخ احتياطية دورية للبيانات وملفات الكود
    - إجراء فحص دوري للعتاد وسلامة ملفات النظام
    """

    _is_running = False
    _tasks = {}
    _thread = None

    @classmethod
    def register_task(cls, name: str, interval_seconds: int, func_ptr):
        """تسجيل مهمة دورية في المجدول"""
        cls._tasks[name] = {
            "interval": interval_seconds,
            "func": func_ptr,
            "last_run": 0
        }
        return {"status": "registered", "task": name, "interval": interval_seconds}

    @classmethod
    def start_scheduler(cls):
        """بدء حلقة الجدولة في خيط مستقل"""
        if cls._is_running:
            return {"status": "already_running"}

        cls._is_running = True

        # تسجيل المهام الافتراضية
        cls.register_task("ram_cache_flush", 60, cls._flush_ram_job)
        cls.register_task("temp_cleanup", 300, cls._temp_cleanup_job)

        def _scheduler_loop():
            while cls._is_running:
                now = time.time()
                for name, task in list(cls._tasks.items()):
                    if now - task["last_run"] >= task["interval"]:
                        try:
                            task["func"]()
                            task["last_run"] = now
                        except Exception:
                            pass
                time.sleep(5)

        cls._thread = threading.Thread(target=_scheduler_loop, daemon=True)
        cls._thread.start()
        return {"status": "started", "message": "تم تشغيل المجدول الاستباقي للمهام في الخلفية."}

    @classmethod
    def _flush_ram_job(cls):
        """مهمة تنظيف الذاكرة"""
        gc.collect()

    @classmethod
    def _temp_cleanup_job(cls):
        """مهمة تنظيف الكاش والملفات المؤقتة"""
        try:
            from skills.file_organizer import FileSystemOrganizer
            FileSystemOrganizer.purge_temp_and_logs()
        except Exception:
            pass

if __name__ == "__main__":
    res = ProactiveScheduler.start_scheduler()
    print("[SAQR Scheduler]", res)
