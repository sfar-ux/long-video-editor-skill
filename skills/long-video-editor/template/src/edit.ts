import type React from "react";
import sizes from "../sizes.json";
import video from "../video.json";
import { shots } from "./plan";
import script from "./script.json";
import spoken from "./timing.json";

export const FPS: number = video.fps;
/** Time in seconds, inside the shot, at which a phrase is spoken; optionally shifted, and the nth time it is said. A number is taken as it is. */
export type Cue = (phrase: string | number | undefined, shift?: number, nth?: number) => number;
/** What every scene receives: the cue finder, its length in seconds, its number in the video, and how long its line has been running when it begins. */
export type ShotProps = { c: Cue; d: number; i: number; since: number };
/** Name of a sound, when (a spoken phrase, "phrase#2" for its second time, or seconds), loudness 0 to 1, shift in seconds. */
export type Sound = [string, string | number, number?, number?];
export type Shot = { line: string; at: string; C: React.FC<ShotProps>; props: Record<string, unknown>; sounds: Sound[]; only?: string[] };
type Spoken = Record<string, { seconds: number; words: [string, number][] }>;
export type Output = { kind: "film" | "clip" | "thumb" | "slides"; size: keyof typeof sizes | [number, number]; lines?: string[]; design?: string; slides?: string; captions?: boolean; lead?: number; tail?: number };

