# Shorts, Reels, posts and carousels

## Sizes

| `size` | Pixels | For |
|---|---|---|
| `youtube` / `youtube-4k` | 1920x1080 / 3840x2160 | long video |
| `short` `reel` `story` | 1080x1920 | Shorts, Reels, Stories |
| `post` | 1080x1350 (4:5) | feed video, carousel |
| `post-3x4` | 1080x1440 (3:4) | feed; the shape of the profile grid |
| `square` | 1080x1080 | feed, WhatsApp, LinkedIn |
| `youtube-thumb` / `short-thumb` | 3840x2160 / 2160x3840 | thumbnails |
| `reel-cover` | 1080x1920 | cover; its middle 1080x1440 is what the grid shows |

In upright videos the kit keeps the top 12%, the bottom 24% and the right edge free, where apps put their buttons and text.

## A clip out of the long video

```json
"reel-1": { "kind": "clip", "size": "reel", "lines": ["03-file_2", "03-file_3", "x-reel1_1"] }
```

Lines may come from anywhere, in any order; their shots, sounds and captions come along. To choose: 20 to 55 seconds that

1. start with a complete thought; the first words must make sense to somebody who has seen nothing else,
2. contain a turn, and
3. end on a line, not in the middle of one.

If the first line leans on the film ("and the fourth one ..."), write a new one in an `x-` section, with its own shot. Close with one short line: what to do next. Choose different moments for different clips, and no clip that gives away the ending of the film if it should lead people there.

Clips made for their own sake work the same way: a project whose script is only the reel, with `"film"` left out of the outputs.

## Instagram

- **Reel:** the point in the first second, in picture and words. Captions stay on: many watch without sound. Make a `reel-cover` with at most four words.
- **Feed video:** `post` fills more of the screen than `square`.
- **Carousel** (`"kind": "slides"`, pages in `src/slides.tsx`, five to ten of them): page 1 is a claim or question, one thought a page after that, the last page a reason to save or share. Pages are ordinary scenes; `on: 0`.
- **Story:** `reel` lines with `"captions": true`, or a single `thumb` design at size `story`.

## Making what was asked

People often want one thing in three shapes. Add an output for each, give it a clear name, build only those: `python tools/make.py build reel-1 post-1`. A different length means other `lines`; a different language means a second project folder with a translated script, new voice and new cues. Remove outputs that nobody asked for.
