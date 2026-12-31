"""Mixes voice, music and effects of one output, exact to the sample, and sets it to the loudness that platforms expect (-14 LUFS)."""
import re, subprocess
import numpy as np
from common import ROOT, load, program, save

SR = 48000


def sound(name):
    for end in (".wav", ".mp3", ".m4a", ".ogg", ".flac"):
        f = ROOT / "public" / "sfx" / (name + end)
        if f.exists(): return load(f, SR, 2)
    raise SystemExit(f'there is no sound "{name}" in public/sfx. Run: python tools/make.py sounds, or put your own file there')


def main(o):
    L = o["LEVEL"]; n = int(round(o["total"] * SR)); out = np.zeros((n, 2), np.float32); cache = {}; work = ROOT / "work" / o["id"]; work.mkdir(parents=True, exist_ok=True)
    def put(a, at, volume):
        i = int(round(at * SR)); a = a[max(0, -i):]; i = max(0, i); a = a[: max(0, n - i)]; out[i:i + len(a)] += a * volume
    speech = np.zeros(n, np.float32)
    for v in o["voices"]:
        f = ROOT / "public" / "vo" / f"{v['file']}.wav"
        if not f.exists(): raise SystemExit(f"no finished voice for {v['file']}. Run: python tools/make.py voice")
        put(load(f, SR, 2), v["from"], L["voice"]); speech[max(0, int((v["from"] - 0.15) * SR)): int((v["from"] + v["seconds"]) * SR)] = 1
    for e in o["effects"]:
        if e["name"] not in cache: cache[e["name"]] = sound(e["name"])
        put(cache[e["name"]], e["at"], e["volume"])
    # Music is lower under speech, with soft changes, and faded where its mood changes.
    k = int(0.3 * SR); c = np.cumsum(np.concatenate([np.zeros(k), speech, np.zeros(k)])); soft = ((c[k:] - c[:-k]) / k)[k // 2: k // 2 + n]; volume = L["inGaps"] + (L["underVoice"] - L["inGaps"]) * soft
    for m in o["music"]:
        a = sound(f"bed-{m['bed']}"); i = max(0, int(m["from"] * SR)); long = min(int((m["to"] - m["from"] + 0.6) * SR), n - i); f = min(int(0.8 * SR), long // 2)
        edge = np.ones(long, np.float32); edge[:f] = np.linspace(0, 1, f); edge[-f:] = np.linspace(1, 0, f); a = np.tile(a, (long // len(a) + 1, 1))[:long]
        out[i:i + long] += a * (volume[i:i + long] * edge)[:, None].astype(np.float32)
    out *= min(1, 0.98 / float(np.abs(out).max())); raw, master = work / "mix.wav", work / "master.wav"; save(raw, out, SR)
    ff = lambda *x: subprocess.run([program("ffmpeg"), "-hide_banner", "-nostats", "-y", "-i", str(raw), "-af", *x], capture_output=True, text=True, encoding="utf8", errors="replace", check=True).stderr
    loud = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", ff("apad=pad_dur=0.5,ebur128", "-f", "null", "-"))[-1])
    # A limiter takes a little loudness away, so the result is measured and corrected once.
    gain = -14 - loud
    for _ in range(2):
        ff(f"volume={gain:.2f}dB,aresample=192000,alimiter=limit=0.80:attack=3:release=80:level=false,aresample={SR}", str(master))
        now = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run([program("ffmpeg"), "-hide_banner", "-nostats", "-i", str(master), "-af", "apad=pad_dur=0.5,ebur128", "-f", "null", "-"], capture_output=True, text=True, encoding="utf8", errors="replace").stderr)[-1])
        if abs(now + 14) < 0.3: break
        gain += -14 - now
    print(f"{o['id']}: {o['total']:.1f} s, {len(o['voices'])} lines, {len(o['effects'])} effects, {now:.1f} LUFS")
    return master
