"""
SAQR OS - Plug-and-Play Dynamic Plugin & Skill Loader (core/plugin_loader.py)
Hot-plugging, Auto-registration, and Runtime Hook Dispatching without Core Restarts
"""

import os
import glob
import importlib.util
import inspect

class PluginLoader:
    """
    محمل الإضافات والمهارات الديناميكي لنظام SAQR OS
    - تحميل وتشغيل أي مهارة جديدة تضاف إلى مجلد skills/ فوراً (Hot-Plugging)
    - تسجيل الكلاسات والدوال المصدرة في ذاكرة النواة الحية
    - إتاحة الاستدعاء البرمجي الفوري بدون الحاجة لإعادة تشغيل النظام أو كتابة كود وسيط
    """

    LOADED_PLUGINS = {}

    @classmethod
    def load_all_plugins(cls, skills_dir: str = "skills") -> dict:
        """مسح وتحميل جميع المهارات البرمجية من مجلد skills/ ديناميكياً"""
        if not os.path.exists(skills_dir):
            return {"status": "error", "message": f"المجلد '{skills_dir}' غير موجود."}

        py_files = glob.glob(os.path.join(skills_dir, "*.py"))
        loaded_count = 0

        for py_file in py_files:
            plugin_name = os.path.splitext(os.path.basename(py_file))[0]
            if plugin_name.startswith("__"):
                continue

            try:
                spec = importlib.util.spec_from_file_location(plugin_name, py_file)
                if spec and spec.loader:
                    mod = importlib.util.module_from_spec(spec)
                    spec.loader.exec_module(mod)

                    # استخراج وتخزين الكلاسات المتاحة
                    classes = {}
                    for name, obj in inspect.getmembers(mod, inspect.isclass):
                        if obj.__module__ == plugin_name:
                            classes[name] = obj

                    cls.LOADED_PLUGINS[plugin_name] = {
                        "module": mod,
                        "file": py_file,
                        "classes": classes
                    }
                    loaded_count += 1
            except Exception as e:
                cls.LOADED_PLUGINS[plugin_name] = {
                    "error": str(e),
                    "file": py_file
                }

        return {
            "status": "success",
            "total_loaded": loaded_count,
            "plugins": list(cls.LOADED_PLUGINS.keys()),
            "message": f"تم تحميل وتفعيل {loaded_count} مهارة ديناميكياً بنجاح."
        }

    @classmethod
    def execute_plugin_method(cls, plugin_name: str, class_name: str, method_name: str, *args, **kwargs):
        """تنفيذ دالة من مهارة محملة ديناميكياً"""
        if plugin_name not in cls.LOADED_PLUGINS:
            cls.load_all_plugins()

        plugin_info = cls.LOADED_PLUGINS.get(plugin_name)
        if not plugin_info or "classes" not in plugin_info:
            return {"status": "error", "message": f"المهارة '{plugin_name}' غير محملة."}

        target_class = plugin_info["classes"].get(class_name)
        if not target_class:
            return {"status": "error", "message": f"الكلاس '{class_name}' غير موجود في '{plugin_name}'."}

        if hasattr(target_class, method_name):
            func = getattr(target_class, method_name)
            try:
                res = func(*args, **kwargs)
                return {"status": "success", "result": res}
            except Exception as e:
                return {"status": "error", "message": f"خطأ أثناء تنفيذ {method_name}: {str(e)}"}

        return {"status": "error", "message": f"الدالة '{method_name}' غير موجودة."}

if __name__ == "__main__":
    res = PluginLoader.load_all_plugins()
    print("[SAQR Plugin Loader]", res)
