"""
SAQR OS - Automated Windows Executable Builder (build_exe.py)
Autonomous Dependency Resolver, Syntax Auditor, and PyInstaller Packager
"""

import os
import sys
import subprocess
import py_compile
import time

REQUIRED_PACKAGES = [
    "pyinstaller",
    "psutil",
    "customtkinter",
    "pillow"
]

def log(msg: str):
    print(f"[*] {msg}", flush=True)

def install_dependencies():
    log("Checking and installing required build dependencies...")
    for pkg in REQUIRED_PACKAGES:
        try:
            __import__(pkg)
            log(f"Package '{pkg}' is already available.")
        except ImportError:
            log(f"Installing missing package '{pkg}' via pip...")
            try:
                subprocess.run(
                    [sys.executable, "-m", "pip", "install", pkg, "--quiet"],
                    check=True
                )
                log(f"Successfully installed '{pkg}'.")
            except Exception as e:
                log(f"Warning during installing {pkg}: {e}")

def verify_syntax():
    log("Running dry-run py_compile syntax verification across core modules...")
    target_files = [
        "main_app.py",
        "ui/saqr_adaptive_ui.py",
        "core/capability_registry.py",
        "core/long_term_memory.py",
        "core/plugin_loader.py",
        "core/execution_sandbox.py"
    ]
    for tf in target_files:
        if os.path.exists(tf):
            try:
                py_compile.compile(tf, doraise=True)
                log(f"  -> {tf}: PASS")
            except Exception as e:
                log(f"  -> {tf}: FAILED ({e})")
                raise e

def compile_windows_executable():
    log("Assembling PyInstaller standalone build arguments...")
    dist_dir = os.path.join(os.getcwd(), "dist")
    build_dir = os.path.join(os.getcwd(), "build")

    # Command configuration for silent standalone Windows GUI application
    cmd = [
        sys.executable,
        "-m",
        "PyInstaller",
        "--noconfirm",
        "--onedir",
        "--windowed",
        "--name=SAQR_OS",
        f"--distpath={dist_dir}",
        f"--workpath={build_dir}",
        "--clean",
        "main_app.py"
    ]

    log(f"Executing build command: {' '.join(cmd)}")
    result = subprocess.run(cmd, capture_output=True, text=True)

    if result.returncode == 0:
        exe_path = os.path.join(dist_dir, "SAQR_OS", "SAQR_OS.exe")
        log("="*60)
        log("BUILD SUCCESSFUL 100%!")
        log(f"Standalone Windows Executable generated at: {exe_path}")
        log("="*60)
        return True, exe_path
    else:
        log("Build failed. Inspecting stderr output:")
        log(result.stderr)
        return False, result.stderr

def run_build_pipeline():
    start_time = time.time()
    log("Starting SAQR OS Autonomous Build Pipeline...")

    # 1. Resolve Dependencies
    install_dependencies()

    # 2. Syntax Verification Loop
    verify_syntax()

    # 3. Compile Executable
    success, output = compile_windows_executable()

    elapsed = round(time.time() - start_time, 2)
    if success:
        log(f"Build completed in {elapsed}s.")
    else:
        log(f"Build failed after {elapsed}s.")

if __name__ == "__main__":
    run_build_pipeline()
