import { icons } from "lucide-react";
import React from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import video from "../video.json";
import { accentOn, L, readable } from "./look";

const fonts = (video as { fonts?: [string, string][] }).fonts ?? [];
const files: [string, string][] = [["Geist", "geist-sans.woff2"], ["GeistM", "geist-mono.woff2"], ["Anek", "AnekDevanagari.ttf"], ...fonts];
const loaded = typeof document === "undefined" ? Promise.resolve() : Promise.all(files.map(([family, file]) => new FontFace(family, `url(${staticFile(`fonts/${file}`)})`, { weight: "100 900" }).load().then((f) => document.fonts.add(f)))).then(() => undefined);
/** Shows its children once all letters are loaded, so that measuring them is right from the first frame. */
export const Letters: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = React.useState(false), [wait] = React.useState(() => delayRender("letters"));
  React.useEffect(() => { loaded.then(() => { setReady(true); continueRender(wait); }).catch(cancelRender); }, [wait]);
  return ready ? <>{children}</> : null;
};
/** Own letters named in video.json come first, then the two that are included. */
export const FONT = [...fonts.map(([f]) => f), "Geist", "Anek", "sans-serif"].join(", ");
export const MONO = "GeistM, Anek, monospace";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** Seconds since the shot began. */
export const useT = () => useCurrentFrame() / useVideoConfig().fps;
/** 0 to 1 from `at`: quick at first, soft at the end. */
export const go = (t: number, at: number, d = 0.5) => interpolate(t, [at, at + d], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
export const lin = (t: number, at: number, d: number, a = 0, b = 1) => interpolate(t, [at, at + d], [a, b], clamp);
export const soft = (t: number, at: number, d: number, a = 0, b = 1) => interpolate(t, [at, at + d], [a, b], { ...clamp, easing: Easing.inOut(Easing.cubic) });
/** Lands with a small overshoot. */
export const pop = (t: number, at: number) => { const x = t - at; return x <= 0 ? 0 : 1 - Math.exp(-x * 10) * Math.cos(x * 15); };
export const shake = (t: number, at: number, size = 10) => { const x = t - at; return x < 0 || x > 0.5 ? 0 : Math.sin(x * 70) * size * (1 - x * 2) ** 2; };

/** The page: its shape, the unit that sizes grow with, and the part that phones do not cover with buttons. */
export const usePage = () => {
  const { width: w, height: h } = useVideoConfig(), tall = h > w * 1.5, upright = h > w * 1.1, u = Math.min(w, h) / 1080;
  const safe = tall ? { left: 70 * u, right: 130 * u, top: 230 * u, bottom: 470 * u } : upright || w === h ? { left: 70 * u, right: 70 * u, top: 80 * u, bottom: 170 * u } : { left: 110 * u, right: 110 * u, top: 80 * u, bottom: 150 * u };
  return { w, h, u, tall, upright, safe, inW: w - safe.left - safe.right, inH: h - safe.top - safe.bottom };
};

/** Keeps its content inside a box: too large is drawn smaller, never cut; small content may grow by `grow`. */
export const Fit: React.FC<{ w: number; h: number; grow?: number; children: React.ReactNode }> = ({ w, h, grow = 1, children }) => {
  const ref = React.useRef<HTMLDivElement>(null), [k, setK] = React.useState(1);
  React.useLayoutEffect(() => { const e = ref.current; if (e) { const n = Math.min(grow, w / e.offsetWidth, h / e.offsetHeight); if (Math.abs(n - k) > 0.002) setK(n); } });
  return <div style={{ width: w, height: h, display: "flex", alignItems: "center", justifyContent: "center" }}><div ref={ref} style={{ flex: "none", width: "max-content", scale: String(k), display: "flex", flexDirection: "column", alignItems: "center" }}>{children}</div></div>;
};

const Ground = React.createContext({ bg: L.paper, ink: L.ink, accent: L.accents[0] });
export const useGround = () => React.useContext(Ground);

/** Large quiet shapes behind the content; they move slowly so that no picture stands still. */
const Shapes: React.FC<{ bg: string }> = ({ bg }) => {
  const t = useT(), { w, h, u } = usePage(), dark = readable(bg) === "#ffffff", soft1 = dark ? "rgb(255 255 255/.07)" : bg === L.accents[1] ? "rgb(255 255 255/.55)" : `${L.accents[1]}66`;
  if (L.shapes === "glow") return <AbsoluteFill style={{ background: `radial-gradient(${60 + Math.sin(t) * 3}% 55% at ${30 + t * 1.5}% 20%, ${L.accents[0]}30, transparent 70%), radial-gradient(60% 60% at 90% 100%, ${L.accents[1]}1f, transparent 70%)` }} />;
  if (L.shapes === "grid") return <AbsoluteFill style={{ backgroundImage: `linear-gradient(${L.accents[2]}22 2px, transparent 2px), linear-gradient(90deg, ${L.accents[2]}22 2px, transparent 2px)`, backgroundSize: `${90 * u}px ${90 * u}px`, backgroundPosition: `${t * 12}px ${t * 8}px`, maskImage: "radial-gradient(80% 80% at 50% 50%, transparent 25%, #000)" }} />;
  if (L.shapes === "dots") return <AbsoluteFill style={{ backgroundImage: `radial-gradient(${dark ? "rgb(255 255 255/.12)" : "rgb(0 0 0/.12)"} ${3 * u}px, transparent ${3.5 * u}px)`, backgroundSize: `${34 * u}px ${34 * u}px`, backgroundPosition: `${t * 6}px 0`, maskImage: "linear-gradient(120deg, #000, transparent 35%, transparent 65%, #000)" }} />;
  const ring = (x: number, y: number, size: number, k: number) => <circle cx={x} cy={y + Math.sin(t * 0.9 + k) * 12 * u} r={size * u * (0.7 + 0.3 * go(t, 0, 0.8))} fill="none" stroke={soft1} strokeWidth={105 * u} />;
  return <svg width={w} height={h} style={{ position: "absolute" }}>{ring(w * 0.02, h * 0.03, 300, 0)}{ring(w * 0.99, h * 0.98, 320, 2)}</svg>;
};

/** One full picture: ground, shapes, then the content in the safe part, under a slow camera. */
export const Scene: React.FC<{ d: number; bg?: string; hit?: number[]; full?: React.ReactNode; children?: React.ReactNode }> = ({ d, bg = L.paper, hit = [], full, children }) => {
  const t = useT(), { safe, inW, inH } = usePage(), ink = readable(bg) === "#ffffff" ? (readable(L.ink) === "#0b0f14" ? L.ink : "#ffffff") : readable(L.ink) === "#ffffff" ? L.ink : "#0b0f14";
  const k = hit.reduce((n, at) => n + shake(t, at), 0);
  return (
    <Ground.Provider value={{ bg, ink, accent: accentOn(bg) }}>
      <AbsoluteFill style={{ background: bg, color: ink, overflow: "hidden", fontFamily: FONT }}>
        <Shapes bg={bg} />
        {full}
        <AbsoluteFill style={{ scale: String(interpolate(t, [0, Math.max(d, 0.1)], [1, 1.03])), translate: `${k}px ${k * 0.6}px` }}>
          <div style={{ position: "absolute", left: safe.left, top: safe.top }}><Fit w={inW} h={inH} grow={1.35}>{children}</Fit></div>
        </AbsoluteFill>
      </AbsoluteFill>
    </Ground.Provider>
  );
};

export const type = (size: number, weight = 700): React.CSSProperties => ({ fontFamily: FONT, fontSize: size, fontWeight: weight, lineHeight: 1.12, letterSpacing: weight >= 700 ? "-0.035em" : "-0.015em" });

/** Words rise one after another; `mark` words take the accent. Long text gets smaller letters and breaks evenly. */
export const Words: React.FC<{ text: string; at?: number; size?: number; mark?: string; max?: number; align?: "center" | "left"; colour?: string }> = ({ text, at = 0, size = 130, mark = "", max, align = "center", colour }) => {
  const t = useT(), { u, inW } = usePage(), { accent } = useGround(), marks = mark.split(" ").filter(Boolean), s = size * u * (text.length > 60 ? 0.62 : text.length > 32 ? 0.78 : 1);
  return (
    <div style={{ ...type(s, 800), maxWidth: max ?? inW, textAlign: align, textWrap: "balance", color: colour }}>
      {text.split(" ").map((w, i) => { const p = go(t, at + i * 0.06, 0.45); return <React.Fragment key={i}><span style={{ display: "inline-block", opacity: Math.min(1, p * 2), translate: `0 ${(1 - p) * 0.55}em`, color: marks.includes(w.replace(/[.,!?।:]/g, "")) || marks.includes(w) ? accent : undefined }}>{w}</span>{" "}</React.Fragment>; })}
    </div>
  );
};

/** Appears at `at` with a bounce. It keeps its place before that, so nothing jumps. */
export const Pop: React.FC<{ at: number; r?: number; from?: [number, number]; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, r = 0, from, style, children }) => {
  const t = useT(), { u } = usePage(), p = pop(t, at), g = go(t, at);
  return <div style={{ opacity: lin(t, at, 0.08), rotate: `${r + (1 - p) * (from ? 0 : 5)}deg`, scale: String(from ? 1 : 0.5 + 0.5 * p), translate: from ? `${from[0] * u * (1 - g)}px ${from[1] * u * (1 - g)}px` : undefined, ...style }}>{children}</div>;
};

