---
name: long-video-editor
description: Makes complete narrated videos in code, from a script to finished files - long YouTube videos (documentary, explainer, case study, news, list, tutorial, review), and from the same project YouTube Shorts, Instagram Reels, posts, carousels, covers and thumbnails. Works out the niche, asks for the script, checks the facts, installs what is missing, records or takes the narration, times every picture and sound to the spoken word, renders and measures the result. Use when someone wants to make, edit or finish a long video, documentary, explainer, faceless channel video or voice-over video, says "I have a script", "make a video on this topic", "edit my long video", "लंबी वीडियो बनाओ", or wants several formats out of one video.
license: MIT OR Apache-2.0
compatibility: Needs Node.js 18+, Python 3.10-3.13 and ffmpeg. Runs on Windows, macOS and Linux. Blender is optional.
---

# Long video editor

One project folder holds the script, the plan and the look; every output (film, reel, post, carousel, thumbnail) is made from it. The rule behind the whole kit: **the voice leads**. Pictures and sounds are tied to spoken words, never to guessed seconds, so they stay right when the voice changes.

`SKILL` below means the folder of this file. Speak to the person in their own language, in short plain sentences, and do the technical work yourself.

## 1. Understand the job first

Read what the person already gave you. Then ask **once**, in one message, only for what is missing:

1. **Script.** "Do you have a script? Paste it or give me the file." If they have none: offer to write one from their topic (`references/script.md`) and show it to them before anything is recorded.
2. **Niche and audience**, if the script does not make them clear. Say what you understood ("This is a tech investigation for Indian beginners") so that they can correct it.
3. **What to make**: long video, Shorts or Reels (how many), posts, carousel, thumbnail, or all. Default: long video + one thumbnail.
4. **Voice**: the free voice of the kit, their own recording, or another voice program they use.
5. **Look**, only if they care: show the five looks by name. Otherwise choose it from the niche.
6. Their own material: logo, screenshots, clips, channel name.

Take sensible defaults for the rest (length follows the script: about 150 English or 130 Hindi words a minute) and say which ones you took. Do not start recording or rendering before the script is agreed.

Then read the row for the niche in `references/niches.md`: it sets look, pace, music, which scenes to use and which claims need a source.

## 2. Set up

```
python SKILL/scripts/setup.py --check
```

It lists what is there and prints the exact install command for what is missing. Show the person those commands and ask before installing programs. Then:

```
python SKILL/scripts/setup.py            # Python packages, about 400 MB
python SKILL/scripts/setup.py --voice    # also the free voice, 354 MB; not needed for an own recording
python SKILL/scripts/new_project.py my-video --empty --title "..." --channel "..." --niche tech --language hi --look bright
```

Tell them the sizes first. Use `python3` where `python` does not exist. Without `--empty` the project contains a finished sample about the sky, which is the best place to see how script, plan and outputs fit together. Problems: `references/setup.md`.

## 3. Script and facts

Put the narration into `script.txt`: `# 01-hook` starts a section, each paragraph below it is one line (one to three sentences). Lines for clips only go into sections that begin with `x-`. How to write and shorten: `references/script.md`.

**Check every fact** that could be wrong: numbers, dates, quotes, names, prices, what a company said. Look it up at the source, correct the script, and keep a list `sources.md` with links. Tell the person what you changed. Never invent a test result, quote or statistic; where the script needs one that only they have, ask.

## 4. Voice

```
python tools/make.py sounds     # effects and music, made on this computer; nothing to license
python tools/make.py voice      # speaks, times every word, tightens the gaps
```

- Own recording: `"voice": {"engine": "own"}` in `video.json`, then `python tools/make.py split recording.wav` cuts one long file into its lines.
- Listen to what the tool reports as poorly recognised. Respell names for the ear with `"say"`, put rare names into `"hear"`. More, including other voice programs: `references/voice.md`.
- Send the person two or three lines to hear before going on. A voice they dislike means doing everything after it again.

## 5. Plan the pictures

Write `src/plan.ts`: one `shot(line, words, Scene, {...}, ...sounds)` for each picture. `references/scenes.md` has every ready scene, how cues work and how to draw your own.

- A new picture every 3 to 6 seconds; faster in the first 30.
- Show what is being said at that word: the number lands on the number, the card on its name.
- Never more than about seven words on screen, and not the sentence that is being spoken: the captions have that.
- No scene twice in a row; draw at least a few scenes for this topic only (`src/own.tsx`). Those are what people remember.
- One or two sounds a shot, on words; quiet where something serious is said (`references/sound.md`).

```
python tools/make.py check         # seconds; run it after every change
python tools/make.py shots film    # sheets with every shot: look at all of them
```

**Look at the sheets yourself** and fix what is cramped, empty, unreadable, repeated or early. Then show the person a sheet or the first 30 seconds before the long render.

## 6. The other formats

List them in `video.json` under `outputs`; each one is a choice of lines and a size, and the scenes rearrange themselves.

| Wanted | `kind` | `size` | Read |
|---|---|---|---|
| Long video | `film` | `youtube`, `youtube-4k` | |
| Short, Reel, Story | `clip` | `short`, `reel`, `story` | `references/formats.md` |
| Feed video | `clip` | `post`, `post-3x4`, `square` | `references/formats.md` |
| Carousel | `slides` | `post`, `post-3x4`, `square` | `references/formats.md` |
| Thumbnail, cover | `thumb` | `youtube-thumb`, `short-thumb`, `reel-cover` | `references/thumbnails.md` |

Any other size works as `"size": [1200, 628]`. Make only what was asked for.

## 7. Make and check

```
python tools/make.py build film reel-1 thumb-1    # or: all
```

The film is drawn in parts of a minute; if it is stopped, the same command goes on where it was. A long render belongs in the background. The command ends with measurements: size, length, loudness (-14 LUFS), black, frozen or silent places, and whether each voice line sounds on its time. **Anything marked WRONG is not finished.** Also watch a few places yourself: beginning, two in the middle, end (`ffmpeg -ss 60 -i out/film.mp4 -frames:v 1 look.jpg`).

## 8. Hand over

Give the files in `out/` (video, `.srt` subtitles, pictures), a title and a description if a platform was named, the list of sources, and in one line anything you assumed or could not check. Never upload or post anything without being asked.

## Rules that stay

- Only material that may be used: sounds and scenes of this kit, the person's own files, or files whose licence you have read. No music, clips, voices or pictures of others without permission. Brand logos only to name the brand, unchanged. Quotes short, with their source.
- Never copy a real person's voice without their consent, and never make a real person say or do something they did not.
- Remotion, which draws the pictures, is free for individuals and companies of up to three people; larger ones need its licence (remotion.dev/license). Say so once when it may apply.
- Their files are theirs: keep the old version when they ask for a change they may want to undo.
