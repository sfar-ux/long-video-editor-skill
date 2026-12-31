import React from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import { Fit, FONT, Icon, Letters } from "./kit";
import { contrast, full, readable } from "./look";
import { designs, type Subject } from "./thumbs";

/** All sizes are parts of the short side, so one design fits a wide thumbnail, an upright cover and a post. */
const useSize = () => { const { width: w, height: h } = useVideoConfig(); return { w, h, u: Math.min(w, h) / 1080, tall: h > w * 1.05 }; };
const shade = (hex: string, k: number) => { const n = parseInt(full(hex).slice(1), 16), f = (v: number) => Math.round(Math.max(0, Math.min(255, k < 0 ? v * (1 + k) : v + (255 - v) * k))); return `rgb(${f((n >> 16) & 255)} ${f((n >> 8) & 255)} ${f(n & 255)})`; };

/** A file as it is, or an icon built up in layers until it looks solid. */
const Object3: React.FC<{ s: Subject; size: number }> = ({ s, size }) => {
  const { u } = useSize(), k = size * (s.size ?? 1), c = s.colour ?? "#ffd23d", deep = 26;
  if (s.file) return <Img src={staticFile(`media/${s.file}`)} style={{ width: k * u, height: k * u, objectFit: "contain", rotate: `${s.turn ?? 0}deg`, filter: `drop-shadow(0 ${30 * u}px ${34 * u}px rgb(0 0 0/.45))` }} />;
  return (
    <div style={{ width: k * u, height: k * u, position: "relative", rotate: `${s.turn ?? 0}deg`, filter: `drop-shadow(0 ${34 * u}px ${36 * u}px rgb(0 0 0/.45))` }}>
      <div style={{ position: "absolute", inset: 0, translate: `${deep * 0.5 * u}px ${deep * u}px` }}><Icon n={s.icon ?? "Star"} size={k * u} colour={contrast(c, "#ffffff") < 1.3 ? "#0b0f14" : "#ffffff"} width={4.7} /></div>
      {Array.from({ length: deep }, (_, i) => <div key={i} style={{ position: "absolute", inset: 0, translate: `${(deep - i) * 0.5 * u}px ${(deep - i) * u}px` }}><Icon n={s.icon ?? "Star"} size={k * u} colour={shade(c, -0.55 + (i / deep) * 0.2)} width={3.3} /></div>)}
      <div style={{ position: "absolute", inset: 0 }}><Icon n={s.icon ?? "Star"} size={k * u} colour={c} width={3.3} /></div>
      <div style={{ position: "absolute", inset: 0, translate: `${-3 * u}px ${-5 * u}px` }}><Icon n={s.icon ?? "Star"} size={k * u} colour={shade(c, 0.6)} width={0.9} /></div>
    </div>
  );
};

/** Huge letters with a dark edge, or on a coloured strip. */
const Rows: React.FC<{ rows: { text: string; box?: string; colour?: string }[]; w: number; h: number; size?: number; tag?: string }> = ({ rows, w, h, size = 330, tag }) => {
  const { u } = useSize();
  return (
    <Fit w={w} h={h} grow={1.7}><div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 * u }}>
      {tag ? <div style={{ background: "#e3170a", color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: size * 0.19 * u, borderRadius: 14 * u, padding: `${6 * u}px ${24 * u}px` }}>{tag}</div> : null}
      {rows.map((r, i) => {
        const long = r.text.length > 7 ? 7 / r.text.length : 1, s = size * u * Math.max(0.45, long), c = r.box ? readable(r.box) : (r.colour ?? "#fff"), edge = readable(c);
        return <div key={i} style={{ fontFamily: FONT, fontWeight: 900, fontSize: s, lineHeight: r.box ? 1.05 : 1.1, letterSpacing: "-0.03em", whiteSpace: "nowrap", color: c, background: r.box, borderRadius: 26 * u, padding: r.box ? `${10 * u}px ${44 * u}px ${18 * u}px` : 0, margin: r.box ? `${12 * u}px ${24 * u}px` : 0, rotate: r.box ? "-3deg" : undefined, WebkitTextStroke: r.box ? undefined : `${s * 0.09}px ${edge}`, paintOrder: "stroke fill", boxShadow: r.box ? `0 ${22 * u}px ${40 * u}px rgb(0 0 0/.35)` : undefined, filter: r.box ? undefined : `drop-shadow(0 ${14 * u}px 0 rgb(0 0 0/.35))` }}>{r.text}</div>;
      })}
    </div></Fit>
  );
};

