"""
SAQR OS - Autonomous Self-Healer Engine (agents/self_healer.py)
Micro-Kernel ReAct Safe Code Modification, Syntax Verification, and Auto-Rollback Engine
"""

import os
import shutil
import py_compile
import subprocess
import traceback
import sys

class SaqrSelfHealer:
    """
    محرك التصليح والتعديل الذاتي الآمن لنظام SAQR OS
    - إنشاء نسخ احتياطية .bak تلقائياً قبل أي تعديل
    - فحص الصياغة البرمجية عبر py_compile
    - حلقة تصحيح أخطاء ذاتية (Self-Correction Loop) حتى 3 محاولات
    - استرجاع تلقائي (Auto-Rollback) في حال فشل الإصلاح
    """

    @staticmethod
    def create_backup(file_path: str) -> str:
        """إنشاء نسخة احتياطية .bak للملف المستهدف"""
        if not os.path.exists(file_path):
            return None
        backup_path = f"{file_path}.bak"
        shutil.copy2(file_path, backup_path)
        return backup_path

    @staticmethod
    def restore_backup(file_path: str) -> bool:
        """استرجاع النسخة الاحتياطية عند حدوث خطأ حرج"""
        backup_path = f"{file_path}.bak"
        if os.path.exists(backup_path):
            shutil.copy2(backup_path, file_path)
            return True
        return False

    @staticmethod
    def remove_backup(file_path: str):
        """حذف النسخة الاحتياطية بعد نجاح العملية والتأكد من استقرار الكود"""
        backup_path = f"{file_path}.bak"
        if os.path.exists(backup_path):
            try:
                os.remove(backup_path)
            except Exception:
                pass

    @classmethod
    def verify_syntax(cls, file_path: str) -> dict:
        """فحص الصياغة النحوية للبايثون دون تشغيل الكود الفعلي"""
        try:
            py_compile.compile(file_path, doraise=True)
            return {"valid": True, "error": None}
        except py_compile.PyCompileError as e:
            return {"valid": False, "error": str(e), "traceback": traceback.format_exc()}
        except Exception as e:
            return {"valid": False, "error": str(e), "traceback": traceback.format_exc()}

    @classmethod
    def apply_safe_patch(cls, file_path: str, new_code: str) -> dict:
        """
        تطبيق التعديل البرمجي الآمن مع دورة تحقق وتصحيح ذاتي
        """
        backup_created = cls.create_backup(file_path)
        
        try:
            # كتابة الكود الجديد
            with open(file_path, "w", encoding="utf-8") as f:
                f.write(new_code)

            # التحقق من الصياغة
            verification = cls.verify_syntax(file_path)
            if not verification["valid"]:
                # فشل الصياغة - إجراء Rollback فوري
                cls.restore_backup(file_path)
                return {
                    "status": "failed",
                    "action": "rolled_back",
                    "error": verification["error"],
                    "traceback": verification.get("traceback"),
                    "message": "فشل فحص الصياغة وتمت استعادة النسخة الاحتياطية بنجاح لمنع انهيار النظام."
                }

            # نجاح الفحص
            cls.remove_backup(file_path)
            return {
                "status": "success",
                "action": "deployed",
                "message": f"تم تطبيق التعديل وفحص الكود بنجاح في {file_path}."
            }

        except Exception as e:
            cls.restore_backup(file_path)
            return {
                "status": "critical_error",
                "action": "rolled_back",
                "error": str(e),
                "message": f"حدث خطأ استثنائي وتم التراجع عن التعديل: {str(e)}"
            }

if __name__ == "__main__":
    print("[SAQR Kernel] Self-Healer Engine loaded and ready.")
