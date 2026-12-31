"""Speaks every line of script.txt into voice/lines. Finished lines are kept; a changed line is spoken again.
Engines (video.json, "voice"): "kokoro" (free, on this computer), "command" (any other program), "own" (your recordings)."""
import hashlib, json, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from common import HOME, ROOT, lines, load, save, settings

LANG = {"a": "en-us", "b": "en-gb", "e": "es", "f": "fr-fr", "h": "hi", "i": "it", "j": "ja", "p": "pt-br", "z": "cmn"}


def kokoro(v):
    from kokoro_onnx import Kokoro
    model, voices = HOME / "models" / "kokoro-v1.0.onnx", HOME / "models" / "voices-v1.0.bin"
    if not model.exists() or not voices.exists():
        sys.exit("The voice model is missing. Run the skill's setup: python scripts/setup.py --voice")
    k = Kokoro(str(model), str(voices)); name = v.get("name", "am_michael")
    if name not in k.get_voices():
        sys.exit(f"There is no voice {name}. Voices: {' '.join(sorted(k.get_voices()))}")
    def say(text, out):
        a, rate = k.create(text, voice=name, speed=float(v.get("speed", 1)), lang=v.get("lang", LANG.get(name[0], "en-us")))
        save(out, np.asarray(a, np.float32), rate)
    return say


def command(v):
    """"command": ["python", "say.py", "{text_file}", "{out}"] : reads the text from a file, writes a sound file."""
    def say(text, out):
        with tempfile.TemporaryDirectory() as d:
            f = Path(d) / "line.txt"; f.write_text(text, encoding="utf8")
            r = subprocess.run([x.replace("{text_file}", str(f)).replace("{out}", str(out)) for x in v["command"]], cwd=ROOT)
        if r.returncode or not out.exists():
            sys.exit(f"the voice program made no {out.name}")
    return say


def main(only=()):
    v = settings()["voice"]; engine = v.get("engine", "kokoro"); folder = ROOT / "voice" / "lines"; folder.mkdir(parents=True, exist_ok=True)
    if engine == "own":
        missing = [n for n, _ in lines() if not (folder / f"{n}.wav").exists()]
        if missing:
            sys.exit(f"Own voice: record each line as voice/lines/NAME.wav, or the whole script as one file and run: python tools/make.py split FILE\nmissing: {' '.join(missing)}")
        return print("all own recordings are there")
    if engine not in ("kokoro", "command"):
        sys.exit(f'unknown voice engine "{engine}": use kokoro, command or own')
    notes = ROOT / "voice" / "said.json"; said = json.loads(notes.read_text(encoding="utf8")) if notes.exists() else {}; say = None; made = 0
    for name, text in lines():
        f = folder / f"{name}.wav"; mark = hashlib.sha1(json.dumps([text, {k: x for k, x in v.items() if k != "tempo"}], ensure_ascii=False).encode()).hexdigest()
        if only and name not in only or f.exists() and said.get(name) == mark and name not in only:
            continue
        say = say or (kokoro(v) if engine == "kokoro" else command(v))
        # Names that a voice says wrongly can be respelled for the ear only: video.json "say": {"NASA": "Nassa"}
        heard = text
        for a, b in settings().get("say", {}).items():
            heard = heard.replace(a, b)
        say(heard, f); said[name] = mark; made += 1
        notes.write_text(json.dumps(said, ensure_ascii=False), encoding="utf8")
        print(f"{name}  {len(load(f)) / 16000:.1f} s", flush=True)
    print(f"{made} lines spoken, the rest was ready")


if __name__ == "__main__":
    main(sys.argv[1:])
