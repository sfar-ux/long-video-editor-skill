"""Makes the narration ready: long gaps between words are cut, the pace is raised a little, tone and loudness are made even.
voice/lines + voice/words.json -> public/vo + src/timing.json; the word times follow every cut exactly."""
import json, re, subprocess
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from common import ROOT, STOP, level, load, program, settings

SR = 48000
TONE = "highpass=f=55,equalizer=f=320:t=q:w=1.2:g=-2,equalizer=f=4200:t=q:w=1.4:g=1.5,acompressor=threshold=-20dB:ratio=2.5:attack=10:release=160:makeup=2"


def main():
    v = settings()["voice"]; whole = bool(v.get("keep")); tempo = 1.0 if whole else float(v.get("tempo", 1)); word_gap, comma_gap, stop_gap = v.get("gaps", [0.11, 0.2, 0.4]); times = json.loads((ROOT / "voice" / "words.json").read_text(encoding="utf8"))
    dst = ROOT / "public" / "vo"; dst.mkdir(parents=True, exist_ok=True); stretch = "rubberband" in subprocess.run([program("ffmpeg"), "-hide_banner", "-filters"], capture_output=True, text=True).stdout
    speed = "" if tempo == 1 else (f"rubberband=tempo={tempo}:pitchq=quality:transients=smooth:detector=soft," if stretch else f"atempo={tempo},")
    def one(item):
        name, x = item; a = load(ROOT / "voice" / "lines" / f"{name}.wav", SR); db = level(a, SR); speech = db > np.percentile(db, 95) - 34; n = len(speech); w = x["words"]
        after = lambda marks: [t for (p, _), (_, t) in zip(w, w[1:]) if re.search(marks + r"\"?$", p)]
        stops, commas = after(STOP), after(r"[,:;]"); keep, i = [], 0
        while i < n:
            j = i
            while j < n and speech[j] == speech[i]: j += 1
            s, e = i / 100, j / 100
            if speech[i]: keep.append((s, e))
            else:
                near = lambda list_: any(s - 0.1 <= t <= e + 0.12 for t in list_)
                most = 0.02 if i == 0 or j == n else stop_gap if near(stops) else comma_gap if near(commas) else word_gap
                keep += [(s, e)] if e - s <= most else [(s, s + most * 0.6), (e - most * 0.4, e)]  # The natural end and the breath before the next word stay.
            i = j
        if whole: keep = [(0, len(a) / SR)]  # The voice of a person who is seen speaking stays as it is.
        joined = []
        for s, e in keep:
            if joined and s - joined[-1][1] < 1e-6: joined[-1][1] = e
            else: joined.append([s, e])
        parts = []
        for s, e in joined:
            p = a[int(s * SR): int(e * SR)].copy(); f = min(int(0.006 * SR), len(p) // 2)
            if f: p[:f] *= np.linspace(0, 1, f); p[-f:] *= np.linspace(1, 0, f)
            parts.append(p)
        b = np.concatenate(parts)
        def at(t):
            gone = 0.0
            for s, e in joined:
                if t < s: return gone / tempo
                if t <= e: return (gone + t - s) / tempo
                gone += e - s
            return gone / tempo
        def ff(chain, *out): return subprocess.run([program("ffmpeg"), "-hide_banner", "-nostats", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", chain, *out], input=b.tobytes(), capture_output=True, check=True).stderr.decode(errors="replace")
        # Very short lines have no measured loudness; silence is added only for measuring.
        loud = float(re.findall(r"I:\s+(-?[\d.]+|-inf) LUFS", ff(f"{speed}{TONE},apad=pad_dur=1,ebur128", "-f", "null", "-"))[-1])
        gain = max(-20, min(30, -16 - loud)) if loud > -70 else 0
        ff(f"{speed}{TONE},volume={gain:.2f}dB,alimiter=limit=0.8:level=false", "-ar", str(SR), "-ac", "2", str(dst / f"{name}.wav"))
        words = [[p, round(at(t), 3)] for p, t in w]
        for p, q in zip(words, words[1:]): q[1] = max(q[1], round(p[1] + 0.02, 3))
        return name, {"seconds": round(len(b) / SR / tempo, 3), "words": words}, len(a) / SR
    with ThreadPoolExecutor(4) as pool: done = list(pool.map(one, times.items()))
    (ROOT / "src" / "timing.json").write_text(json.dumps({n: x for n, x, _ in done}, ensure_ascii=False), encoding="utf8")
    for f in dst.glob("*.wav"):
        if f.stem not in times: f.unlink()
    print(f"{len(done)} lines: {sum(x for *_, x in done):.1f} s recorded, {sum(x['seconds'] for _, x, _ in done):.1f} s now")


if __name__ == "__main__":
    main()