const lines = script as Record<string, string>, times = spoken as unknown as Spoken;
export const outputs = video.outputs as unknown as Record<string, Output>;
export const sizeOf = (o: Output) => (Array.isArray(o.size) ? o.size : sizes[o.size]) as [number, number];
const bare = (w: string) => w.replace(/[।?!,:;."“”'’()—–-]/g, "").toLowerCase();
export const LEVEL = { voice: 0.85, effect: 0.4, whoosh: 0.12, underVoice: 0.13, inGaps: 0.22 };

type Word = { word: string; at: number; end: number; line: string };
/** Puts one video together: its lines one after another, its shots on their words, its sounds, music and captions. */
export const timeline = (id: string) => {
  const o = outputs[id], faults: string[] = [], words: Word[] = [], voices: { file: string; from: number; seconds: number }[] = [];
  const names = o.lines ?? Object.keys(lines).filter((n) => !n.startsWith("x-"));
  let clock = o.lead ?? 0.2, section = "";
  for (const name of names) {
    const text = lines[name];
    if (!text) { faults.push(`${id}: there is no line ${name} in script.txt`); continue; }
    let n = 0;
    // Before the voice exists the words get a guessed time, so that pictures can be tried.
    const timed: [string, number][] = times[name]?.words ?? text.split(/\s+/).map((w) => { const at = n / 15; n += w.length + 1; return [w, at]; });
    const seconds = times[name]?.seconds ?? n / 15, now = name.slice(0, name.lastIndexOf("_"));
    if (section && section !== now) clock += 0.3;
    section = now;
    voices.push({ file: name, from: clock, seconds });
    timed.forEach(([word, at], i) => words.push({ word, at: clock + at, end: clock + (timed[i + 1]?.[1] ?? seconds), line: name }));
    clock += seconds + 0.13;
  }
  const total = clock + (o.tail ?? (o.kind === "film" ? 2.5 : 0.5));
  const find = (phrase: string, after: number, before: number, nth = 1) => {
    const want = phrase.split(/\s+/).map(bare).filter(Boolean);
    for (let i = 0; i < words.length; i++) if (words[i].at >= after - 0.02 && words[i].at < before && want.every((w, k) => bare(words[i + k]?.word ?? "") === w) && !--nth) return words[i].at;
    return null;
  };
  const mine = names.flatMap((n) => shots.filter((s) => s.line === n && (!s.only || s.only.includes(id))));
  for (const n of names) if (lines[n] && !mine.some((s) => s.line === n)) faults.push(`${id}: no picture for line ${n}`);
  const starts = mine.map((s) => {
    const line = voices.find((v) => v.file === s.line);
    if (!line) return 0;
    if (s.at === "END") return line.from + line.seconds + 0.2;
    const at = s.at ? find(s.at, line.from, line.from + line.seconds) : line.from;
    if (at === null) faults.push(`${s.line}: no such words to cut on: "${s.at}"`);
    return Math.max(0, (at ?? line.from) - 0.12);
  });
  if (starts.length) starts[0] = 0;
  const placed = mine.map((s, i) => {
    const from = starts[i], to = starts[i + 1] ?? total;
    if (to - from < 0.4) faults.push(`${s.line} "${s.at}": shorter than 0.4 s, or shots in the wrong order`);
    const c: Cue = (phrase, shift = 0, nth = 1) => {
      if (phrase === undefined) return Math.max(0, shift);
      if (typeof phrase === "number") return phrase + shift;
      const [text, count] = phrase.split("#"), at = find(text, from, to + 0.3, Number(count ?? nth));
      if (at === null) { const f = `${s.line} "${s.at}": words not spoken in this shot: "${phrase}"`; if (!faults.includes(f)) faults.push(f); }
      return Math.max(0, (at ?? from) - from - 0.05 + shift);
    };
    const sounds = s.sounds.map(([name, when, volume = 0.7, shift = 0]) => ({ name, at: Math.max(0, c(when) + shift), volume }));
    return { ...s, i, from, to, d: to - from, since: from - (voices.find((v) => v.file === s.line)?.from ?? from), c, sounds };
  });
  const beds = video.music as Record<string, string>, music: { bed: string; from: number; to: number }[] = [];
  for (const p of placed) {
    const bed = beds[p.line.slice(0, p.line.lastIndexOf("_"))] ?? beds.default ?? "none", last = music[music.length - 1];
    if (last?.bed === bed) last.to = p.to; else music.push({ bed, from: p.from, to: p.to });
  }
  const effects = placed.flatMap((p) => [...(p.i ? [{ name: "whoosh", at: Math.max(0, p.from - 0.25), volume: LEVEL.whoosh }] : []), ...p.sounds.map((s) => ({ name: s.name, at: p.from + s.at, volume: s.volume * LEVEL.effect }))]);
  const [w, h] = sizeOf(o);
  return { id, faults, words, voices, placed, music: music.filter((m) => m.bed !== "none"), effects, total, frames: Math.round(total * FPS), captions: caption(words, voices, h > w ? 24 : 42) };
};

/** One sentence at a time; a long one is cut into even pieces, at a comma where there is one. */
const caption = (words: Word[], voices: { file: string; from: number }[], most: number) => {
  const out: { text: string; from: number; to: number }[] = [], size = (l: Word[]) => l.reduce((n, x) => n + x.word.length + 1, -1);
  const split = (l: Word[]): Word[][] => {
    if (size(l) <= most || l.length < 2) return l.length ? [l] : [];
    const aim = size(l) / 2; let best = 1, cost = Infinity;
    for (let k = 1; k < l.length; k++) { const off = Math.abs(size(l.slice(0, k)) - aim) - (/[,:;]$/.test(l[k - 1].word) ? most * 0.22 : 0); if (off < cost) [best, cost] = [k, off]; }
    return [...split(l.slice(0, best)), ...split(l.slice(best))];
  };
  for (const v of voices) {
    let sentence: Word[] = [];
    const flush = () => { for (const p of split(sentence)) out.push({ text: p.map((x) => x.word).join(" "), from: p[0].at - 0.05, to: p[p.length - 1].end }); sentence = []; };
    for (const x of words.filter((y) => y.line === v.file && y.at >= v.from - 0.01)) { sentence.push(x); if (/[।?!.]["”]?$/.test(x.word)) flush(); }
    flush();
  }
  out.forEach((x, i) => { const n = out[i + 1]; if (n && n.from - x.to < 0.5) x.to = n.from; });
  return out;
};
