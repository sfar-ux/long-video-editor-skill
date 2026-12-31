import { Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import { FPS, type ShotProps } from "./edit";
import { Badge, Card, go, Icon, type IconName, lin, MONO, Pop, pop, Scene, soft, type, useGround, usePage, useT, Words } from "./kit";
import { L, readable } from "./look";

/** Every scene can have its own ground (`bg`). Props called `on` or ending in `On` are spoken phrases (or seconds) that a part waits for. */
type On = string | number;
type Base = ShotProps & { bg?: string };
type S<P = object> = React.FC<P & Base>;
const ground = (p: Base) => p.bg ?? L.grounds[p.i % L.grounds.length];
const Row: React.FC<{ gap?: number; col?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ gap = 40, col, style, children }) => { const { u } = usePage(); return <div style={{ display: "flex", flexDirection: col ? "column" : "row", alignItems: "center", justifyContent: "center", gap: gap * u, ...style }}>{children}</div>; };
const Small: React.FC<{ at?: number; size?: number; children: React.ReactNode }> = ({ at = 0, size = 54, children }) => { const t = useT(), { u, inW } = usePage(); return <div style={{ ...type(size * u, 600), opacity: 0.86 * go(t, at), maxWidth: inW, textAlign: "center", textWrap: "balance" }}>{children}</div>; };
const Source: React.FC<{ text?: string }> = ({ text }) => { const { u } = usePage(); return text ? <div style={{ ...type(32 * u, 500), opacity: 0.75, marginTop: 26 * u }}>{text}</div> : null; };

/** A headline, with a small line above, one below and an icon if wanted. */
export const Title: S<{ text: string; mark?: string; kicker?: string; sub?: string; icon?: IconName; on?: On; subOn?: On }> = (p) => {
  const at = p.c(p.on);
  return <Scene d={p.d} bg={ground(p)}><Row col gap={36}>{p.icon ? <Pop at={Math.max(0, at - 0.1)}><Badge n={p.icon} size={220} /></Pop> : null}{p.kicker ? <Small>{p.kicker}</Small> : null}<Words text={p.text} mark={p.mark} at={at} size={150} />{p.sub ? <Small at={p.subOn === undefined ? at + 0.35 : p.c(p.subOn)}>{p.sub}</Small> : null}</Row></Scene>;
};

