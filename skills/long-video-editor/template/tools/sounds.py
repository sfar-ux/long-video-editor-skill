"""Makes all effects and music beds from pure arithmetic: nothing is downloaded and nothing belongs to anybody else.
Files that are already in public/sfx stay, so any sound can be replaced by one of your own with the same name."""
import sys
import numpy as np
from common import ROOT, save

SR = 48000
rng = np.random.default_rng(7)
T = lambda s: np.arange(int(s * SR)) / SR
noise = lambda s: rng.uniform(-1, 1, int(s * SR))


def band(a, low, high):
    """Keeps only the tones between two pitches, with soft edges."""
    n = 1 << (len(a) + 2000).bit_length(); f = np.fft.rfftfreq(n, 1 / SR); s = np.fft.rfft(a, n)  # Powers of two are many times faster.
    return np.fft.irfft(s / np.sqrt(1 + (low / np.maximum(f, 1)) ** 6) / np.sqrt(1 + (f / high) ** 6), n)[: len(a)]


def sweep(s, a, b, k=1.0):
    t = T(s); return np.sin(2 * np.pi * np.cumsum(a + (b - a) * (t / s) ** k) / SR)


def fall(s, k): return np.exp(-T(s) * k)


def hump(s, peak=0.5, power=2): x = T(s) / s; return np.where(x < peak, x / peak, (1 - x) / (1 - peak)) ** power


def room(a, size=0.35, much=0.25):
    """A small echoing room."""
    tail = noise(size) * np.exp(-T(size) * 9 / size); n = len(a) + len(tail); k = 1 << n.bit_length(); wet = np.fft.irfft(np.fft.rfft(a, k) * np.fft.rfft(tail, k), k)[:n]
    out = np.zeros(n); out[: len(a)] = a; return out + much * wet / (np.abs(wet).max() + 1e-9) * np.abs(a).max()


def bell(f, s=1.0, k=5): return sum(g * np.sin(2 * np.pi * f * m * T(s)) * fall(s, k * (1 + i * 0.7)) for i, (m, g) in enumerate([(1, 1), (2.01, 0.45), (3.02, 0.2), (4.9, 0.1)]))


def after(*parts):
    """(start, sound) pairs laid into one."""
    out = np.zeros(max(int(at * SR) + len(a) for at, a in parts))
    for at, a in parts: out[int(at * SR): int(at * SR) + len(a)] += a
    return out


def moving(s, low, high, peak=0.5, power=2):
    """Air rushing past: noise whose pitch rises and falls."""
    steps = 24; n = int(s * SR); out = np.zeros(n); x = np.arange(n) / n; a = noise(s)
    for i in range(steps):
        c = (i + 0.5) / steps; h = c / peak if c < peak else (1 - c) / (1 - peak); f = low * (high / low) ** h
        out += band(a, f * 0.6, f * 1.6) * np.clip(1 - np.abs(x - c) * steps, 0, 1)
    return out * hump(s, peak, power)


def click(k=1.0): return band(noise(0.03) * fall(0.03, 260), 1200 * k, 9000 * k)


def thud(s=0.5, a=120, b=42, k=9): return sweep(s, a, b, 0.35) * fall(s, k) + 0.35 * band(noise(s) * fall(s, 45), 60, 1800)


