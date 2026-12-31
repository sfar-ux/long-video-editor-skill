import React from "react";
import { Composition, Still } from "remotion";
import { FPS, outputs, sizeOf, timeline } from "./edit";
import { Film } from "./Film";
import { Slide, slides } from "./slides";
import { Thumb } from "./Thumb";

export const Root: React.FC = () => (
  <>
    {Object.entries(outputs).flatMap(([id, o]) => {
      const [width, height] = sizeOf(o);
      if (o.kind === "thumb") return [<Still key={id} id={id} component={Thumb} defaultProps={{ design: o.design ?? "" }} width={width} height={height} />];
      if (o.kind === "slides") return (slides[o.slides ?? ""] ?? []).map((_, n) => <Composition key={`${id}-${n}`} id={`${id}-${n + 1}`} component={Slide} defaultProps={{ set: o.slides ?? "", n }} width={width} height={height} fps={FPS} durationInFrames={FPS * 5} />);
      return [<Composition key={id} id={id} component={Film} defaultProps={{ id }} width={width} height={height} fps={FPS} durationInFrames={Math.max(1, timeline(id).frames)} />];
    })}
  </>
);