export const Thumb: React.FC<{ design: string }> = ({ design }) => {
  const { w, h, u, tall } = useSize(), d = designs[design];
  if (!d) throw new Error(`src/thumbs.ts has no design "${design}"`);
  // An upright cover is cut to 3:4 in the profile grid, so everything stays in that middle part.
  const inH = tall ? Math.min(h, (w * 4) / 3) : h, top = (h - inH) / 2, pad = 54 * u;
  const text = (ww: number, hh: number, size?: number) => <Rows rows={d.rows} w={ww} h={hh} size={size} tag={d.tag} />;
  const box = (x: number, y: number, ww: number, hh: number, inner: React.ReactNode, z = 1) => <div style={{ position: "absolute", left: x, top: top + y, width: ww, height: hh, display: "flex", alignItems: "center", justifyContent: "center", zIndex: z }}>{inner}</div>;
  const flip = d.mirror, split = d.layout === "versus";
  const body = () => {
    if (d.layout === "versus") return tall ? <>{box(0, inH * 0.02, w, inH * 0.34, d.subject ? <Object3 s={d.subject} size={440} /> : null)}{box(pad, inH * 0.36, w - 2 * pad, inH * 0.28, text(w - 2 * pad, inH * 0.27, 260), 3)}{box(0, inH * 0.64, w, inH * 0.34, d.second ? <Object3 s={d.second} size={440} /> : null)}</> : <>{box(0, 0, w * 0.5, h * 0.66, d.subject ? <Object3 s={d.subject} size={560} /> : null)}{box(w * 0.5, 0, w * 0.5, h * 0.66, d.second ? <Object3 s={d.second} size={560} /> : null)}{box(w * 0.1, h * 0.64, w * 0.8, h * 0.34, text(w * 0.72, h * 0.32, 300), 3)}</>;
    if (d.layout === "number") return <>{box(pad, inH * 0.04, w - 2 * pad, inH * 0.56, <Rows rows={[{ text: d.value ?? "0", colour: d.rows[0]?.box ?? "#ffe14d" }]} w={w - 2 * pad} h={inH * 0.56} size={tall ? 560 : 640} />)}{box(pad, inH * 0.6, w * (tall ? 1 : 0.84) - 2 * pad, inH * 0.36, text(w * (tall ? 0.9 : 0.78), inH * 0.34, 260), 3)}</>;
    if (d.layout === "proof") {
      const pw = tall ? w - 2 * pad : w * 0.6, ph = tall ? inH * 0.56 : h * 0.82, [rx, ry, rr] = d.ring ?? [0.5, 0.5, 0.12];
      const shot = <div style={{ width: pw, height: ph, position: "relative", rotate: "-2deg" }}><div style={{ position: "absolute", inset: 0, borderRadius: 34 * u, overflow: "hidden", border: `${12 * u}px solid #fff`, boxShadow: `0 ${40 * u}px ${70 * u}px rgb(0 0 0/.5)`, background: "#fff" }}>{d.subject?.file ? <Img src={staticFile(`media/${d.subject.file}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}</div><svg width={pw} height={ph} style={{ position: "absolute", inset: 0, overflow: "visible" }}><circle cx={rx * pw} cy={ry * ph} r={rr * pw} fill="none" stroke="#fff" strokeWidth={34 * u} /><circle cx={rx * pw} cy={ry * ph} r={rr * pw} fill="none" stroke="#ff2d20" strokeWidth={22 * u} /></svg></div>;
      return tall ? <>{box(0, inH * 0.4, w, inH * 0.58, shot)}{box(pad, inH * 0.03, w - 2 * pad, inH * 0.36, text(w - 2 * pad, inH * 0.35), 3)}</> : <>{box(flip ? w * 0.38 : w * 0.02, 0, w * 0.6, h, shot)}{box(flip ? pad : w * 0.62, h * 0.08, w * 0.36, h * 0.72, text(w * 0.35, h * 0.72), 3)}</>;
    }
    const face = d.layout === "face", object = d.subject ? <Object3 s={d.subject} size={tall ? (face ? 980 : 700) : face ? 1080 : 800} /> : null;
    return tall ? <>{box(0, face ? inH * 0.3 : inH * 0.42, w, face ? inH * 0.7 : inH * 0.56, object)}{box(pad, inH * 0.03, w - 2 * pad, inH * 0.4, text(w - 2 * pad, inH * 0.39), 3)}</> : <>{box(flip ? w * 0.02 : w * 0.52, 0, w * 0.46, h, object)}{box(flip ? w * 0.5 : pad, h * 0.1, w * 0.5 - pad, flip ? h * 0.72 : h * 0.8, text(w * 0.5 - pad, h * (flip ? 0.72 : 0.8)), 3)}</>;
  };
  const eye = tall ? "50% 60%" : d.layout === "number" ? "50% 40%" : flip ? "27% 50%" : "73% 50%";
  return (
    <Letters><AbsoluteFill style={{ background: d.bg[1], overflow: "hidden" }}>
      {split ? <><AbsoluteFill style={{ background: d.bg[0] }} /><AbsoluteFill style={{ background: d.bg[1], clipPath: tall ? "polygon(0 54%, 100% 46%, 100% 100%, 0 100%)" : "polygon(54% 0, 100% 0, 100% 100%, 46% 100%)" }} /></> : <><AbsoluteFill style={{ background: `radial-gradient(75% 90% at ${eye}, ${d.bg[0]}, ${d.bg[1]})` }} /><AbsoluteFill style={{ background: `repeating-conic-gradient(from 0deg at ${eye}, rgb(255 255 255/.13) 0deg 7deg, transparent 7deg 18deg)`, maskImage: `radial-gradient(75% 90% at ${eye}, #000, transparent)` }} /></>}
      <AbsoluteFill style={{ boxShadow: `inset 0 0 ${220 * u}px rgb(0 0 0/.35)` }} />
      {body()}
    </AbsoluteFill></Letters>
  );
};
