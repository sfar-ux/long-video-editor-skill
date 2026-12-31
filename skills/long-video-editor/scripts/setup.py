#!/usr/bin/env python3
"""Checks and installs everything the video kit needs. Works on Windows, macOS and Linux with plain Python 3.10 or newer.

  python scripts/setup.py --check       only look, change nothing
  python scripts/setup.py               Python packages for timing, sound and pictures (about 400 MB)
  python scripts/setup.py --voice       also the free Kokoro voice model (354 MB)
  python scripts/setup.py --models DIR  take the voice model from a folder instead of downloading it

Everything goes into one folder, ~/.long-video-editor (change it with LONG_VIDEO_HOME). Delete that folder to undo it all.
Programs such as Node.js and ffmpeg are never installed here: the commands for them are shown."""
import argparse, os, platform, re, shutil, subprocess, sys, urllib.request
from pathlib import Path

HOME = Path(os.environ.get("LONG_VIDEO_HOME", Path.home() / ".long-video-editor"))
PY = HOME / "venv" / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
PACKAGES = ["numpy>=2,<3", "pillow>=11", "faster-whisper>=1.1,<2", "kokoro-onnx>=0.5,<1"]
MODEL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
FILES = {"kokoro-v1.0.onnx": 325532387, "voices-v1.0.bin": 28214398}
WAY = {"Windows": {"node": "winget install OpenJS.NodeJS.LTS", "ffmpeg": "winget install Gyan.FFmpeg", "git": "winget install Git.Git", "blender": "winget install BlenderFoundation.Blender"},
       "Darwin": {"node": "brew install node", "ffmpeg": "brew install ffmpeg", "git": "brew install git", "blender": "brew install --cask blender"},
       "Linux": {"node": "see https://nodejs.org/en/download (version 20 or newer)", "ffmpeg": "sudo apt install ffmpeg", "git": "sudo apt install git", "blender": "sudo snap install blender --classic"}}[platform.system() if platform.system() in ("Windows", "Darwin") else "Linux"]
sys.stdout.reconfigure(encoding="utf8", errors="replace")


def first(*command):
    try: return (subprocess.run(command, capture_output=True, text=True, encoding="utf8", errors="replace", timeout=40).stdout or "").strip().splitlines()[0]
    except (OSError, IndexError, subprocess.TimeoutExpired): return ""


def blender():
    if shutil.which("blender"): return shutil.which("blender")
    if os.name == "nt": found = sorted(Path(os.environ.get("ProgramFiles", "C:/Program Files")).glob("Blender Foundation/*/blender.exe"))
    else: found = [p for p in [Path("/Applications/Blender.app/Contents/MacOS/Blender")] if p.exists()]
    return str(found[-1]) if found else ""


def look():
    """Prints what is there and what is missing; returns what must still be installed by hand."""
    need = []
    def show(ok, name, text, must=True):
        print(f"  {'ok     ' if ok else 'MISSING' if must else 'optional'}  {name:16} {text}")
        if not ok and must: need.append(name)
    node = first(shutil.which("node") or "node", "--version"); number = int((re.findall(r"\d+", node) or [0])[0])
    show(number >= 18, "Node.js", node if number >= 18 else f"{node or 'not found'}: {WAY['node']}")
    show(bool(shutil.which("npm")), "npm", "comes with Node.js")
    ff = first(shutil.which("ffmpeg") or "ffmpeg", "-version"); show(bool(ff and shutil.which("ffprobe")), "ffmpeg", ff[:60] if ff else WAY["ffmpeg"])
    show((3, 10) <= sys.version_info[:2] <= (3, 13), "Python", f"{platform.python_version()}{'' if (3, 10) <= sys.version_info[:2] <= (3, 13) else ': versions 3.10 to 3.13 are needed'}")
    packed = PY.exists() and subprocess.run([str(PY), "-c", "import numpy, PIL, faster_whisper, kokoro_onnx"], capture_output=True).returncode == 0
    print(f"  {'ok     ' if packed else 'to do  '}  {'Python packages':16} {HOME / 'venv' if packed else 'python scripts/setup.py'}")
    model = all((HOME / "models" / f).exists() and (HOME / "models" / f).stat().st_size == s for f, s in FILES.items())
    print(f"  {'ok     ' if model else 'optional'}  {'Kokoro voice':16} {HOME / 'models' if model else 'python scripts/setup.py --voice   (not needed with your own voice)'}")
    b = blender(); show(bool(b), "Blender", b or f"only for 3D thumbnail objects: {WAY['blender']}", False)
    show(bool(shutil.which("git")), "git", "" if shutil.which("git") else WAY["git"], False)
    free = shutil.disk_usage(HOME.parent if not HOME.exists() else HOME).free / 1e9; show(free > 6, "free disk space", f"{free:.0f} GB (6 GB or more is comfortable)", False)
    return need, packed, model


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument("--check", action="store_true"); p.add_argument("--voice", action="store_true"); p.add_argument("--models", type=Path); a = p.parse_args()
    print(f"{platform.system()} {platform.machine()}"); need, packed, model = look()
    if a.check: sys.exit(1 if need else 0)
    if "Python" in need: sys.exit("\nInstall Python 3.10 to 3.13 first, then run this again with it.")
    if not packed:
        print("\nPreparing the Python packages (a few minutes the first time) ..."); HOME.mkdir(parents=True, exist_ok=True)
        if shutil.which("uv"):
            if not PY.exists(): subprocess.run(["uv", "venv", "-q", "--python", sys.executable, str(HOME / "venv")], check=True)
            subprocess.run(["uv", "pip", "install", "-q", "--python", str(PY), *PACKAGES], check=True)
        else:
            if not PY.exists(): subprocess.run([sys.executable, "-m", "venv", str(HOME / "venv")], check=True)
            subprocess.run([str(PY), "-m", "pip", "install", "-q", "--upgrade", "pip", *PACKAGES], check=True)
    if (a.voice or a.models) and not model:
        folder = HOME / "models"; folder.mkdir(parents=True, exist_ok=True)
        for name, size in FILES.items():
            f = folder / name
            if f.exists() and f.stat().st_size == size: continue
            part = f.with_suffix(".part")
            if a.models: shutil.copy(a.models / name, part)
            else:
                print(f"downloading {name}, {size / 1e6:.0f} MB, from {MODEL}")
                with urllib.request.urlopen(MODEL + name, timeout=60) as r, open(part, "wb") as w: shutil.copyfileobj(r, w, 1 << 20)
            if part.stat().st_size != size: sys.exit(f"{name} is not complete ({part.stat().st_size} of {size} bytes); run this again")
            part.replace(f)
    print("\nNow:"); need, *_ = look()
    print("\nStill to install by hand: " + ", ".join(need) + " (commands above). Open a new terminal afterwards." if need else "\nReady. Start a video: python scripts/new_project.py my-video")
    sys.exit(1 if need else 0)


if __name__ == "__main__":
    main()
