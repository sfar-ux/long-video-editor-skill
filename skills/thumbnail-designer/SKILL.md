---
name: thumbnail-designer
description: Designs click-worthy, honest thumbnails and covers from the concept of a video - YouTube (3840x2160), Shorts (2160x3840), Instagram Reel covers, posts and any other size. Finds the tension in the topic, proposes different ideas, draws them with huge words and a solid 3D-looking object, a photo, a number, a screenshot or two sides, and tests them at the small size people really see. Use for "make a thumbnail", "thumbnail ideas", "cover for my reel", "my thumbnail gets no clicks", "थंबनेल बनाओ", or when a finished video needs its picture.
license: MIT OR Apache-2.0
compatibility: Works together with the long-video-editor skill from the same repository, which holds the drawing kit. Needs Node.js 18+ and Python 3.10-3.13; Blender is optional.
---

# Thumbnail designer

The drawing kit is in the neighbouring skill: `KIT` = the folder `../long-video-editor` next to this one. If it is not there, install it from the same repository first.

## 1. Understand the video

Take the concept from what exists: script, title, video file, link text or one sentence of the person. If nothing says what the video shows, ask for that, and for a photo or logo if they want one on it. Also settle where it is for (YouTube, Shorts, Instagram, all) and in which language. Do not ask for anything you can see yourself.

Write down for yourself: who watches it, what surprises them, and what the video **really** proves. The picture may be bold but never promise more than that.

## 2. Three ideas, then the drawing

Read `KIT/references/thumbnails.md`. Work out three ideas that differ in kind, for example an object with a question, two sides, and the surprising number. For each: two to four words that are not in the title, one object, two colours that stand far apart. Unless the person chose already, draw all three; people choose better by eye than by description.

## 3. Draw

Inside an existing project of the kit, add designs to `src/thumbs.ts` and outputs to `video.json`. Without one:

```
python KIT/scripts/setup.py --check
python KIT/scripts/setup.py
python KIT/scripts/new_project.py my-thumbnails --empty
cd my-thumbnails
```

Replace the outputs in `video.json` with only what is wanted:

```json
"outputs": {
  "idea-1": { "kind": "thumb", "size": "youtube-thumb", "design": "spy" },
  "idea-1-reel": { "kind": "thumb", "size": "reel-cover", "design": "spy" }
}
```

Then `python tools/make.py all`. No voice, sound or script is needed for pictures.

For a more precious look, make the object in Blender (`KIT/references/thumbnails.md`, "Real 3D objects"), or draw something new in `src/Thumb.tsx`.

## 4. Look, small first

Open `work/pictures.jpg` and judge the smallest version: can you read it in half a second? Is the object clear? Does it stand out on dark and on light? In a cover, is everything inside the 3:4 cut? Fix it and draw again until all four are yes. Then look at the large one for clean edges.

## 5. Hand over

The JPG files (under 2 MB) and PNG files from `out/`, each with one line on the idea behind it, your favourite and why, and a title that adds to the picture instead of repeating it.

No faked faces, no real person in a situation that did not happen, no false badges ("official", "banned"), no brand logo that makes the video look as if the brand had made it.
