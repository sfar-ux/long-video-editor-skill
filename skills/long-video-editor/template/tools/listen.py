"""When is each word of the script spoken? Listens to voice/lines, pairs what it hears with the script,
moves words that follow a pause to the exact moment the voice comes back, and writes voice/words.json."""
import functools, json, re, sys, unicodedata
import numpy as np
from common import ROOT, STOP, level, lines, load, save, settings, spoken_words

# Sounds of Devanagari that a listener often swaps are folded together before comparing.
FOLD = {a: g[0] for g in ["कखगघ", "चछजझ", "टठडढतथदध", "पफबभव", "सशष", "नणमं", "रल", "यए"] for a in g}


def bones(word):
    out = ""
    for c in unicodedata.normalize("NFKD", word.casefold()):
        if "\u0900" <= c <= "\u097f":
            out += FOLD.get(c, c) if "क" <= c <= "ह" or c in "अआइईउऊएऐओऔ" else ""
        elif c.isalnum():
            out += c
    return out


@functools.lru_cache(200000)
def alike(a, b):
    a, b = bones(a), bones(b)
    if not a or not b:
        return 0.3
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        prev, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            prev, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, prev + (x != y))
    return 1 - row[-1] / max(len(a), len(b))


def match(script, heard, band=1.0):
    """Best order-keeping pairing of script words with heard words; `band` keeps long texts near their own place, which is much faster."""
    n, m = len(script), len(heard); best = np.zeros((n + 1, m + 1)); step = np.zeros((n + 1, m + 1), int)
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            near = abs(i / n - j / m) <= band or abs(i - j) < 40
            o = (best[i - 1, j], best[i, j - 1], best[i - 1, j - 1] + (alike(script[i - 1], heard[j - 1][0]) - 0.35 if near else -9))
            step[i, j] = int(np.argmax(o)); best[i, j] = max(o)
    i, j, pairs = n, m, {}
    while i and j:
        if step[i, j] == 2: pairs[i - 1] = j - 1; i -= 1; j -= 1
        elif step[i, j] == 1: j -= 1
        else: i -= 1
    return pairs


def listener():
    from faster_whisper import WhisperModel
    return WhisperModel(settings().get("listener", "small"), device="cpu", compute_type="int8", cpu_threads=4)


def hear(model, audio, **more):
    found, _ = model.transcribe(audio, language=settings()["language"], word_timestamps=True, condition_on_previous_text=False, **{"temperature": [0.0, 0.4], **more})
    return [(w.word.strip(), float(w.start), float(w.end)) for s in found for w in s.words]


def snap(words, audio, last):
    """Pairs the pauses in the sound with the full stops and commas, in order; between two pauses the heard times stay."""
    db = level(audio, 16000); speech = db > np.percentile(db, 95) - 32; n = len(speech); pauses, i = [], 0
    while i < n:
        j = i
        while j < n and not speech[j]: j += 1
        if j - i >= 14 and j < n: pauses.append((i / 100, j / 100))
        i = j + 1 if j == i else j
    words = [[w, t] for w, t in words]; onset = int(np.argmax(speech)) / 100
    marks = [k for k in range(1, len(words)) if re.search(r"[।?!.,:;]\"?$", words[k - 1][0])]
    real = [p for p in pauses if p[0] > onset]; stop = [bool(re.search(STOP + r"\"?$", words[k - 1][0])) for k in marks]
    M, P = len(marks), len(real); cost = np.full((M + 1, P + 1), 1e9); back = np.zeros((M + 1, P + 1), int); cost[0, 0] = 0
    for m in range(M + 1):
        for q in range(P + 1):
            if m and cost[m - 1, q] + (0.9 if stop[m - 1] else 0.3) < cost[m, q]: cost[m, q] = cost[m - 1, q] + (0.9 if stop[m - 1] else 0.3); back[m, q] = 1
            if q and cost[m, q - 1] + 1.6 * (real[q - 1][1] - real[q - 1][0]) < cost[m, q]: cost[m, q] = cost[m, q - 1] + 1.6 * (real[q - 1][1] - real[q - 1][0]); back[m, q] = 2
            if m and q:
                s, e = real[q - 1]; t = words[marks[m - 1]][1]
                pair = cost[m - 1, q - 1] + 0.7 * (0 if s <= t <= e else min(abs(t - s), abs(t - e))) + (0 if stop[m - 1] or e - s < 0.4 else 0.25)
                if pair < cost[m, q]: cost[m, q] = pair; back[m, q] = 3
    fixed = {0: (0.0, onset)}; m, q = M, P
    while m or q:
        if back[m, q] == 3: fixed[marks[m - 1]] = real[q - 1]; m -= 1; q -= 1
        elif back[m, q] == 2: q -= 1
        else: m -= 1
    keys = sorted(fixed) + [len(words)]
    for k, nxt in zip(keys, keys[1:]):
        begin = fixed[k][1]; finish = fixed[nxt][0] if nxt < len(words) else last; part = [t for _, t in words[k + 1: nxt]]
        if any(y <= x + 0.04 for x, y in zip([begin] + part, part + [finish])):
            size = np.cumsum([0] + [len(w) + 1 for w, _ in words[k:nxt]]); part = [begin + (finish - begin) * x / size[-1] for x in size[1:-1]]
        for j, t in enumerate([begin] + part): words[k + j][1] = round(float(t), 3)
    return words


