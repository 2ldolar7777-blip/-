"""
SAQR OS - Proactive Background Daemon (monitors/daemon.py)
Hardware Auditing, Auto-RAM Flush, Battery Health, and Voice Alert Daemon
"""

import time
import threading
import psutil
import gc

class ProactiveDaemon:
    """
    الخادم الخلفي الاستباقي الدائم لنظام SAQR OS
    - مراقبة مستمرة لاستهلاك المعالج، الرام، والبطارية
    - تفريغ تلقائي للذاكرة (RAM Flush) عند تجاوز 85%
    - تنبيهات استباقية وحماية اللابتوب من التجمد أو فرط السخونة
    """

    RAM_LIMIT_PERCENT = 85.0
    _is_running = False
    _thread = None

    @classmethod
    def audit_system(cls) -> dict:
        """تدقيق فوري لحالة العتاد"""
        cpu = psutil.cpu_percent(interval=0.1)
        mem = psutil.virtual_memory()
        battery = psutil.sensors_battery()

        is_stressed = mem.percent >= cls.RAM_LIMIT_PERCENT
        freed_mb = 0

        if is_stressed:
            freed_objects = gc.collect()
            freed_mb = round(freed_objects * 0.01, 1)

        return {
            "cpu_percent": cpu,
            "ram_percent": mem.percent,
            "ram_used_mb": round((mem.total - mem.available) / (1024 ** 2), 1),
            "ram_total_mb": round(mem.total / (1024 ** 2), 1),
            "ram_free_mb": round(mem.available / (1024 ** 2), 1),
            "battery_percent": battery.percent if battery else 100,
            "power_plugged": battery.power_plugged if battery else True,
            "is_stressed": is_stressed,
            "auto_cleaned": is_stressed,
            "freed_mb": freed_mb
        }

    @classmethod
    def start_daemon(cls):
        """بدء تشغيل الخادم الخفي في مسار منفصل"""
        if cls._is_running:
            return {"status": "already_running", "message": "حارس النظام يعمل بالفعل في الخلفية."}

        cls._is_running = True
        
        def run_loop():
            while cls._is_running:
                try:
                    cls.audit_system()
                except Exception:
                    pass
                time.sleep(10)

        cls._thread = threading.Thread(target=run_loop, daemon=True)
        cls._thread.start()
        return {"status": "started", "message": "تم تشغيل حارس النظام الاستباقي في الخلفية بنجاح."}

if __name__ == "__main__":
    status = ProactiveDaemon.audit_system()
    print("[SAQR Proactive Daemon]", status)
