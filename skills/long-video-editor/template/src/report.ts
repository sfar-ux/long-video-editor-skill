import { FPS, LEVEL, outputs, sizeOf, timeline } from "./edit";
import * as own from "./own";
import { slides } from "./slides";
import { designs } from "./thumbs";

/** Phrases that scenes wait for sit in props whose name is "on" or ends in "On"; own scenes call c("..."). All must be spoken in their shot. */
const walk = (x: unknown, name: string, see: (cue: string) => void): void => {
  if (typeof x === "string") { if (name === "on" || name.endsWith("On")) see(x); }
  else if (x && typeof x === "object" && !("$$typeof" in x)) for (const [k, v] of Object.entries(x)) walk(v, Array.isArray(x) ? name : k, see);
};
const out = Object.entries(outputs).map(([id, o]) => {
  const [width, height] = sizeOf(o);
  if (o.kind === "thumb") return { id, ...o, width, height, faults: designs[o.design ?? ""] ? [] : [`${id}: src/thumbs.ts has no design "${o.design}"`] };
  if (o.kind === "slides") return { id, ...o, width, height, pages: slides[o.slides ?? ""]?.length ?? 0, faults: slides[o.slides ?? ""] ? [] : [`${id}: src/slides.tsx has no set "${o.slides}"`] };
  const t = timeline(id);
  for (const p of t.placed) {
    walk(p.props, "", (cue) => p.c(cue));
    const name = Object.entries(own).find(([, C]) => C === (p.C as unknown))?.[0];
    if (name) for (const m of String(p.C).matchAll(/\bc\(\s*["'`]([^"'`]+)["'`](?:,\s*([-\d.]+))?(?:,\s*(\d))?\s*\)/g)) p.c(m[1], +(m[2] ?? 0), +(m[3] ?? 1));
  }
  return { id, ...o, width, height, faults: t.faults, total: t.total, frames: t.frames, fps: FPS, LEVEL, voices: t.voices, effects: t.effects, music: t.music, captions: t.captions, shots: t.placed.map((p) => ({ i: p.i, line: p.line, at: p.at, from: p.from, to: p.to })) };
});
console.log(JSON.stringify(out));
