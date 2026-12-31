import video from "../video.json";

/** A look: the grounds that scenes take in turn, the ink, the accents, and one colour kept for what is wrong. */
export type Look = { grounds: string[]; dark: string; ink: string; paper: string; card: string; accents: [string, string, string]; bad: string; good: string; shapes: "rings" | "grid" | "dots" | "glow"; radius: number };

export const looks: Record<string, Look> = {
  /** Bright and flat, like a phone ad. Tech, apps, explainers, how-to. */
  bright: { grounds: ["#f8faf5", "#e3effc", "#c8ff6b", "#f8faf5", "#dadbf9", "#ffe2c0"], dark: "#1b3fb0", ink: "#0b0f14", paper: "#f8faf5", card: "#ffffff", accents: ["#0a5fc0", "#c8ff6b", "#f4a64a"], bad: "#e03423", good: "#0b8a4a", shapes: "rings", radius: 40 },
  /** Near-black with one warm light. Crime, history, mystery, war, investigations. */
  dark: { grounds: ["#101216", "#16191f", "#101216", "#1d1a16"], dark: "#08090b", ink: "#f4f1ea", paper: "#16191f", card: "#22262e", accents: ["#ffc23d", "#ff8a3d", "#8fb8ff"], bad: "#ff5a48", good: "#58d08a", shapes: "glow", radius: 18 },
  /** Paper and ink. Education, history, books, essays, news. */
  paper: { grounds: ["#f3ecdd", "#e9dfca", "#f3ecdd", "#dfe5dc"], dark: "#22313a", ink: "#1d1a16", paper: "#f3ecdd", card: "#fffaf0", accents: ["#b5432a", "#e2b23c", "#2f6b6b"], bad: "#b5281a", good: "#2c6e49", shapes: "dots", radius: 10 },
  /** Dark blue with clear lines. Finance, business, data, science. */
  data: { grounds: ["#0c1626", "#101f36", "#0c1626", "#0f2a33"], dark: "#070d18", ink: "#eef4ff", paper: "#101f36", card: "#182b48", accents: ["#4fd1c5", "#ffd166", "#7aa7ff"], bad: "#ff6b6b", good: "#4ade80", shapes: "grid", radius: 22 },
  /** Soft and warm. Health, food, family, travel, lifestyle. */
  warm: { grounds: ["#fff6ec", "#ffe3d1", "#fff6ec", "#dff0e4", "#ffeab8"], dark: "#6a2d3c", ink: "#35202a", paper: "#fff6ec", card: "#ffffff", accents: ["#d9483b", "#f5b53d", "#3f8f6b"], bad: "#c62f2f", good: "#2f7d57", shapes: "rings", radius: 48 },
};

/** The chosen look; single colours can be changed in video.json under "colours". */
export const L: Look = { ...(looks[video.look] ?? looks.bright), ...(video as { colours?: Partial<Look> }).colours };

/** #fff as #ffffff. */
export const full = (hex: string) => (hex.length === 4 ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}` : hex);
/** Black or white, whichever is easier to read on a colour. */
const light = (hex: string) => { const n = parseInt(full(hex).slice(1), 16), f = (v: number) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f((n >> 16) & 255) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255); };
export const contrast = (a: string, b: string) => { const x = light(a), y = light(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const readable = (on: string) => (contrast(on, "#0b0f14") >= contrast(on, "#ffffff") ? "#0b0f14" : "#ffffff");
/** The accent that stands out most on a ground, first choice first. */
export const accentOn = (ground: string) => L.accents.find((a) => contrast(a, ground) >= 4) ?? readable(ground);
