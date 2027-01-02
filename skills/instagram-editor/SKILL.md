---
name: instagram-editor
description: Makes finished Instagram material - Reels with voice, captions and sound, feed videos (4:5, 3:4, square), carousels, Stories and covers - from an idea, a script or an existing long video, in exactly the sizes, length, language and style the person asks for. Use for "make a reel", "edit for Instagram", "turn this video into reels", "carousel bana do", "reel cover", "इंस्टाग्राम के लिए एडिट", or any 9:16, 4:5, 3:4 or 1:1 video or picture post.
license: MIT OR Apache-2.0
compatibility: Works together with the long-video-editor skill from the same repository, which holds the drawing kit. Needs Node.js 18+, Python 3.10-3.13 and ffmpeg.
---

# Instagram editor

The kit is in the neighbouring skill: `KIT` = the folder `../long-video-editor` next to this one. If it is not there, install it from the same repository first. Its `SKILL.md` describes the whole way of working; this one says what is different on Instagram. Read `KIT/references/formats.md` before planning.

## 1. What exactly?

Make what was asked, in the amount that was asked. Ask once, and only for what is missing:

- **What:** Reel, feed video, carousel, Story, cover, or a set. How many?
- **From what:** an idea, a script (ask for it), or a finished long video or project?
- **Length and language**, voice or only text and music, look or brand colours.

Without an answer: one Reel of 25 to 40 seconds in the language they write in, with a cover.

## 2. Three ways to begin

**A project of the kit exists:** choose moments with the rules in `formats.md`, show the person your choice with first and last sentence, and add them as `clip` outputs.

**Only an idea or script:** `python KIT/scripts/new_project.py my-reel --empty --language hi`, write a short script (75 to 100 words for 30 to 40 seconds), and use only upright outputs. Then steps 3 to 7 of the main skill.

**A video file in which somebody speaks:** one continuous take is one line. Cut the part, and its sound with it, under the line's name, and write what is said into `script.txt`:

```
ffmpeg -ss 00:03:10 -to 00:03:45 -i full.mp4 -c:v libx264 -crf 18 -an public/media/take1.mp4 -vn voice/lines/01-take_1.wav
```

In `video.json`: `"voice": { "engine": "own", "keep": true }` (nothing is cut or sped up, so lips and voice stay together). In the plan: `shot("01-take_1", "", Footage, { file: "take1.mp4", talk: true, focus: "30% 50%" })`. `focus` keeps the person inside the upright picture. Other scenes may cover them for a sentence; when a `Footage` with `talk` comes back, it is at the right place again. Several takes are several lines.

## 3. What decides on Instagram

1. **First second:** the claim is on the screen and spoken at once. No logo, no greeting.
2. **Without sound it must still work:** captions on, key words in the picture.
3. **A new picture every 2 to 4 seconds**, larger things, fewer words than in a long video.
4. **The end leads somewhere:** back to the start (a loop), to a comment, or to the full video. One request only.
5. **The cover** has at most four words and everything inside its middle 3:4, because the profile grid cuts it there.

Carousels: pages in `src/slides.tsx`, five to ten; the first page has to earn the swipe, one thought a page, the last one says what to do.

## 4. Sizes on demand

`reel`, `story` 1080x1920 · `post` 1080x1350 · `post-3x4` 1080x1440 · `square` 1080x1080 · or any `[width, height]`. The same lines can go out in several sizes at once; the scenes rearrange themselves:

```json
"outputs": {
  "reel-1": { "kind": "clip", "size": "reel", "lines": ["01-hook_1", "01-hook_2"] },
  "post-1": { "kind": "clip", "size": "post", "lines": ["01-hook_1", "01-hook_2"] },
  "cover-1": { "kind": "thumb", "size": "reel-cover", "design": "spy" },
  "carousel-1": { "kind": "slides", "size": "post", "slides": "spy" }
}
```

## 5. Make, look, hand over

`python tools/make.py check`, then `shots reel-1`, look at the sheet (nothing cut, nothing under the captions), then `build reel-1 cover-1`. All measurements must be `ok`.

Give the files, a caption (first line under 125 characters, because the rest is folded away), three to five fitting hashtags and a word on the best moment to use as the cover. Post nothing yourself.

Popular songs have to be added inside Instagram by the person; the kit's own music can be used anywhere.
