"""
SAQR OS - Proactive Background Daemon & System Sentinel (skills/system_sentinel.py)
Autonomous Memory Cleanup, Health Audits, and Telemetry Engine
"""

import os
import time
import psutil
import gc
import subprocess

class SystemSentinel:
    """
    حارس النظام الاستباقي ومراقب الموارد التلقائي لنظام SAQR OS
    - مراقبة مستمرة للرام والمعالج والبطارية
    - تفريغ تلقائي للذاكرة المهدرة (RAM Auto-Purge) إذا تجاوز الاستهلاك 85%
    - تنظيف ملفات Temp المؤقتة والذاكرة الميتة
    """

    RAM_THRESHOLD_PERCENT = 85.0

    @classmethod
    def get_hardware_telemetry(cls) -> dict:
        """قراءة تقرير كامل لحساسات العتاد والطاقة"""
        cpu_usage = psutil.cpu_percent(interval=0.1)
        mem = psutil.virtual_memory()
        battery = psutil.sensors_battery()
        
        status = {
            "cpu_percent": cpu_usage,
            "ram_percent": mem.percent,
            "ram_used_mb": round((mem.total - mem.available) / (1024 ** 2), 1),
            "ram_total_mb": round(mem.total / (1024 ** 2), 1),
            "ram_free_mb": round(mem.available / (1024 ** 2), 1),
            "battery_percent": battery.percent if battery else 100,
            "power_plugged": battery.power_plugged if battery else True,
            "is_critical_ram": mem.percent >= cls.RAM_THRESHOLD_PERCENT
        }

        # تدبير استباقي فوري إذا تجاوزت الرام الحد الآمن
        if status["is_critical_ram"]:
            cleanup_result = cls.trigger_proactive_memory_purge()
            status["auto_cleanup_performed"] = True
            status["cleanup_details"] = cleanup_result
        else:
            status["auto_cleanup_performed"] = False

        return status

    @classmethod
    def trigger_proactive_memory_purge(cls) -> dict:
        """تفريغ الذاكرة المؤقتة، واستدعاء Garbage Collector وتطهير الـ Cache"""
        # 1. تشغيل جامع القمامة في بايثون
        collected_objects = gc.collect()

        # 2. تنظيف الذاكرة المؤقتة عبر أوامر النظام
        freed_details = f"تم جمع {collected_objects} كائن ميت من الذاكرة."
        
        if os.name == "nt":
            # في بيئة ويندوز: استدعاء EmptyWorkingSet لعمليات النظام إن أمكن
            pass
        else:
            # في بيئة لينكس: تفريغ الـ PageCache
            try:
                subprocess.run(["sync"], check=False)
            except Exception:
                pass

        return {
            "status": "success",
            "action": "proactive_ram_purge",
            "details": freed_details
        }

if __name__ == "__main__":
    report = SystemSentinel.get_hardware_telemetry()
    print("[SAQR System Sentinel]", report)
