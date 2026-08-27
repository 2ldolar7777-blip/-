"""
SAQR OS - Autonomous Pip & Dependency Auto-Installer (skills/pip_auto_installer.py)
Autonomous Package Inspection, Background Installation, and Import Repair Engine
"""

import sys
import subprocess
import importlib

class PipAutoInstaller:
    """
    مثبت الحزم والاعتمادات التلقائي لنظام SAQR OS
    - فحص وجود المكتبات في بيئة البايثون المحلية
    - تثبيت الحزم الناقصة في الخلفية دون تعطيل النواة
    - إعادة تحميل الموديول (Module Reload) تلقائياً
    """

    @classmethod
    def ensure_package(cls, package_name: str, import_name: str = None) -> dict:
        """فحص وتثبيت المكتبة تلقائياً إذا لم تكن موجودة"""
        target_import = import_name or package_name
        
        try:
            mod = importlib.import_module(target_import)
            return {
                "status": "already_installed",
                "package": package_name,
                "message": f"المكتبة '{package_name}' مثبتة وجاهزة للاستخدام."
            }
        except ImportError:
            # غير مثبتة - البدء في التثبيت الصامت في الخلفية
            try:
                cmd = [sys.executable, "-m", "pip", "install", package_name, "--quiet", "--no-warn-script-location"]
                result = subprocess.run(cmd, capture_output=True, text=True, check=True)
                
                # إعادة محاولة الاستيراد للتأكيد
                importlib.invalidate_caches()
                importlib.import_module(target_import)
                
                return {
                    "status": "installed_successfully",
                    "package": package_name,
                    "message": f"تم تثبيت وتفعيل المكتبة '{package_name}' تلقائياً في الخلفية بنجاح."
                }
            except subprocess.CalledProcessError as e:
                return {
                    "status": "installation_failed",
                    "package": package_name,
                    "error": str(e),
                    "stderr": e.stderr
                }
            except Exception as e:
                return {
                    "status": "error",
                    "package": package_name,
                    "error": str(e)
                }

if __name__ == "__main__":
    res = PipAutoInstaller.ensure_package("psutil")
    print("[SAQR Pip Installer]", res)
