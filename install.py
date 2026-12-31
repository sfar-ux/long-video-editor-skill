#!/usr/bin/env python3
"""Puts the three skills where your assistant looks for them.

  python install.py claude          Claude Code      ~/.claude/skills
  python install.py codex           Codex            ~/.agents/skills
  python install.py antigravity     Antigravity      ~/.gemini/config/skills
  python install.py all             all three
  python install.py codex --project DIR   only for one project (DIR/.agents/skills, or DIR/.claude/skills for Claude)
  python install.py all --remove    take them away again

An older copy of these skills is replaced; nothing else in those folders is touched."""
import argparse, shutil, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent / "skills"
HOME = {"claude": ".claude/skills", "codex": ".agents/skills", "antigravity": ".gemini/config/skills"}
PROJECT = {"claude": ".claude/skills", "codex": ".agents/skills", "antigravity": ".agents/skills"}


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument("who", choices=[*HOME, "all"]); p.add_argument("--project", type=Path); p.add_argument("--remove", action="store_true"); a = p.parse_args()
    names = [d.name for d in sorted(HERE.iterdir()) if (d / "SKILL.md").exists()]
    for who in HOME if a.who == "all" else [a.who]:
        folder = a.project.resolve() / PROJECT[who] if a.project else Path.home() / HOME[who]
        for n in names:
            to = folder / n
            if to.is_symlink(): to.unlink()
            elif to.exists():
                if f"name: {n}" not in (to / "SKILL.md").read_text(encoding="utf8", errors="replace")[:400] if (to / "SKILL.md").exists() else True: sys.exit(f"{to} exists and is not this skill; move it away first")
                shutil.rmtree(to)
            if not a.remove: shutil.copytree(HERE / n, to, ignore=shutil.ignore_patterns("node_modules", "work", "out", "__pycache__"))
        print(f"{who:12} {'removed from' if a.remove else 'installed in'} {folder}")
    if not a.remove: print("\nOpen a new session of your assistant and say: I want to make a long video.")


if __name__ == "__main__":
    main()
