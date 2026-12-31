"""Shared by all tools: settings, the script's lines, sound in and out."""
import json, os, re, shutil, subprocess, sys, wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
HOME = Path(os.environ.get("LONG_VIDEO_HOME", Path.home() / ".long-video-editor"))
STOP = r"[।?!.]"
sys.stdout.reconfigure(encoding="utf8", errors="replace")


def settings():
    return json.loads((ROOT / "video.json").read_text(encoding="utf8"))


def lines():
    """(name, text) for every paragraph of script.txt; "# 01-hook" starts a section, "// ..." is a note."""
    section, n = None, 0
    for row in (ROOT / "script.txt").read_text(encoding="utf-8-sig").splitlines():
        row = " ".join(row.split())
        if row.startswith("# "):
            section, n = re.sub(r"[^\w-]+", "-", row[2:].strip()), 0
        elif row and not row.startswith("//"):
            if section is None:
                sys.exit("script.txt has to begin with a section, such as: # 01-hook")
            n += 1
            yield f"{section}_{n}", row


def spoken_words(text):
    """The words as the timeline sees them; loose dashes and signs are not words."""
    return [w for w in text.split() if any(c.isalnum() for c in w)]


def load(path, rate=16000, channels=1):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", str(channels), "-ar", str(rate), "-"], capture_output=True)
    if r.returncode:
        sys.exit(f"cannot read {path}: {r.stderr.decode(errors='replace').strip()}")
    a = np.frombuffer(r.stdout, np.float32)
    return a.reshape(-1, channels) if channels > 1 else a


def save(path, a, rate=48000):
    a = np.atleast_2d(a.T).T
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(a.shape[1]); w.setsampwidth(2); w.setframerate(rate)
        w.writeframes((np.clip(a, -1, 1) * 32767).astype("<i2").tobytes())


def level(a, rate):
    """Loudness in dB for every hundredth of a second."""
    hop = rate // 100; n = len(a) // hop
    return 20 * np.log10(np.sqrt((a[: n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-6)


def program(name):
    p = shutil.which(name)
    if not p:
        sys.exit(f"{name} is missing. Run the skill's setup: python scripts/setup.py")
    return p


def run(*command, **more):
    """Runs a program inside the project; stops with its message if it fails."""
    r = subprocess.run([program(command[0]), *map(str, command[1:])], cwd=ROOT, capture_output=True, text=True, encoding="utf8", errors="replace", **more)
    if r.returncode:
        sys.exit(f"{command[0]} failed:\n{(r.stderr or r.stdout)[-3000:]}")
    return r


def report():
    """Everything the timeline knows about each output, from src/report.ts."""
    write_script()
    (ROOT / "work").mkdir(exist_ok=True)
    esbuild = ROOT / "node_modules" / "esbuild" / "bin" / "esbuild"
    if not esbuild.exists():
        sys.exit("The project's packages are missing. Run: npm install")
    f = ROOT / "work" / f"report-{os.getpid()}.cjs"  # Its own file, so that two commands at once do not disturb each other.
    try:
        run("node", esbuild, "src/report.ts", "--bundle", "--platform=node", "--format=cjs", "--jsx=automatic", f"--outfile={f}", "--log-level=error")
        return {o["id"]: o for o in json.loads(run("node", f).stdout)}
    finally:
        f.unlink(missing_ok=True)


def write_script():
    text = json.dumps(dict(lines()), ensure_ascii=False, indent=1)
    f = ROOT / "src" / "script.json"
    if not f.exists() or f.read_text(encoding="utf8") != text:
        f.write_text(text, encoding="utf8")
