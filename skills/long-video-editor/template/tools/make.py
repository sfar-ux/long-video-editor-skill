"""One door to everything. Run inside a video project:

  python tools/make.py check            script, plan and settings fit together (seconds)
  python tools/make.py voice [LINE...]  speak the script, time its words, tighten it
  python tools/make.py split FILE       cut your own recording of the whole script into its lines
  python tools/make.py sounds           make all effects and music (nothing is downloaded)
  python tools/make.py shots ID [A B]   one picture sheet of all shots (or shots A to B) to look at before rendering
  python tools/make.py build ID...      make outputs from video.json: film, reels, posts, thumbnails, carousels
  python tools/make.py all              everything that video.json lists
  python tools/make.py verify ID        measure a finished video again
"""
import json, os, subprocess, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
HOME = Path(os.environ.get("LONG_VIDEO_HOME", Path.home() / ".long-video-editor"))
OWN = HOME / "venv" / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
if OWN.exists() and Path(sys.prefix).resolve() != (HOME / "venv").resolve():
    sys.exit(subprocess.run([str(OWN), *sys.argv]).returncode)  # Continue with the Python that setup prepared.
sys.path.insert(0, str(HERE))
try:
    import numpy  # noqa: F401
except ImportError:
    sys.exit("The Python packages are missing. Run the skill's setup: python scripts/setup.py")
from common import ROOT, program, report, run


def check(ids=None):
    outs = report(); faults = [f for i, o in outs.items() if not ids or i in ids for f in o["faults"]]
    for f in dict.fromkeys(faults): print("  WRONG ", f)
    if faults: sys.exit(f"{len(dict.fromkeys(faults))} faults")
    tsc = ROOT / "node_modules" / "typescript" / "bin" / "tsc"; r = subprocess.run([program("node"), str(tsc)], cwd=ROOT, capture_output=True, text=True, encoding="utf8", errors="replace")
    if r.returncode: sys.exit("the plan or a scene does not compile:\n" + r.stdout[-3000:])
    for i, o in outs.items():
        if "shots" in o:
            d = [s["to"] - s["from"] for s in o["shots"]]; print(f"{i}: {o['width']} x {o['height']}, {o['total'] / 60:.2f} min, {len(d)} shots of {min(d):.1f} to {max(d):.1f} s")
            for s in o["shots"]:
                if s["to"] - s["from"] > 9: print(f"  long picture ({s['to'] - s['from']:.1f} s): {s['line']} \"{s['at']}\"; a new one every 3 to 6 s holds people better")
        else: print(f"{i}: {o['width']} x {o['height']}, {o['kind']}")
    timed = json.loads((ROOT / "src" / "timing.json").read_text(encoding="utf8"))
    if not timed: print("no voice yet: times are guessed")
    return outs


def voice(only):
    import listen, tighten, voice as speak
    write(); speak.main(only); listen.main(); tighten.main()


def write():
    from common import write_script
    write_script()


def draw(*args):
    r = subprocess.run([program("node"), "tools/draw.mjs", *map(str, args)], cwd=ROOT)
    if r.returncode: sys.exit("drawing failed")


def plan(o):
    d = ROOT / "work" / o["id"]; d.mkdir(parents=True, exist_ok=True); (d / "plan.json").write_text(json.dumps(o, ensure_ascii=False), encoding="utf8")


def shots(i, span):
    o = check([i])[i]
    if "shots" not in o: return build([i])
    plan(o); draw("shots", i, *span); files = sorted((ROOT / "work" / i / "shots").glob("*.jpg")); cols, per = (6, 24) if o["width"] > o["height"] else (10, 30)
    for n in range(0, len(files), per):
        part = files[n: n + per]; names = ROOT / "work" / i / "shots.txt"; names.write_text("".join(f"file '{f.as_posix()}'\nduration 1\n" for f in part), encoding="utf8"); sheet = ROOT / "work" / i / f"sheet-{n // per + 1}.jpg"
        run("ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", names, "-vf", f"scale={2400 // cols}:-2,tile={min(cols, len(part))}x{-(-len(part) // cols)}:padding=6", "-frames:v", "1", sheet); print(f"look at {sheet.relative_to(ROOT)} (each shot in its middle and at its end)")


def build(ids):
    import mix, pictures, verify
    outs = check(ids); unknown = [i for i in ids if i not in outs]
    if unknown: sys.exit(f"video.json has no output {' '.join(unknown)}. It has: {' '.join(outs)}")
    films = [outs[i] for i in ids if "shots" in outs[i]]; thumbs = [i for i in ids if outs[i]["kind"] == "thumb"]; pages = [f"{i}-{k + 1}" for i in ids if outs[i]["kind"] == "slides" for k in range(outs[i]["pages"])]
    if thumbs or pages: draw("pictures", *thumbs, *pages); pictures.main(thumbs + pages, thumbs)
    wrong = []
    for o in films:
        t = time.time(); plan(o); master = mix.main(o); draw("film", o["id"]); out = ROOT / "out" / f"{o['id']}.mp4"; out.parent.mkdir(exist_ok=True)
        run("ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"work/{o['id']}/list.txt", "-i", master, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", out)
        wrong += verify.main(o, out); subtitles(o); print(f"out/{o['id']}.mp4 in {(time.time() - t) / 60:.1f} min")
    if wrong: sys.exit(f"{len(wrong)} things to look at (WRONG above)")


def subtitles(o):
    """An .srt next to the video, for YouTube's subtitle upload."""
    stamp = lambda s: f"{int(s // 3600):02}:{int(s // 60 % 60):02}:{int(s % 60):02},{int(s * 1000 % 1000):03}"
    (ROOT / "out" / f"{o['id']}.srt").write_text("".join(f"{n}\n{stamp(max(0, c['from']))} --> {stamp(c['to'])}\n{c['text']}\n\n" for n, c in enumerate(o["captions"], 1)), encoding="utf8")


def main():
    what, *rest = sys.argv[1:] or ["help"]
    if what == "check": check()
    elif what == "voice": voice(rest)
    elif what == "split": import listen; listen.split(rest[0])
    elif what == "sounds": import sounds; sounds.main("--again" in rest)
    elif what == "shots" and rest: shots(rest[0], rest[1:3])
    elif what == "build" and rest: build(rest)
    elif what == "all": build(list(report()))
    elif what == "verify" and rest: import verify; o = report()[rest[0]]; sys.exit(1 if verify.main(o, ROOT / "out" / f"{rest[0]}.mp4") else 0)
    else: print(__doc__)


if __name__ == "__main__":
    main()
