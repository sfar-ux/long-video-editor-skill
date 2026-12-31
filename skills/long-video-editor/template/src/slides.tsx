import React from "react";
import { AbsoluteFill } from "remotion";
import type { ShotProps } from "./edit";
import { Letters, usePage } from "./kit";
import { L } from "./look";
import { End, Points, Quote, Title, Versus } from "./scenes";

type One = { C: React.FC<ShotProps>; props: Record<string, unknown> };
/** A still page from any scene. Times ("on") do not matter here: everything is already on the page. */
const slide = <P extends ShotProps>(C: React.FC<P>, props: Omit<P, keyof ShotProps>): One => ({ C: C as unknown as React.FC<ShotProps>, props: props as Record<string, unknown> });

/** Sets of pages for posts that people swipe through. The first page has to earn the swipe; the last one says what to do. */
export const slides: Record<string, One[]> = {
  sky: [
    slide(Title, { text: "The sky is not blue", mark: "not", kicker: "Look up", icon: "Cloud" }),
    slide(Points, { title: "White light is a mix", items: [{ text: "Red passes through", icon: "ArrowRight", on: 0 }, { text: "Blue bounces around", icon: "Sparkles", on: 0 }] }),
    slide(Versus, { left: { title: "Noon", text: "short way: blue", icon: "Sun", on: 0 }, right: { title: "Sunset", text: "long way: red", icon: "Sunset", on: 0 } }),
    slide(Quote, { text: "The sky is white light, taken apart by the air.", mark: "taken apart" }),
    slide(End, { text: "Save this for later", channel: "Your Channel", icon: "Bookmark" }),
  ],
};

export const Slide: React.FC<{ set: string; n: number }> = ({ set, n }) => {
  const { C, props } = slides[set][n], { u, w } = usePage(), many = slides[set].length;
  return (
    <Letters><AbsoluteFill style={{ background: L.paper }}>
      <C {...props} c={() => 0} d={5} i={n} since={0} />
      <div style={{ position: "absolute", bottom: 34 * u, width: w, display: "flex", justifyContent: "center" }}><div style={{ display: "flex", gap: 12 * u, padding: 12 * u, borderRadius: 99, background: "rgb(0 0 0/.4)" }}>{Array.from({ length: many }, (_, i) => <i key={i} style={{ width: (i === n ? 44 : 14) * u, height: 14 * u, borderRadius: 99, background: i === n ? "#fff" : "rgb(255 255 255/.5)" }} />)}</div></div>
    </AbsoluteFill></Letters>
  );
};