export const Card: React.FC<{ bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ bg = L.card, style, children }) => {
  const { u } = usePage();
  return <div style={{ background: bg, color: readable(bg), borderRadius: L.radius * u, padding: `${34 * u}px ${44 * u}px`, boxShadow: `0 ${34 * u}px ${70 * u}px ${-30 * u}px rgb(0 0 0/.45)`, ...style }}>{children}</div>;
};

export type IconName = keyof typeof icons;
/** Any of 2,200 lucide icons by name. Find one with: node tools/icon.mjs shield */
export const Icon: React.FC<{ n: IconName; size: number; colour?: string; width?: number }> = ({ n, size, colour = "currentColor", width = 2.2 }) => { const I = icons[n]; return I ? <I size={size} color={colour} strokeWidth={width} /> : null; };
/** An icon on a coloured tile. */
export const Badge: React.FC<{ n: IconName; size?: number; bg?: string }> = ({ n, size = 120, bg }) => {
  const { u } = usePage(), { accent } = useGround(), b = bg ?? accent;
  return <div style={{ flex: "none", width: size * u, height: size * u, borderRadius: size * u * 0.26, background: b, color: readable(b), display: "flex", alignItems: "center", justifyContent: "center" }}><Icon n={n} size={size * u * 0.56} /></div>;
};

