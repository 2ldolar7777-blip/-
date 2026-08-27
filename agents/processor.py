"""
SAQR OS - ReAct Micro-Kernel Processor (agents/processor.py)
Autonomous Senior AI Developer Agent Core
"""
import sys
import json
import os

# Import registered skills
try:
    from skills.laptop_control import LaptopSystemControlSkill, dispatch_laptop_control
except ImportError:
    # Fallback path if run from subdirectory
    sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
    from skills.laptop_control import LaptopSystemControlSkill, dispatch_laptop_control

class SaqrProcessor:
    def __init__(self):
        self.registered_skills = {
            "laptop_control": dispatch_laptop_control
        }

    def process_command(self, action: str, param: str = None):
        """Processes incoming ReAct commands and dispatches to appropriate skill."""
        if action in ["check_status", "get_status", "system_health"]:
            return dispatch_laptop_control("check_status")
        elif action in ["open_app", "launch_app"]:
            return dispatch_laptop_control("open_app", param)
        elif action in ["quick_action", "lock_screen", "clean_ram"]:
            return dispatch_laptop_control("quick_action", param or action)
        return {"status": "error", "message": f"Action '{action}' not recognized."}

if __name__ == "__main__":
    processor = SaqrProcessor()
    # Test run
    status = processor.process_command("check_status")
    print(json.dumps(status, ensure_ascii=False, indent=2))
