"""Measures a finished video: size, length, loudness, black, frozen or silent parts, and whether every voice line sounds where it should."""
import json, re, subprocess
import numpy as np
from common import ROOT, load, program


def main(o, file):
    bad = []; good = lambda ok, text: (print(("  ok    " if ok else "  WRONG ") + text), ok or bad.append(text))
    p = json.loads(subprocess.run([program("ffprobe"), "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate,pix_fmt:format=duration,size", "-of", "json", str(file)], capture_output=True, text=True).stdout)
    v = next(s for s in p["streams"] if s["codec_type"] == "video"); long = float(p["format"]["duration"]); print(f"{file.name}")
    good((v["width"], v["height"]) == (o["width"], o["height"]), f"picture {v['width']} x {v['height']}, {v['pix_fmt']}, {int(p['format']['size']) / 1e6:.1f} MB")
    good(abs(long - o["total"]) < 0.15, f"length {long:.2f} s, planned {o['total']:.2f} s")
    log = subprocess.run([program("ffmpeg"), "-hide_banner", "-nostats", "-i", str(file), "-vf", "scale=480:-2,blackdetect=d=0.25:pix_th=0.05,freezedetect=n=0.0003:d=3", "-af", "silencedetect=n=-50dB:d=1.5,ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, encoding="utf8", errors="replace").stderr
    loud, peak = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", log)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", log)[-1])
    good(abs(loud + 14) <= 1, f"loudness {loud} LUFS (wanted -14)"); good(peak <= -0.9, f"highest peak {peak} dB")
    for name, what in (("black_start", "black"), ("freeze_start", "standing still for 3 s"), ("silence_start", "silent for 1.5 s")):
        at = [float(x) for x in re.findall(name + r":\s*(-?[\d.]+)", log)]; at = [x for x in at if x < long - 3.2]
        good(not at, f"{what}: {'nowhere' if not at else ', '.join(f'{x:.1f} s' for x in at[:8])}")
    R = 16000; film = np.concatenate([np.zeros(R, np.float32), load(file, R)]); off = []; reach = 0.3
    for x in o["voices"]:
        s = load(ROOT / "public" / "vo" / f"{x['file']}.wav", R)[: int(3 * R)]; a = int((x["from"] + 1 - reach) * R); part = film[a: a + len(s) + int(2 * reach * R)]; n = 1 << (len(part) + len(s)).bit_length()
        X = np.fft.rfft(part, n) * np.conj(np.fft.rfft(s, n)); r = np.fft.irfft(X / (np.abs(X) ** 0.6 + 1e-9), n)[: int(2 * reach * R)]; d = int(np.abs(r).argmax()) / R - reach
        if abs(d) > 0.06: off.append(f"{x['file']} {d:+.2f} s")
    good(not off, f"voice: {len(o['voices']) - len(off)} of {len(o['voices'])} lines on their time{'; off: ' + ', '.join(off) if off else ''}")
    return bad