/** How pictures change: a rising sheet, an opening circle, or a card from the side. */
export const Cut: React.FC<{ kind: number; children: React.ReactNode }> = ({ kind, children }) => {
  const { width, height } = useVideoConfig(), t = useT(), p = interpolate(t, [0, 0.4], [0, 1], { ...clamp, easing: Easing.bezier(0.76, 0, 0.24, 1) }), q = 1 - p;
  if (kind === 0 || t > 0.42) return <AbsoluteFill>{children}</AbsoluteFill>;
  if (kind % 3 === 1) return <AbsoluteFill style={{ clipPath: `circle(${p * Math.hypot(width, height) * 0.55}px at 50% 50%)` }}>{children}</AbsoluteFill>;
  if (kind % 3 === 2) return <AbsoluteFill style={{ translate: `${q * (width + 80)}px 0`, overflow: "hidden", borderRadius: `${q * 22}% 0 0 ${q * 22}% / ${q * 50}% 0 0 ${q * 50}%` }}>{children}</AbsoluteFill>;
  return <AbsoluteFill style={{ translate: `0 ${q * (height + 120)}px`, overflow: "hidden", borderRadius: `${q * 50}% ${q * 50}% 0 0 / ${q * 22}% ${q * 22}% 0 0` }}>{children}</AbsoluteFill>;
};
