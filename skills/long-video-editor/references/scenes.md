# Pictures

## The plan

```ts
shot("02-size_1", "and Mars", Bars, { title: "Width", unit: " km", items: [...] }, ["swish", "Mars", 0.6], ["impact", "Mars#2", 0.8, 0.1]),
//    line         cut on      scene   its parts                                    sound    words   loud    second time, +0.1 s
```

- `cut on`: words of that line at which the picture changes. `""` is the start of the line, `"END"` just after it.
- `on`, `subOn`, `winnerOn` …: words **spoken during this shot**, or seconds from its start. `"Mars#2"` is the second time they are said.
- Words are compared without punctuation and capitals, and must stand together as in the script. `check` names every cue that is not spoken.
- A shot for one output only: `{ ...shot(...), only: ["reel-1"] }`. With it, the usual shots of that line still appear; so give the line of a clip its own `x-` section when it needs other pictures.

## Ready scenes

| Scene | Parts | For |
|---|---|---|
| `Title` | `text mark kicker sub icon on subOn` | chapter, claim, question |
| `BigNumber` | `value before after from decimals text on source` | one number that matters |
| `Points` | `title items[{text icon colour good bad on}] numbered` | two to six things, steps |
| `Versus` | `left right {title text icon on} word winner winnerOn` | two sides |
| `Quote` | `text who source mark on` | exact words of somebody |
| `Bars` | `title unit items[{name value hot on}] source` | amounts next to each other |
| `Line` | `title points labels unit marks[{point text on}] source` | change over time |
| `Timeline` | `title items[{when text on}]` | dates, route |
| `Footage` | `file start frame text on credit focus talk` | video or picture in `public/media`; `talk` for the person who speaks the line |
| `Device` | `kind file lines[{text on bad}] text on` | screenshot or typed text on a laptop or phone |
| `Verdict` | `text good about on` | the answer, with a bang |
| `Thing` | `icon text mark bad on` | one object, simple and large |
| `End` | `text channel icon on` | last picture |

Every scene also takes `bg`. `mark` colours those words. Icons: `node tools/icon.mjs shield` lists names. Everything shrinks to fit its page, so nothing is cut; if it becomes small, there is too much on it.

Real screenshots: take them yourself from public pages at 1600 x 1000 or more, hide names and private data, and put them into `public/media`.

## Own scenes

Two or three drawings made for the topic lift a video more than anything else. Write them in `src/own.tsx`, exported by name, and use them as `own.Name`:

```tsx
export const Leak: React.FC<ShotProps> = ({ c, d }) => {
  const t = useT(), { u, upright } = usePage(), burst = c("leaked");
  return (
    <Scene d={d} bg={L.grounds[1]} hit={[burst]}>
      <div style={{ scale: String(0.6 + 0.4 * pop(t, 0)), rotate: `${shake(t, burst)}deg` }}><Badge n={t > burst ? "LockOpen" : "Lock"} size={420} /></div>
      <Words text="12 days open" at={burst} mark="open" />
    </Scene>
  );
};
```

- `t = useT()` is the time in the shot; everything is worked out from it. No CSS transitions, timers or `Math.random()`: each picture is drawn on its own (`random("seed")` from `remotion` is fine).
- `go` (quick, soft end), `soft` (slow both ends), `lin` (even), `pop` (bounce), `shake` (after a hit) turn time into 0 to 1 or an offset.
- Sizes times `u`; `upright` is true for reels and posts. Keep every part mounted and change its opacity or scale: parts that appear later would make the page jump.
- Write cues as `c("words")` directly, so that `check` can find them.

Ideas: a map with a route that grows; the inside of a device; a crowd of small figures of which some change colour; a scale; a machine with input and output; a document whose key line gets highlighted; one object that changes size to show a comparison.

## What makes it look made with care

One idea a picture, large. The same object for the same thing through the whole video. Something always moves a little, one thing moves a lot. Cuts on verbs and names. A calm picture after three loud ones.