def main():
    out = ROOT / "voice" / "words.json"; done = json.loads(out.read_text(encoding="utf8")) if out.exists() else {}; model = None; weak = []; names = []
    for name, text in lines():
        names.append(name); f = ROOT / "voice" / "lines" / f"{name}.wav"
        if not f.exists():
            sys.exit(f"voice/lines/{name}.wav is missing. Run: python tools/make.py voice")
        mark = [f.stat().st_size, f.stat().st_mtime_ns, text]
        if done.get(name, {}).get("mark") != mark:
            model = model or listener(); audio = load(f); words = spoken_words(text); heard, most = [], -1.0
            # An unclear line is heard again more carefully, with the names from video.json "hear"; the better hearing counts.
            for more in ({"beam_size": 2}, {"beam_size": 5, "vad_filter": True, "initial_prompt": settings().get("hear") or None}, {"beam_size": 5, "temperature": 0.2}):
                now = hear(model, audio, **more); hit = sum(alike(words[i], now[j][0]) >= 0.5 for i, j in match(words, now).items()) / len(words)
                if hit > most: heard, most = now, hit
                if most >= 0.9: break
            loud = np.flatnonzero(np.abs(audio) > 0.02); first, last = (loud[0] / 16000, loud[-1] / 16000) if len(loud) else (0, len(audio) / 16000)
            size = np.cumsum([0] + [len(w) + 1 for w in words]); known = {0: first, len(words): last}
            for i, j in sorted(match(words, heard).items()):
                if i and alike(words[i], heard[j][0]) >= 0.5 and heard[j][1] > max(v for k, v in known.items() if k < i): known[i] = min(heard[j][1], last)
            keys = sorted(known); starts = np.interp(size[:-1], [size[k] for k in keys], [known[k] for k in keys])
            done[name] = {"mark": mark, "score": round(most, 2), "heard": " ".join(h[0] for h in heard), "last": round(float(last), 3), "words": snap(list(zip(words, starts)), audio, float(last))}
            out.write_text(json.dumps(done, ensure_ascii=False), encoding="utf8")
            print(f"{name:24} words recognised {most:.0%}", flush=True)
        if done[name]["score"] < 0.75: weak.append(name)
    for old in set(done) - set(names): del done[old]
    out.write_text(json.dumps(done, ensure_ascii=False), encoding="utf8")
    print(f"{len(names)} lines timed")
    for w in weak: print(f"listen to {w}: only {done[w]['score']:.0%} of its words were recognised. Heard: {done[w]['heard']}")


def split(path):
    """Cuts one long recording of the whole script into voice/lines, at the quietest place between two lines."""
    audio = load(path); model = listener(); rows = [(n, spoken_words(t)) for n, t in lines()]; db = level(audio, 16000); calm = np.convolve(db, np.ones(15) / 15, "same"); heard = []; a = 0
    # Heard in pieces of up to 20 s that end in a pause: long recordings make the listener slow and careless.
    while a < len(db) - 30:
        b = len(db) if len(db) - a <= 2000 else a + 900 + int(calm[a + 900: a + 2000].argmin())
        heard += [(w, s + a / 100, e + a / 100) for w, s, e in hear(model, audio[a * 160: b * 160], beam_size=2)]; a = b; print(f"heard {b / 100:.0f} of {len(db) / 100:.0f} s", flush=True)
    owner = [r for r, (_, ws) in enumerate(rows) for _ in ws]; flat = [w for _, ws in rows for w in ws]; found = {}
    for i, j in sorted(match(flat, heard, 0.12).items()):
        if alike(flat[i], heard[j][0]) >= 0.5: found.setdefault(owner[i], []).append(j)
    lost = [rows[r][0] for r in range(len(rows)) if len(found.get(r, [])) < max(1, len(rows[r][1]) * 0.3)]
    if lost: sys.exit(f"these lines were not found in the recording: {' '.join(lost)}\nWas everything read, in the order of script.txt?")
    cuts = [max(0, heard[found[0][0]][1] - 0.25)]
    for r in range(1, len(rows)):
        end = heard[found[r - 1][-1]][2]; begin = max(heard[found[r][0]][1], end + 0.05); i, j = int(max(0, end - 0.15) * 100), int((begin + 0.1) * 100)
        cuts.append((i + int(calm[i:j].argmin())) / 100)
    cuts.append(min(len(audio) / 16000, heard[found[len(rows) - 1][-1]][2] + 0.4)); fine = load(path, 48000)
    for (name, _), a, b in zip(rows, cuts, cuts[1:]):
        save(ROOT / "voice" / "lines" / f"{name}.wav", fine[int(a * 48000): int(b * 48000)]); print(f"{name:24} {a:7.2f} to {b:7.2f} s")


if __name__ == "__main__":
    main()
