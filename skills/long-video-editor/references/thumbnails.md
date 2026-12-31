# Thumbnails and covers

A thumbnail asks a question that the video answers. It must be true: nothing on it may promise what the video does not show.

## From concept to design

1. Say the video in one sentence, then find its **tension**: who against what, what is hidden, what changed, which number surprises.
2. Choose the **one object** that a child would understand as that topic (lock, phone, rocket, plate of food).
3. Write **two to four words** that are not in the title. The title explains, the picture provokes: title "Why Claude checked your laptop", thumbnail "SPY FILE?".
4. Choose the layout:

| Layout | When | Needs |
|---|---|---|
| `thing` | one object tells it | `subject` |
| `face` | a person or character carries it | `subject.file`, cut out |
| `versus` | two sides | `subject`, `second` |
| `number` | the number is the news | `value` |
| `proof` | there is a document or screenshot | `subject.file`, `ring` |

5. Make **three designs that differ in idea**, not only in colour, and let the person choose.

## Writing it

`src/thumbs.ts`:

```ts
spy: { layout: "thing", rows: [{ text: "SPY" }, { text: "FILE?", box: "#ffe14d" }], bg: ["#ff5a3c", "#5a0f0f"], subject: { icon: "FileSearch", colour: "#ffffff", turn: -8 }, tag: "INVESTIGATED" },
```

`video.json`:

```json
"thumb-1": { "kind": "thumb", "size": "youtube-thumb", "design": "spy" },
"cover-1": { "kind": "thumb", "size": "reel-cover", "design": "spy" }
```

`python tools/make.py build thumb-1 cover-1` writes a PNG and a JPG under 2 MB, and `work/pictures.jpg`: every picture as small as in a feed, on dark and light, and covers cut as in the Instagram grid. **Look at that sheet.** If you cannot read it there, nobody will on a phone.

`bg` is the light colour behind the object and the dark one at the edge. Use a ground that is not the object's colour: yellow on blue, white on red, orange on dark teal. `mirror: true` changes the sides.

## Real 3D objects (optional, with Blender)

```
node tools/icon.mjs lock
node tools/icon.mjs LockOpen work/lock.svg
blender -b --factory-startup -P tools/blender_object.py -- --svg work/lock.svg --out public/media/lock.png --colour "#ffd23d" --tile "#1f7bff"
blender -b --factory-startup -P tools/blender_object.py -- --text "100" --out public/media/hundred.png --colour "#ff3b30"
```

Ten to sixty seconds each, with an empty background. Then `subject: { file: "lock.png" }`. `--turn 24` turns it the other way; for Hindi or other letters add `--font public/fonts/AnekDevanagari.ttf`. Where Blender is not on the path, `setup.py --check` prints its place.

## Photos and logos

A photo of the person themself works best with a clear expression, cut out (PNG with an empty background), sharp, lit from the front. Do not alter a real person's face or put them into scenes that did not happen. Logos only to name the brand, unchanged, never so that the video looks official.

## Before handing over

- Readable at 168 x 94 pixels. Two to four words. One object.
- Nothing important in the lower right corner (the length stands there); for covers everything inside the middle 3:4.
- The words do not repeat the title, and the video keeps the promise.
- YouTube: JPG or PNG, 16:9, 2 MB is accepted from every device. Custom thumbnails need a verified channel.
