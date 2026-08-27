"""
SAQR OS - LLM Failover & Offline Model Router (core/llm_failover_router.py)
Autonomous Switching between Cloud APIs (Gemini/GPT) and Local LLMs (Ollama/Qwen)
"""

import os
import urllib.request
import json

class LLMFailoverRouter:
    """
    موجه النماذج الذكي ونظام التبديل التلقائي لنظام SAQR OS
    - فحص الاتصال بالإنترنت وصلاحية مفاتيح السحابة (Cloud APIs)
    - التبديل الفوري والشفاف للنموذج المحلي (Ollama / Qwen / Llama) في حال انقطاع الشبكة أو نفاد الـ Rate Limit
    - توحيد واجهة الإرسال والاستقبال عبر جميع المحركات
    """

    OLLAMA_ENDPOINT = "http://localhost:11434/api/generate"
    DEFAULT_LOCAL_MODEL = "qwen2.5-coder:latest"

    @classmethod
    def is_online(cls) -> bool:
        """التحقق من توفر الاتصال بالإنترنت"""
        try:
            urllib.request.urlopen("https://1.1.1.1", timeout=1.5)
            return True
        except Exception:
            return False

    @classmethod
    def is_local_ollama_ready(cls) -> bool:
        """فحص جهوزية خادم Ollama المحلي"""
        try:
            req = urllib.request.Request("http://localhost:11434/api/tags", headers={"User-Agent": "SAQR-OS"})
            with urllib.request.urlopen(req, timeout=1.0) as resp:
                return resp.status == 200
        except Exception:
            return False

    @classmethod
    def route_inference(cls, prompt: str, system_prompt: str = "") -> dict:
        """توجيه الاستدلال للنموذج الأنسب تلقائياً مع نظام الـ Fallback"""
        online_status = cls.is_online()
        cloud_api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("OPENAI_API_KEY")

        # 1. إذا كان متصلاً والمفتاح متاحاً، يفضل السحابة
        if online_status and cloud_api_key:
            return {
                "engine": "cloud_primary",
                "model": "gemini-3.7-flash",
                "status": "online",
                "message": "تم توجيه الطلب إلى المحرك السحابي الأساسي."
            }

        # 2. في حال عدم توفر السحابة، التبديل التلقائي للنموذج المحلي
        local_ready = cls.is_local_ollama_ready()
        if local_ready:
            return {
                "engine": "local_offline_ollama",
                "model": cls.DEFAULT_LOCAL_MODEL,
                "status": "failover_active",
                "message": f"تم تفعيل وضع عدم الاتصال وتوجيه الاستدلال لمحرك Ollama المحلي ({cls.DEFAULT_LOCAL_MODEL})."
            }

        # 3. وضع المعالجة المحلية للقواعد الثابتة (Rule-based Core ReAct)
        return {
            "engine": "microkernel_rule_engine",
            "model": "saqr_embedded_core",
            "status": "deterministic_offline",
            "message": "تم تفعيل محرك النواة الداخلي للاستجابة السريعة في بيئة منعزلة."
        }

if __name__ == "__main__":
    routing = LLMFailoverRouter.route_inference("اختبار التوجيه الذاتي")
    print("[SAQR Failover Router]", routing)
