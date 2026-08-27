"""
SAQR OS - Autonomous Pip & Dependency Installer (core/installer.py)
Intercept ModuleNotFoundError, Install Missing Packages Silently, and Hot-Reload
"""

import sys
import subprocess
import importlib

class DependencyInstaller:
    """
    محرك إدارة وتثبيت الاعتمادات المستقل لنظام SAQR OS
    - اعتراض أخطاء ModuleNotFoundError
    - تثبيت الحزم التلقائي عبر pip في الخلفية
    - إعادة تحميل الموديولات ومتابعة التنفيذ دون توقف
    """

    @classmethod
    def install_and_import(cls, package_name: str, import_name: str = None) -> dict:
        """فحص وتثبيت المكتبة واستيرادها فوراً"""
        target = import_name or package_name
        
        try:
            mod = importlib.import_module(target)
            return {
                "status": "ready",
                "package": package_name,
                "message": f"المكتبة '{package_name}' متوفرة ومحملة مسبقاً."
            }
        except ImportError:
            try:
                # تثبيت صامت في الخلفية
                cmd = [sys.executable, "-m", "pip", "install", package_name, "--quiet", "--no-warn-script-location"]
                subprocess.run(cmd, capture_output=True, text=True, check=True)
                
                # مسح الكاش وإعادة الاستيراد
                importlib.invalidate_caches()
                mod = importlib.import_module(target)
                
                return {
                    "status": "installed",
                    "package": package_name,
                    "message": f"تم تثبيت وتفعيل المكتبة '{package_name}' تلقائياً بنجاح."
                }
            except Exception as e:
                return {
                    "status": "error",
                    "package": package_name,
                    "error": str(e),
                    "message": f"فشل تثبيت المكتبة '{package_name}': {str(e)}"
                }

if __name__ == "__main__":
    print("[SAQR Dependency Installer] Ready.")
