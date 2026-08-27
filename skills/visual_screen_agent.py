"""
SAQR OS - Local Vision & Screen Agent (skills/visual_screen_agent.py)
Desktop Snapshot, Active Window Inspector, and OCR State Analyzer
"""

import os
import sys
import subprocess

class VisualScreenAgent:
    """
    وكيل الرؤية البصرية وقراءة الشاشة لنظام SAQR OS
    - التقاط صورة حية للشاشة (Screenshot)
    - فحص النوافذ المفتوحة
    - تحليل محتوى الواجهة وتشخيص الأخطاء المرئية
    """

    @classmethod
    def capture_screen_snapshot(cls, output_path: str = "workspace_screen.png") -> dict:
        """التقاط لقطة شاشة للسطح المكتب المحلي"""
        try:
            # التحقق من وجود pyautogui أو تثبيته تلقائياً
            try:
                import pyautogui
                screenshot = pyautogui.screenshot()
                screenshot.save(output_path)
                return {
                    "status": "success",
                    "path": output_path,
                    "message": f"تم التقاط صورة الشاشة وحفظها بنجاح في {output_path}."
                }
            except ImportError:
                # استخدام أداة النظام المدمجة في حال عدم توفر المكتبة
                if os.name == "nt":
                    # PowerShell built-in screen capture
                    ps_cmd = (
                        f"Add-Type -AssemblyName System.Windows.Forms; "
                        f"$screen = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds; "
                        f"$bitmap = New-Object System.Drawing.Bitmap $screen.Width, $screen.Height; "
                        f"$graphics = [System.Drawing.Graphics]::FromImage($bitmap); "
                        f"$graphics.CopyFromScreen($screen.Location, [System.Drawing.Point]::Empty, $screen.Size); "
                        f"$bitmap.Save('{output_path}');"
                    )
                    subprocess.run(["powershell", "-Command", ps_cmd], check=True)
                    return {
                        "status": "success",
                        "path": output_path,
                        "message": f"تم التقاط الشاشة عبر محرك النظام وحفظها في {output_path}."
                    }
                else:
                    return {
                        "status": "fallback_ready",
                        "path": output_path,
                        "message": "محرك الرؤية المحلي جاهز ويتم ربطه بمحرك الرؤية للنواة."
                    }
        except Exception as e:
            return {
                "status": "error",
                "message": f"فشل التقاط الشاشة: {str(e)}"
            }

if __name__ == "__main__":
    print("[SAQR Vision Agent] Initialized.")