/** One number that counts up and lands on its word. */
export const BigNumber: S<{ value: number; before?: string; after?: string; from?: number; decimals?: number; text?: string; on: On; source?: string }> = (p) => {
  const t = useT(), { u } = usePage(), at = p.c(p.on), start = Math.max(0, at - 0.7), v = soft(t, start, Math.max(0.15, at - start), p.from ?? 0, p.value), n = v.toLocaleString("en-IN", { minimumFractionDigits: p.decimals ?? 0, maximumFractionDigits: p.decimals ?? 0 });
  return <Scene d={p.d} bg={ground(p)} hit={[at]}><Accent>{(accent) => <div style={{ ...type(360 * u, 800), color: accent, scale: String(0.9 + 0.1 * pop(t, at)), fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{p.before}{n}{p.after}</div>}</Accent>{p.text ? <Small size={62} at={at}>{p.text}</Small> : null}<Source text={p.source} /></Scene>;
};
const Accent: React.FC<{ children: (accent: string) => React.ReactNode }> = ({ children }) => <>{children(useGround().accent)}</>;

/** Up to six cards, each on its word. `numbered` makes them steps. */
export const Points: S<{ title?: string; numbered?: boolean; items: { text: string; icon?: IconName; colour?: string; bad?: boolean; good?: boolean; on: On }[] }> = (p) => {
  const { u, upright, inW } = usePage(), n = p.items.length, cols = upright ? 1 : n <= 3 ? n : n === 4 ? 2 : 3;
  return (
    <Scene d={p.d} bg={ground(p)}>
      {p.title ? <div style={{ marginBottom: 46 * u }}><Words text={p.title} size={88} /></div> : null}
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${Math.min(inW / cols - 30 * u, (upright ? 860 : 560) * u)}px)`, gap: 30 * u }}>
        {p.items.map((x, i) => (
          <Pop key={i} at={p.c(x.on)} from={[0, 90]} style={{ height: "100%" }}>
            <Card style={{ height: "100%", boxSizing: "border-box", display: "flex", flexDirection: upright || cols === 2 ? "row" : "column", alignItems: "center", gap: 26 * u, textAlign: upright || cols === 2 ? "left" : "center" }}>
              {p.numbered ? <div style={{ ...type(84 * u, 800), color: L.accents[0], minWidth: 70 * u, textAlign: "center" }}>{i + 1}</div> : x.icon || x.bad || x.good ? <Badge n={x.icon ?? (x.bad ? "X" : "Check")} size={upright ? 120 : 150} bg={x.colour ?? (x.bad ? L.bad : x.good ? L.good : L.accents[i % 3])} /> : null}
              <div style={type((upright ? 54 : 58) * u, 700)}>{x.text}</div>
            </Card>
          </Pop>
        ))}
      </div>
    </Scene>
  );
};

type Side = { title: string; text?: string; icon?: IconName; on: On };
/** Two sides against each other; the winner may be marked at the end. */
export const Versus: S<{ left: Side; right: Side; word?: string; winner?: "left" | "right"; winnerOn?: On }> = (p) => {
  const t = useT(), { u, upright } = usePage(), won = p.winner ? p.c(p.winnerOn ?? p.d * 0.7) : Infinity;
  const other = (c: string) => (c === ground(p) ? L.card : c); // A card never has the colour of the ground.
  const side = (s: Side, name: "left" | "right", bg: string) => (
    <Pop at={p.c(s.on)} from={upright ? [0, name === "left" ? -160 : 160] : [name === "left" ? -260 : 260, 0]}>
      <Card bg={bg} style={{ width: (upright ? 780 : 660) * u, minHeight: (upright ? 330 : 520) * u, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24 * u, textAlign: "center", opacity: p.winner && p.winner !== name ? 1 - 0.6 * go(t, won) : 1, outline: p.winner === name && t > won ? `${10 * u}px solid ${L.good}` : undefined }}>
        {s.icon ? <Icon n={s.icon} size={150 * u} /> : null}<div style={type(72 * u, 800)}>{s.title}</div>{s.text ? <div style={type(40 * u, 600)}>{s.text}</div> : null}
      </Card>
    </Pop>
  );
  return <Scene d={p.d} bg={ground(p)}><Row col={upright} gap={upright ? -34 : -30}>{side(p.left, "left", other(L.accents[0]))}<div style={{ zIndex: 2, scale: String(pop(t, 0.25)) }}><div style={{ ...type(54 * u, 800), background: L.ink, color: readable(L.ink), borderRadius: 999, width: 130 * u, height: 130 * u, display: "flex", alignItems: "center", justifyContent: "center" }}>{p.word ?? "VS"}</div></div>{side(p.right, "right", other(L.accents[1]))}</Row></Scene>;
};

/** Somebody's exact words, with who said them and where. */
export const Quote: S<{ text: string; who?: string; source?: string; mark?: string; on?: On }> = (p) => {
  const t = useT(), { u, upright, inW } = usePage(), at = p.c(p.on), marks = (p.mark ?? "").split(" ").filter(Boolean), night = readable(L.card) === "#ffffff";
  return <Scene d={p.d} bg={ground(p)}><Pop at={0} from={[0, 120]}><Card style={{ width: Math.min(inW, (upright ? 900 : 1300) * u), boxSizing: "border-box", padding: `${70 * u}px ${80 * u}px` }}><Icon n="Quote" size={90 * u} colour={L.accents[0]} /><div style={{ ...type((p.text.length > 110 ? 50 : 66) * u, 700), lineHeight: 1.32, marginTop: 20 * u }}>{p.text.split(" ").map((w, i) => { const hot = marks.includes(w.replace(/[.,!?।:"“”]/g, "")); return <React.Fragment key={i}><span style={hot && night ? { color: t > at ? L.accents[0] : undefined } : hot ? { backgroundImage: `linear-gradient(${L.accents[1]}, ${L.accents[1]})`, backgroundRepeat: "no-repeat", backgroundPosition: "0 88%", backgroundSize: `${100 * go(t, at, 0.5)}% 45%` } : undefined}>{w}</span>{" "}</React.Fragment>; })}</div>{p.who ? <div style={{ ...type(40 * u, 600), marginTop: 34 * u, opacity: 0.8 }}>{p.who}</div> : null}<Source text={p.source} /></Card></Pop></Scene>;
};

/** Values side by side; the bars keep their true proportions from zero. */
export const Bars: S<{ title?: string; unit?: string; items: { name: string; value: number; hot?: boolean; on: On }[]; source?: string }> = (p) => {
  const t = useT(), { u, upright, inW } = usePage(), most = Math.max(...p.items.map((x) => x.value)), wide = Math.min(inW, (upright ? 880 : 1500) * u), name = wide * 0.27;
  return (
    <Scene d={p.d} bg={ground(p)}>
      {p.title ? <div style={{ marginBottom: 50 * u }}><Words text={p.title} size={80} /></div> : null}
      <Accent>{(accent) => <div style={{ width: wide, display: "flex", flexDirection: "column", gap: 28 * u }}>{p.items.map((x, i) => { const g = go(t, p.c(x.on), 0.8); return <div key={i} style={{ display: "flex", alignItems: "center", gap: 24 * u }}><div style={{ ...type(42 * u, 600), width: name, textAlign: "right", flex: "none" }}>{x.name}</div><div style={{ width: Math.max(6 * u, (wide - name - 230 * u) * (x.value / most) * g), height: 76 * u, borderRadius: 14 * u, background: x.hot ? accent : `color-mix(in srgb, ${accent} 45%, transparent)`, flex: "none" }} /><div style={{ ...type(46 * u, 800), opacity: g, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>{x.value.toLocaleString("en-IN")}{p.unit}</div></div>; })}</div>}</Accent>
      <Source text={p.source} />
    </Scene>
  );
};

/** A line that draws itself; `marks` puts words on single points (by their number, from 0). */
export const Line: S<{ title?: string; points: number[]; labels?: [string, string]; unit?: string; on?: On; marks?: { point: number; text: string; on: On }[]; source?: string }> = (p) => {
  const t = useT(), { u, upright, inW } = usePage(), w = Math.min(inW, (upright ? 860 : 1500) * u), h = (upright ? 620 : 560) * u, low = Math.min(0, ...p.points), high = Math.max(...p.points), at = p.c(p.on);
  const xy = p.points.map((v, i) => [(i / (p.points.length - 1)) * w, h - ((v - low) / (high - low || 1)) * h * 0.86 - h * 0.02]);
  return (
    <Scene d={p.d} bg={ground(p)}>
      {p.title ? <div style={{ marginBottom: 90 * u }}><Words text={p.title} size={80} /></div> : null}
      <Accent>{(accent) => <div style={{ position: "relative", width: w }}><svg width={w} height={h} style={{ overflow: "visible", display: "block" }}><path d={`M0 ${h}H${w}`} stroke="currentColor" strokeOpacity=".35" strokeWidth={3 * u} /><path d={`M${xy.map((q) => q.join(" ")).join("L")}`} pathLength={1} strokeDasharray={`${lin(t, at, Math.min(1.6, p.d * 0.6))} 2`} fill="none" stroke={accent} strokeWidth={11 * u} strokeLinejoin="round" strokeLinecap="round" /></svg>
        {(p.marks ?? []).map((m, i) => { const [x, y] = xy[m.point], k = pop(t, p.c(m.on)); return <React.Fragment key={i}><div style={{ position: "absolute", left: x - 15 * u, top: y - 15 * u, width: 30 * u, height: 30 * u, borderRadius: 99, background: accent, scale: String(k) }} /><div style={{ position: "absolute", left: Math.min(Math.max(x, 130 * u), w - 130 * u), top: y - 100 * u, background: ground(p), borderRadius: 14 * u, padding: `0 ${12 * u}px`, translate: "-50% 0", ...type(42 * u, 800), whiteSpace: "nowrap", opacity: Math.min(1, k) }}>{m.text}</div></React.Fragment>; })}
        {p.labels ? <div style={{ display: "flex", justifyContent: "space-between", marginTop: 18 * u, ...type(34 * u, 600) }}><span>{p.labels[0]}</span><span>{p.labels[1]}</span></div> : null}</div>}</Accent>
      <Source text={p.source} />
    </Scene>
  );
};

/** Dates or steps along a line, each on its word. */
export const Timeline: S<{ title?: string; items: { when: string; text: string; on: On }[] }> = (p) => {
  const t = useT(), { u, upright, inW } = usePage(), n = p.items.length, each = upright ? 0 : Math.min(420 * u, inW / n);
  return (
    <Scene d={p.d} bg={ground(p)}>
      {p.title ? <div style={{ marginBottom: 70 * u }}><Words text={p.title} size={84} /></div> : null}
      <Accent>{(accent) => <div style={{ display: "flex", flexDirection: upright ? "column" : "row", position: "relative" }}>
        {p.items.map((x, i) => { const at = p.c(x.on), g = go(t, at); return (
          <div key={i} style={{ width: upright ? 820 * u : each, display: "flex", flexDirection: upright ? "row" : "column", alignItems: "center", gap: 24 * u, position: "relative", padding: upright ? `${22 * u}px 0` : 0 }}>
            {i ? <div style={upright ? { position: "absolute", left: 22 * u, width: 8 * u, bottom: "50%", height: `${100 * g}%`, background: accent } : { position: "absolute", top: 22 * u, height: 8 * u, right: "50%", width: `${100 * g}%`, background: accent }} /> : null}
            <div style={{ width: 52 * u, height: 52 * u, borderRadius: 99, background: accent, border: `${9 * u}px solid ${ground(p)}`, boxSizing: "border-box", scale: String(1.15 * pop(t, at)), flex: "none", zIndex: 1 }} />
            <div style={{ opacity: g, textAlign: upright ? "left" : "center", padding: `0 ${12 * u}px` }}><div style={type(52 * u, 800)}>{x.when}</div><div style={{ ...type(42 * u, 600), opacity: 0.85 }}>{x.text}</div></div>
          </div>); })}
      </div>}</Accent>
    </Scene>
  );
};

/** A picture or clip from public/media over the whole page or in a frame. Name its source on screen where it is not yours.
 *  `talk`: the clip is the person who speaks this line; it then runs exactly with the voice, also when other shots come between. */
export const Footage: S<{ file: string; start?: number; talk?: boolean; frame?: boolean; text?: string; on?: On; credit?: string; focus?: string }> = (p) => {
  const t = useT(), { u, inW, inH, upright, safe } = usePage(), k = p.talk ? 1 : 1 + 0.07 * lin(t, 0, p.d), film = /\.(mp4|webm|mov)$/i.test(p.file), style: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", objectPosition: p.focus ?? "50% 40%", scale: String(k) };
  const media = film ? <Sequence layout="none" from={p.talk ? Math.max(0, Math.round(-p.since * FPS)) : 0}><Video src={staticFile(`media/${p.file}`)} trimBefore={Math.max(0, Math.round(((p.start ?? 0) + (p.talk ? p.since : 0)) * FPS))} muted objectFit="cover" style={{ width: "100%", height: "100%", scale: String(k), objectPosition: p.focus ?? "50% 40%" }} /></Sequence> : <Img src={staticFile(`media/${p.file}`)} style={style} />;
  const words = p.text ? <Pop at={p.c(p.on)}><div style={{ ...type(70 * u, 800), background: L.accents[1], color: readable(L.accents[1]), padding: `${14 * u}px ${34 * u}px`, borderRadius: 16 * u, maxWidth: inW, textAlign: "center", textWrap: "balance" }}>{p.text}</div></Pop> : null;
  const credit = p.credit ? <div style={{ position: "absolute", right: 24 * u, top: 20 * u, ...type(26 * u, 500), color: "#fff", textShadow: "0 1px 6px #000" }}>{p.credit}</div> : null;
  if (p.frame) return <Scene d={p.d} bg={ground(p)}><Row col gap={-34}><Pop at={0} from={[0, 140]}><div style={{ position: "relative", width: upright ? inW : inW * 0.72, height: upright ? inW * 0.72 : inH * 0.82, borderRadius: L.radius * u, overflow: "hidden", boxShadow: "0 40px 80px -30px rgb(0 0 0/.6)" }}>{media}{credit}</div></Pop><div style={{ zIndex: 2 }}>{words}</div></Row></Scene>;
  return <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>{media}{words ? <><AbsoluteFill style={{ background: "linear-gradient(transparent 45%, rgb(0 0 0/.6))" }} /><div style={{ position: "absolute", left: safe.left, right: safe.right, bottom: safe.bottom + 80 * u, display: "flex", justifyContent: "center" }}>{words}</div></> : null}{credit}</AbsoluteFill>;
};

/** A laptop or phone, showing a picture from public/media or lines that are typed. */
export const Device: S<{ kind?: "laptop" | "phone"; file?: string; lines?: { text: string; on: On; bad?: boolean }[]; text?: string; on?: On }> = (p) => {
  const t = useT(), { u, upright } = usePage(), phone = p.kind === "phone", w = (phone ? 400 : upright ? 860 : 980) * u, h = (phone ? 760 : upright ? 560 : 600) * u;
  return (
    <Scene d={p.d} bg={ground(p)}><Row col={upright} gap={60}>
      <Pop at={0} from={[0, 160]}><div style={{ width: w, background: "#14181f", borderRadius: (phone ? 60 : 26) * u, padding: (phone ? 18 : 20) * u, boxShadow: "0 50px 90px -40px rgb(0 0 0/.6)" }}><div style={{ height: h, borderRadius: (phone ? 44 : 10) * u, overflow: "hidden", background: L.card, color: readable(L.card), position: "relative" }}>{p.file ? <Img src={staticFile(`media/${p.file}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0" }} /> : <div style={{ padding: 36 * u, display: "flex", flexDirection: "column", gap: 22 * u }}>{(p.lines ?? []).map((x, i) => { const at = p.c(x.on), n = Math.round(lin(t, at, Math.min(0.9, x.text.length * 0.03)) * x.text.length); return <div key={i} style={{ fontFamily: MONO, fontWeight: 500, fontSize: (phone ? 38 : 40) * u, lineHeight: 1.4, color: x.bad ? L.bad : undefined }}><span>{x.text.slice(0, n)}</span><span style={{ opacity: 0 }}>{x.text.slice(n)}</span></div>; })}</div>}</div></div>{phone ? null : <div style={{ width: w * 1.16, marginLeft: -w * 0.06, height: 26 * u, background: "#3a3f4a", borderRadius: `${4 * u}px ${4 * u}px ${24 * u}px ${24 * u}px` }} />}</Pop>
      {p.text ? <Words text={p.text} at={p.c(p.on)} size={92} max={(upright ? 860 : phone ? 900 : 560) * u} align={upright ? "center" : "left"} /> : null}
    </Row></Scene>
  );
};

/** The answer as a stamp: `good`, or else in the colour for what is wrong. */
export const Verdict: S<{ text: string; good?: boolean; about?: string; on: On }> = (p) => {
  const t = useT(), { u } = usePage(), at = p.c(p.on), q = lin(t, at, 0.9), e = 1 - (1 - q) ** 3, bg = p.good ? L.good : L.bad;
  return (
    <Scene d={p.d} bg={ground(p)} hit={[at]}><Row col gap={56}>
      {p.about ? <Words text={p.about} size={100} /> : null}
      <div style={{ position: "relative" }}>
        {q > 0 && q < 1 ? Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, far = (330 + ((i * 37) % 10) * 28) * u; return <i key={i} style={{ position: "absolute", left: "50%", top: "50%", width: 28 * u, height: (i % 2 ? 28 : 14) * u, borderRadius: i % 3 ? 6 : 30, background: [...L.accents, "#fff"][i % 4], opacity: 1 - q ** 3, transform: `translate(${Math.cos(a) * far * 1.5 * e}px, ${Math.sin(a) * far * e + 160 * u * q * q}px) rotate(${i * 40 + e * 300}deg)` }} />; }) : null}
        <div style={{ ...type(180 * u, 800), position: "relative", background: bg, color: readable(bg), borderRadius: 999, margin: `0 ${20 * u}px`, padding: `${34 * u}px ${90 * u}px`, whiteSpace: "nowrap", opacity: lin(t, at, 0.05), rotate: "-4deg", scale: String(0.3 + 0.7 * pop(t, at)) }}>{p.text}</div>
      </div>
    </Row></Scene>
  );
};

