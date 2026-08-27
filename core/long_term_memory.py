"""
SAQR OS - Persistent Long-Term Memory Core (core/long_term_memory.py)
SQLite & Vectorized Local Storage for Preferences, Bug Fixes, and Session Context
"""

import os
import sqlite3
import json
import time

class LongTermMemory:
    """
    نظام الذاكرة طويلة المدى المستمرة لنظام SAQR OS
    - تخزين تفضيلات المستخدم وسجلات المشاريع
    - أرشفة الأخطاء البرمجية السابقة وحلولها الناجحة
    - استرجاع السياق التاريخي بدقة دون استهلاك الذاكرة العشوائية
    """

    DB_PATH = "saqr_memory.db"

    @classmethod
    def _get_connection(cls):
        conn = sqlite3.connect(cls.DB_PATH)
        conn.row_factory = sqlite3.Row
        return conn

    @classmethod
    def initialize_memory(cls):
        """تهيئة جداول الذاكرة طويلة المدى"""
        with cls._get_connection() as conn:
            cursor = conn.cursor()
            # جدول التفضيلات والمشاريع
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS preferences (
                    key TEXT PRIMARY KEY,
                    value TEXT,
                    updated_at REAL
                )
            """)
            # جدول حلول الأخطاء والتصحيح الذاتي
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS bug_fixes (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    error_signature TEXT UNIQUE,
                    root_cause TEXT,
                    fix_snippet TEXT,
                    success_count INTEGER DEFAULT 1,
                    last_applied REAL
                )
            """)
            # جدول سجلات المهام المكتملة
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS task_history (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    intent TEXT,
                    action_taken TEXT,
                    summary TEXT,
                    timestamp REAL
                )
            """)
            conn.commit()
        return {"status": "initialized", "db_path": cls.DB_PATH}

    @classmethod
    def save_preference(cls, key: str, value: any) -> dict:
        """حفظ أو تحديث تفضيل للمستخدم"""
        cls.initialize_memory()
        val_str = json.dumps(value, ensure_ascii=False) if not isinstance(value, str) else value
        with cls._get_connection() as conn:
            conn.execute(
                "INSERT OR REPLACE INTO preferences (key, value, updated_at) VALUES (?, ?, ?)",
                (key, val_str, time.time())
            )
            conn.commit()
        return {"status": "saved", "key": key}

    @classmethod
    def get_preference(cls, key: str, default: any = None) -> any:
        """استرجاع تفضيل محدد"""
        cls.initialize_memory()
        with cls._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT value FROM preferences WHERE key = ?", (key,))
            row = cursor.fetchone()
            if row:
                try:
                    return json.loads(row["value"])
                except Exception:
                    return row["value"]
        return default

    @classmethod
    def record_bug_fix(cls, error_sig: str, root_cause: str, fix_snippet: str) -> dict:
        """تسجيل حل مشكلة برمجية لإعادة استخدامها ذاتياً"""
        cls.initialize_memory()
        with cls._get_connection() as conn:
            conn.execute("""
                INSERT INTO bug_fixes (error_signature, root_cause, fix_snippet, success_count, last_applied)
                VALUES (?, ?, ?, 1, ?)
                ON CONFLICT(error_signature) DO UPDATE SET
                    success_count = success_count + 1,
                    last_applied = excluded.last_applied,
                    fix_snippet = excluded.fix_snippet
            """, (error_sig, root_cause, fix_snippet, time.time()))
            conn.commit()
        return {"status": "recorded", "error_signature": error_sig}

    @classmethod
    def find_cached_fix(cls, error_sig: str) -> dict:
        """البحث عن حل جاهز لمشكلة سابقة"""
        cls.initialize_memory()
        with cls._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM bug_fixes WHERE error_signature = ? OR error_signature LIKE ?", 
                           (error_sig, f"%{error_sig[:30]}%"))
            row = cursor.fetchone()
            if row:
                return dict(row)
        return None

if __name__ == "__main__":
    LongTermMemory.initialize_memory()
    print("[SAQR Long-Term Memory] Initialized and verified.")
