"""
SAQR OS - AI File System Organizer (skills/file_organizer.py)
Autonomous File Categorization, Directory Cleanup, and Temp/Logs Purge
"""

import os
import shutil
import glob

class FileSystemOrganizer:
    """
    مُنظم الملفات الذكي لنظام SAQR OS
    - تصنيف وترتيب المجلدات (Downloads / Desktop) بحسب أنواع الملفات
    - إزالة ملفات الـ Cache والـ Temp والـ Logs القديمة لتوفير المساحة
    """

    EXT_CATEGORIES = {
        "Documents": [".pdf", ".docx", ".doc", ".txt", ".xlsx", ".pptx", ".csv"],
        "Images": [".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg"],
        "Audio": [".mp3", ".wav", ".aac", ".flac"],
        "Video": [".mp4", ".mkv", ".avi", ".mov"],
        "Archives": [".zip", ".rar", ".7z", ".tar", ".gz"],
        "Code": [".py", ".ts", ".js", ".html", ".css", ".json", ".sql"]
    }

    @classmethod
    def organize_directory(cls, dir_path: str) -> dict:
        """ترتيب وتصنيف محتويات المجلد"""
        if not os.path.exists(dir_path):
            return {"status": "error", "message": f"المسار '{dir_path}' غير موجود."}

        moved_count = 0
        for item in os.listdir(dir_path):
            item_path = os.path.join(dir_path, item)
            if os.path.isfile(item_path):
                _, ext = os.path.splitext(item.lower())
                target_folder = "Others"
                for cat, extensions in cls.EXT_CATEGORIES.items():
                    if ext in extensions:
                        target_folder = cat
                        break

                target_dir = os.path.join(dir_path, target_folder)
                os.makedirs(target_dir, exist_ok=True)
                try:
                    shutil.move(item_path, os.path.join(target_dir, item))
                    moved_count += 1
                except Exception:
                    pass

        return {
            "status": "success",
            "files_organized": moved_count,
            "message": f"تم تنظيم وتصنيف {moved_count} ملف في مجلدات متخصصة بنجاح."
        }

    @classmethod
    def purge_temp_and_logs(cls) -> dict:
        """مسح ملفات الكاش واللوجز المؤقتة لتوفير مساحة الهارد"""
        purged = 0
        temp_patterns = ["*.tmp", "*.log", "*.bak", "__pycache__"]
        
        for pattern in temp_patterns:
            for file_path in glob.glob(f"**/{pattern}", recursive=True):
                try:
                    if os.path.isfile(file_path):
                        os.remove(file_path)
                        purged += 1
                    elif os.path.isdir(file_path):
                        shutil.rmtree(file_path)
                        purged += 1
                except Exception:
                    pass

        return {
            "status": "success",
            "purged_items": purged,
            "message": f"تم تنظيف {purged} من ملفات الكاش واللوجز المؤقتة بنجاح."
        }

if __name__ == "__main__":
    print("[SAQR File Organizer] Ready.")
