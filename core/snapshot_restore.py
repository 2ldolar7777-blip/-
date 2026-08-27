"""
SAQR OS - Automated Snapshot & Instant Rollback Core (core/snapshot_restore.py)
Automated Workspace Snapshotting, File-level Backups, and Safe Rollback System
"""

import os
import shutil
import time

class SnapshotRestoreSystem:
    """
    نظام لقطات الحالة والاسترجاع الفوري لنظام SAQR OS
    - أخذ لقطات فورية (Snapshots) للملفات قبل أي عملية تعديل برمجية
    - إمكانية التراجع الفوري (Instant Rollback) في حال فشل أي تعديل
    - إدارة وتنظيف اللقطات القديمة
    """

    SNAPSHOT_DIR = ".saqr_snapshots"

    @classmethod
    def create_snapshot(cls, target_file: str) -> dict:
        """إنشاء نسخة احتياطية سريعة لملف محدد"""
        if not os.path.exists(target_file):
            return {"status": "error", "message": f"الملف {target_file} غير موجود."}

        os.makedirs(cls.SNAPSHOT_DIR, exist_ok=True)
        timestamp = int(time.time())
        clean_name = os.path.basename(target_file)
        snapshot_path = os.path.join(cls.SNAPSHOT_DIR, f"{clean_name}.{timestamp}.bak")

        shutil.copy2(target_file, snapshot_path)
        # أيضاً إنشاء نسخة .bak عادية بجوار الملف
        shutil.copy2(target_file, f"{target_file}.bak")

        return {
            "status": "snapshot_created",
            "source": target_file,
            "snapshot_file": snapshot_path,
            "backup_file": f"{target_file}.bak"
        }

    @classmethod
    def rollback_file(cls, target_file: str) -> dict:
        """استرجاع الملف من آخر نسخة احتياطية (.bak)"""
        bak_file = f"{target_file}.bak"
        if os.path.exists(bak_file):
            shutil.copy2(bak_file, target_file)
            return {
                "status": "rollback_successful",
                "target": target_file,
                "message": f"تم استرجاع الملف {target_file} بنجاح من النسخة الاحتياطية."
            }

        return {
            "status": "error",
            "message": f"لم يتم العثور على نسخة احتياطية للملف {target_file}."
        }

if __name__ == "__main__":
    print("[SAQR Snapshot & Restore System] Ready.")
