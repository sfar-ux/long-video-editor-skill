#!/usr/bin/env python3
"""Starts a video project: python scripts/new_project.py FOLDER [--title T] [--language hi] [--look bright|dark|paper|data|warm] [--empty] [--no-install]
--empty leaves out the sample video about the sky, so that script and plan start from nothing."""
import argparse, json, re, shutil, subprocess, sys
from pathlib import Path

TEMPLATE = Path(__file__).resolve().parent.parent / "template"
VOICE = {"hi": "hm_omega", "en": "am_michael", "es": "em_alex", "fr": "ff_siwis", "it": "im_nicola", "pt": "pm_alex"}
sys.stdout.reconfigure(encoding="utf8", errors="replace")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument("folder", type=Path); p.add_argument("--title"); p.add_argument("--channel"); p.add_argument("--niche"); p.add_argument("--language"); p.add_argument("--look", choices=["bright", "dark", "paper", "data", "warm"]); p.add_argument("--empty", action="store_true"); p.add_argument("--no-install", action="store_true"); a = p.parse_args()
    to = a.folder.resolve()
    if to.exists() and any(to.iterdir()): sys.exit(f"{to} is not empty; choose another folder")
    shutil.copytree(TEMPLATE, to, dirs_exist_ok=True, ignore=shutil.ignore_patterns("node_modules", "work", "out", "voice", "vo", "sfx", "__pycache__"))
    f = to / "video.json"; v = json.loads(f.read_text(encoding="utf8"))
    for k in ("title", "channel", "niche", "language", "look"):
        if getattr(a, k): v[k] = getattr(a, k)
    if a.language and a.language != "en":
        if a.language in VOICE: v["voice"]["name"] = VOICE[a.language]
        else: v["voice"] = {"engine": "own", "tempo": 1.0}; print(f"There is no free Kokoro voice set up for {a.language}: record your own, or use another program (see references/voice.md).")
    if a.empty:
        v["music"] = {"default": "calm"}; v["outputs"] = {"film": {"kind": "film", "size": "youtube"}}
        (to / "script.txt").write_text("// One paragraph is one line of narration. A section begins with # and a number.\n# 01-hook\n", encoding="utf8")
        plan = (to / "src/plan.ts").read_text(encoding="utf8"); plan = re.sub(r"(export const shots: Shot\[\] = \[).*\];", r"\1\n];", plan, flags=re.S); plan = re.sub(r'import \* as own.*\n', "", plan); plan = re.sub(r"import \{[^}]*\} from \"./scenes\";", 'import { Title } from "./scenes"; // and any other scene', plan); (to / "src/plan.ts").write_text(plan, encoding="utf8")
        own = (to / "src/own.tsx"); own.write_text("/** Scenes drawn for this video only; the skill's references/scenes.md shows how. */\nexport {};\n", encoding="utf8")
    f.write_text(json.dumps(v, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
    print(f"made {to}")
    if not a.no_install:
        npm = shutil.which("npm")
        if not npm: sys.exit("npm is missing: install Node.js, then run npm install in the project")
        print("installing the project's packages (about 400 MB) ..."); subprocess.run([npm, "install", "--no-fund", "--no-audit", "--loglevel=error"], cwd=to, check=True)
    print(f"next:\n  cd \"{to}\"\n  python tools/make.py sounds\n  python tools/make.py check")


if __name__ == "__main__":
    main()
