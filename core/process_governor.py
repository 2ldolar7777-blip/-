"""
SAQR OS - Process Priority & Resource Governor (core/process_governor.py)
Dynamic CPU/RAM Priority Allocation, Background Throttle, and Zombie Process Killer
"""

import os
import psutil

class ProcessGovernor:
    """
    حاكم العمليات وتوزيع الموارد لنظام SAQR OS
    - رفع أولوية العمليات النشطة في الواجهة (Foreground Optimization)
    - كبح العمليات الخلفية المستهلكة للموارد (Background Throttling)
    - إنهاء العمليات المعلقة (Zombies / Unresponsive tasks) تلقائياً
    """

    @classmethod
    def optimize_system_processes(cls) -> dict:
        """تدقيق وإعادة ضبط أولويات العمليات قيد التشغيل"""
        optimized = 0
        killed_zombies = 0
        current_pid = os.getpid()

        for proc in psutil.process_iter(['pid', 'name', 'status', 'cpu_percent', 'memory_percent']):
            try:
                # تجاوز العملية الحالية
                if proc.info['pid'] == current_pid:
                    continue

                # التخلص من العمليات الميتة أو المعلقة
                if proc.info['status'] == psutil.STATUS_ZOMBIE:
                    proc.kill()
                    killed_zombies += 1
                elif proc.info['cpu_percent'] and proc.info['cpu_percent'] > 90.0:
                    # خفض أولوية العمليات شديدة الاستهلاك
                    p = psutil.Process(proc.info['pid'])
                    if hasattr(psutil, "BELOW_NORMAL_PRIORITY_CLASS") and os.name == "nt":
                        p.nice(psutil.BELOW_NORMAL_PRIORITY_CLASS)
                        optimized += 1
            except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
                pass

        return {
            "status": "success",
            "optimized_processes": optimized,
            "killed_zombies": killed_zombies,
            "message": f"تم تحسين الأولويات وإنهاء {killed_zombies} عمليات معلقة لضمان أعلى استجابة للنظام."
        }

if __name__ == "__main__":
    gov = ProcessGovernor.optimize_system_processes()
    print("[SAQR Process Governor]", gov)
