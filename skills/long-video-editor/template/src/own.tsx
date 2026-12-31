import React from "react";
import type { ShotProps } from "./edit";
import { go, Scene, soft, usePage, useT, Words } from "./kit";
import { L } from "./look";

/** Scenes drawn for this video only. An example: white light meets the air; red goes through, blue scatters.
 *  c("words") gives the second at which they are spoken in this shot. */
export const Scatter: React.FC<ShotProps & { text: string }> = ({ c, d, text }) => {
  const t = useT(), { u, upright } = usePage(), red = c("Red light"), blue = c("Blue light"), w = (upright ? 860 : 1300) * u, h = 560 * u, x = w * 0.45, y = h / 2;
  const line = (p: number, x2: number, y2: number, colour: string, key: React.Key) => <line key={key} x1={x} y1={y} x2={x + (x2 - x) * p} y2={y + (y2 - y) * p} stroke={colour} strokeWidth={13 * u} strokeLinecap="round" opacity={p ? 1 : 0} />;
  return (
    <Scene d={d} bg="#0d1b3e">
      <svg width={w} height={h} style={{ overflow: "visible" }}>
        <line x1={0} y1={y} x2={x * go(t, 0, 0.6)} y2={y} stroke="#fff" strokeWidth={18 * u} strokeLinecap="round" />
        {line(soft(t, red, 0.7), w, y, "#ff5a48", "red")}
        {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 + 0.3; return line(go(t, blue + i * 0.06, 0.7), x + Math.cos(a) * h * 0.5, y + Math.sin(a) * h * 0.5, "#4aa8ff", i); })}
        <circle cx={x} cy={y} r={(46 + Math.sin(t * 5) * 4) * u} fill={L.accents[1]} />
      </svg>
      <div style={{ marginTop: 20 * u }}><Words text={text} at={blue} size={84} mark="Blue" /></div>
    </Scene>
  );
};
