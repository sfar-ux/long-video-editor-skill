import type { IconName } from "./kit";

/** What a picture shows: a file in public/media (best with an empty background) or an icon by name. */
export type Subject = { file?: string; icon?: IconName; colour?: string; turn?: number; size?: number };
export type Design = {
  /** thing: one large object. face: a person at the side. versus: two against each other. number: the number is the picture. proof: a screenshot with a ring on the spot that matters. */
  layout: "thing" | "face" | "versus" | "number" | "proof";
  /** Two to four words, in one or two rows. Never the title again: the picture asks, the title explains. */
  rows: { text: string; box?: string; colour?: string }[];
  bg: [string, string];
  subject?: Subject;
  second?: Subject;
  value?: string;
  /** A small label, such as "TESTED" or "PART 2". */
  tag?: string;
  /** For proof: where the ring goes, in parts of the picture's width and height, and its size in parts of the width. */
  ring?: [number, number, number];
  mirror?: boolean;
};

export const designs: Record<string, Design> = {
  sky: { layout: "thing", rows: [{ text: "NOT", colour: "#ffffff" }, { text: "BLUE?", box: "#ffe14d" }], bg: ["#35b6ff", "#0b3fae"], subject: { icon: "CloudSun", colour: "#ffd23d", turn: -8 }, tag: "SCIENCE" },
};