EFFECTS = {
    "whoosh": lambda: moving(0.6, 250, 2600, 0.55), "swish": lambda: moving(0.28, 900, 6500, 0.5),
    "pop": lambda: sweep(0.11, 330, 820, 0.6) * fall(0.11, 34), "click": lambda: after((0, click()), (0.055, 0.6 * click(1.3))), "tick": lambda: click(1.6),
    "switch": lambda: after((0, click(0.6)), (0.07, 1.2 * click(0.45))), "lock": lambda: after((0, click(0.5)), (0.1, click(0.35)), (0.1, 0.8 * thud(0.2, 210, 120, 26))),
    "impact": lambda: room(thud(0.6, 130, 45, 8), 0.5), "boom": lambda: room(thud(1.5, 95, 30, 3.2), 1.4, 0.35), "sub-drop": lambda: sweep(1.4, 88, 28, 0.6) * fall(1.4, 2.2),
    "stamp": lambda: room(after((0, thud(0.3, 170, 60, 16)), (0, 0.9 * band(noise(0.08) * fall(0.08, 60), 300, 4200))), 0.25),
    "riser": lambda: moving(1.6, 200, 5200, 0.97, 2.4) + 0.25 * sweep(1.6, 180, 720, 2) * hump(1.6, 0.97, 2), "reverse": lambda: (room(bell(420, 1.0, 5), 0.6, 0.5))[::-1],
    "card": lambda: after((0, moving(0.13, 1500, 5200, 0.4)), (0.09, 0.7 * thud(0.14, 260, 140, 34))), "paper": lambda: moving(0.42, 1800, 7000, 0.3, 1) * (0.45 + 0.55 * np.interp(T(0.42), np.linspace(0, 0.42, 19), rng.uniform(0, 1, 19))),
    "rip": lambda: moving(0.4, 1200, 5200, 0.7, 1) * (rng.uniform(0, 1, int(0.4 * SR)) > 0.35), "marker": lambda: moving(0.35, 2200, 4200, 0.4, 0.8) * (0.7 + 0.3 * np.sin(2 * np.pi * 38 * T(0.35))),
    "ping": lambda: room(bell(1320, 0.8, 7), 0.5), "notify": lambda: room(after((0, bell(880, 0.5, 9)), (0.11, bell(1318, 0.8, 7))), 0.4),
    "success": lambda: room(after(*[(i * 0.08, bell(f, 0.8, 6)) for i, f in enumerate([523, 659, 784, 1047])]), 0.5), "coin": lambda: after((0, bell(1976, 0.12, 14)), (0.07, bell(2637, 0.6, 8))),
    "error": lambda: after(*[(i * 0.14, np.tanh(3 * np.sin(2 * np.pi * f * T(0.12))) * hump(0.12, 0.1, 0.4) * 0.7) for i, f in enumerate([196, 147])]),
    "glitch": lambda: np.sign(np.sin(2 * np.pi * np.repeat(rng.uniform(90, 2400, 16), int(0.32 * SR) // 16) * np.arange(int(0.32 * SR) // 16 * 16) / SR)) * np.repeat(rng.uniform(0, 1, 16) > 0.35, int(0.32 * SR) // 16) * 0.5,
    "typing": lambda: after(*[(t, g * click(k)) for t, g, k in zip(np.cumsum(rng.uniform(0.06, 0.14, 11)), rng.uniform(0.6, 1, 11), rng.uniform(0.5, 0.9, 11))]),
    "shutter": lambda: after((0, click(0.8)), (0.06, moving(0.07, 1500, 4000)), (0.12, click(0.6))), "clock": lambda: after(*[(i * 0.5, click(1.1 if i % 2 else 0.8)) for i in range(4)]),
}


def note(n): return 440 * 2 ** ((n - 69) / 12)


def bed(chords, bpm, pluck=0.0, beat=0.0, bright=900, low=1.0, bars=2):
    """A quiet loop: soft chords, a bass, and if wanted plucked notes and a light beat. Its end runs into its start."""
    one = 60 / bpm; long = one * 4 * bars / 2; total = long * len(chords); n = int(total * SR); out = np.zeros(n)
    def put(at, a): i = int(at * SR) % n; np.add.at(out, (np.arange(len(a)) + i) % n, a)
    for c, chord in enumerate(chords):
        s = long * 1.25; env = np.minimum(1, np.minimum(T(s) / (long * 0.25), (s - T(s)) / (long * 0.25)))
        for k in chord:
            f = note(k); raw = sum(np.sin(2 * np.pi * f * d * m * T(s) + rng.uniform(0, 6)) / m ** 1.6 for d in (0.997, 1.0, 1.003) for m in (1, 2, 3, 4))
            put(c * long, 0.09 * band(raw, 60, bright) * env)
        put(c * long, 0.34 * low * np.sin(2 * np.pi * note(chord[0] - 12) * T(s)) * env)
        beats = int(round(long / one))
        for b in range(beats * 2):
            if pluck: put(c * long + b * one / 2, pluck * bell(note(chord[(b * 2 + c) % len(chord)] + 12), 0.9, 6) * (1 if b % 4 == 0 else 0.6))
            if beat and b % 2 == 0: put(c * long + b * one / 2, beat * sweep(0.22, 110, 46, 0.4) * fall(0.22, 16) * (1 if b % 4 == 0 else 0.6))
            if beat and b % 2: put(c * long + b * one / 2, 0.16 * beat * band(noise(0.06) * fall(0.06, 70), 5000, 14000))
    return out


BEDS = {
    "calm": lambda: bed([[57, 60, 64, 69], [53, 57, 60, 65], [48, 55, 60, 64], [55, 59, 62, 67]] * 2, 84, pluck=0.10, bright=1100),
    "curious": lambda: bed([[50, 57, 60, 65], [55, 58, 62, 65], [48, 55, 60, 63], [53, 57, 60, 64]] * 2, 104, pluck=0.16, beat=0.22, bright=900),
    "tense": lambda: bed([[45, 52, 57, 60], [44, 51, 56, 60], [43, 50, 55, 58], [44, 51, 56, 59]] * 2, 72, beat=0.30, bright=520, low=1.3),
    "upbeat": lambda: bed([[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67]] * 2, 116, pluck=0.18, beat=0.42, bright=1600),
    "power": lambda: bed([[48, 55, 60, 63], [44, 51, 56, 60], [51, 55, 58, 63], [46, 53, 58, 62]] * 2, 96, pluck=0.08, beat=0.45, bright=800, low=1.3),
}


def main(again=False):
    out = ROOT / "public" / "sfx"; made = 0
    for name, make in {**EFFECTS, **{f"bed-{k}": v for k, v in BEDS.items()}}.items():
        f = out / f"{name}.wav"
        if f.exists() and not again: continue
        a = np.nan_to_num(np.asarray(make(), float))
        if not name.startswith("bed-"):
            e = min(len(a) // 4, int(0.008 * SR)); a[-e:] *= np.linspace(1, 0, e); a[:24] *= np.linspace(0, 1, 24)
        save(f, 0.8 * a / (np.abs(a).max() + 1e-9)); made += 1
    print(f"{made} sounds made. Effects: {' '.join(EFFECTS)}. Music: {' '.join(BEDS)}")


if __name__ == "__main__":
    main("--again" in sys.argv)