/** One large icon that does the talking, with a few words. */
export const Thing: S<{ icon: IconName; text?: string; mark?: string; bad?: boolean; on?: On }> = (p) => {
  const t = useT(), { u, upright } = usePage(), at = p.c(p.on);
  return <Scene d={p.d} bg={ground(p)} hit={p.bad ? [at] : []}><Row col={upright} gap={80}><div style={{ rotate: `${Math.sin(t * 2) * 3}deg`, translate: `0 ${Math.sin(t * 1.6) * 12 * u}px`, scale: String(0.6 + 0.4 * pop(t, 0)) }}><Badge n={p.icon} size={430} bg={p.bad ? L.bad : undefined} /></div>{p.text ? <Words text={p.text} mark={p.mark} at={at} size={120} max={(upright ? 880 : 1000) * u} align={upright ? "center" : "left"} /> : null}</Row></Scene>;
};

/** The last picture: the channel's name and what to do next. */
export const End: S<{ text: string; channel: string; icon?: IconName; on?: On }> = (p) => {
  const { u } = usePage();
  return <Scene d={p.d} bg={p.bg ?? L.dark}><Row col gap={50}><Pop at={0.05}><Badge n={p.icon ?? "Play"} size={200} bg={L.accents[1]} /></Pop><Words text={p.channel} at={0.1} size={140} /><Pop at={p.c(p.on)}><div style={{ ...type(54 * u, 700), background: L.accents[1], color: readable(L.accents[1]), borderRadius: 99, padding: `${22 * u}px ${54 * u}px` }}>{p.text}</div></Pop></Row></Scene>;
};
