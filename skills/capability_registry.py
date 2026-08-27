"""
SAQR OS - Capability Registry & Dynamic Environment Self-Awareness Core (core/capability_registry.py)
Autonomous Discovery, Dynamic Registration, System Telemetry, and Module Manifest Generator
"""

import os
import sys
import glob
import inspect
import importlib
import platform
import psutil

class CapabilityRegistry:
    """
    سجل القدرات والوعي الذاتي بالبيئة والمهارات لنظام SAQR OS
    - الفحص الديناميكي للبيئة الحالية (OS, CPU Cores, Available RAM, Python version)
    - الاكتشاف التلقائي لجميع المهارات في مجلدات (core/, skills/, monitors/, agents/, speech/)
    - تسجيل وتوليد مانيفست فوري لجميع الدوال والكلاسات المتاحة بدون إعادة تشغيل النواة
    """

    SCAN_DIRECTORIES = ["core", "skills", "monitors", "agents", "speech", "rag", "integrations", "models"]

    @classmethod
    def get_system_environment(cls) -> dict:
        """فحص وتوثيق مواصفات بيئة التشغيل الحالية بدقة"""
        mem = psutil.virtual_memory()
        return {
            "os_name": platform.system(),
            "os_release": platform.release(),
            "os_version": platform.version(),
            "architecture": platform.machine(),
            "python_version": platform.python_version(),
            "cpu_count_logical": psutil.cpu_count(logical=True),
            "cpu_count_physical": psutil.cpu_count(logical=False),
            "ram_total_gb": round(mem.total / (1024 ** 3), 2),
            "ram_available_gb": round(mem.available / (1024 ** 3), 2),
            "ram_percent_used": mem.percent
        }

    @classmethod
    def discover_all_capabilities(cls, base_dir: str = ".") -> dict:
        """اكتشاف وتسجيل كافة المهارات والأدوات البرمجية تلقائياً"""
        manifest = {
            "environment": cls.get_system_environment(),
            "registered_modules": {},
            "total_modules": 0,
            "total_capabilities": 0
        }

        for dir_name in cls.SCAN_DIRECTORIES:
            target_path = os.path.join(base_dir, dir_name)
            if not os.path.isdir(target_path):
                continue

            py_files = glob.glob(os.path.join(target_path, "*.py"))
            for py_file in py_files:
                module_name = os.path.splitext(os.path.basename(py_file))[0]
                if module_name.startswith("__"):
                    continue

                rel_path = os.path.relpath(py_file, base_dir).replace("\\", "/")
                capabilities_in_file = cls._extract_classes_and_methods(py_file)

                manifest["registered_modules"][rel_path] = {
                    "module_name": module_name,
                    "directory": dir_name,
                    "file_path": rel_path,
                    "capabilities": capabilities_in_file
                }
                manifest["total_modules"] += 1
                manifest["total_capabilities"] += len(capabilities_in_file)

        return manifest

    @classmethod
    def _extract_classes_and_methods(cls, file_path: str) -> list:
        """استخراج أسماء الكلاسات والدوال المصدرة من ملف بايثون برمجياً"""
        capabilities = []
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                lines = f.readlines()

            current_class = None
            for line in lines:
                stripped = line.strip()
                if stripped.startswith("class "):
                    class_name = stripped.split()[1].split("(")[0].split(":")[0]
                    current_class = class_name
                    capabilities.append(f"Class: {class_name}")
                elif stripped.startswith("def ") and not stripped.startswith("def __"):
                    func_name = stripped.split()[1].split("(")[0]
                    if current_class and line.startswith("    "):
                        capabilities.append(f"{current_class}.{func_name}")
                    else:
                        capabilities.append(f"Function: {func_name}")
        except Exception as e:
            capabilities.append(f"Error parsing capabilities: {str(e)}")

        return capabilities

if __name__ == "__main__":
    discovery = CapabilityRegistry.discover_all_capabilities()
    print(f"[SAQR Capability Registry] Discovered {discovery['total_capabilities']} capabilities across {discovery['total_modules']} modules.")
