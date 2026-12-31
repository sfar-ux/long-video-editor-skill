import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import video from "../video.json";
import { FPS, outputs, timeline } from "./edit";
import { Cut, FONT, go, Letters, usePage, useT } from "./kit";
import { L, readable } from "./look";

const Caption: React.FC<{ list: { text: string; from: number; to: number }[] }> = ({ list }) => {
  const t = useT(), { u, tall, upright, h } = usePage(), now = list.find((x) => t >= x.from && t < x.to);
  if (!now) return null;
  const p = go(t, now.from, 0.18), bg = readable(L.paper) === "#ffffff" ? "#f4f1ea" : "#0b0f14";
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: tall ? h * 0.215 : (upright ? 40 : 42) * u, display: "flex", justifyContent: "center" }}>
      <div style={{ background: bg, color: readable(bg), borderRadius: 20 * u, padding: `${11 * u}px ${34 * u}px`, maxWidth: "86%", textAlign: "center", textWrap: "balance", fontFamily: FONT, fontWeight: 600, fontSize: (tall ? 60 : upright ? 48 : 44) * u, lineHeight: 1.3, opacity: 0.4 + 0.6 * p, translate: `0 ${(1 - p) * 12 * u}px` }}>{now.text}</div>
    </div>
  );
};

/** One whole video: its shots under their captions. Sound is mixed outside (tools/mix.py), exact to the sample. */
export const Film: React.FC<{ id: string }> = ({ id }) => {
  const t = React.useMemo(() => timeline(id), [id]), wanted = outputs[id].captions ?? video.captions;
  if (t.faults.length) throw new Error(`${id} has faults, run "python tools/make.py check":\n${t.faults.join("\n")}`);
  return (
    <Letters>
      <AbsoluteFill style={{ background: L.dark }}>
        {t.placed.map((p, i) => (
          <Sequence key={i} name={`${p.line} ${p.at}`} from={Math.round(p.from * FPS)} durationInFrames={Math.round((p.to + 0.6) * FPS) - Math.round(p.from * FPS)} premountFor={FPS}>
            <Cut kind={i}><p.C {...p.props} c={p.c} d={p.d} i={p.i} since={p.since} /></Cut>
          </Sequence>
        ))}
        {wanted ? <Caption list={t.captions} /> : null}
      </AbsoluteFill>
    </Letters>
  );
};
