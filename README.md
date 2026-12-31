# YouTube and Instagram video editor – a skill for Claude Code, Codex and Antigravity

**[Step-by-step install guide](https://long-video-editor-skill.vercel.app)** · **[हिंदी में पढ़ें](README.hi.md)**

For long YouTube videos, Shorts, Instagram Reels, posts, carousels and thumbnails. Give your AI coding assistant a script. It works out the niche, checks the facts, records the narration, draws every picture, adds sound, and hands you finished files, in one format or in all of them. Everything is made on your own computer with free tools. No video editor, no subscription, no stock library.

![Shots of the included sample video](docs/shots.jpg)

![Thumbnails made by the kit](docs/thumbnails.jpg)

## What you get

| Skill | Say, for example |
|---|---|
| **long-video-editor** | "Make a long video. Here is my script." · "मेरी स्क्रिप्ट से डॉक्यूमेंट्री बनाओ" |
| **thumbnail-designer** | "Make three thumbnail ideas for this video." |
| **instagram-editor** | "Turn this into two Reels, a carousel and covers." |

- **Asks for the script first**, or writes one with you, and chooses look, pace, music and scenes for the niche (tech, crime, history, finance, science, education, health, news, stories, travel, reviews and more).
- **Voice leads.** Every picture and sound sits on a spoken word, and stays there when you change the voice.
- **Your choice of voice:** a free offline voice (English, Hindi, Spanish, French, Italian, Portuguese), your own recording, or any other voice program.
- **One project, any format:** 16:9, 9:16, 4:5, 3:4, 1:1 or your own size. You decide what is made.
- **Sounds and music are computed**, not downloaded, so there is nothing to license.
- **Measured before it is called finished:** loudness, length, black or frozen places, voice timing, thumbnail readability at phone size.

## Install

### Claude Code

Inside Claude Code:

```
/plugin marketplace add sfar-ux/long-video-editor-skill
/plugin install long-video-editor@long-video-editor
```

or in a terminal:

```
claude plugin marketplace add sfar-ux/long-video-editor-skill
claude plugin install long-video-editor@long-video-editor
```

Start a new session and write: *I want to make a long video.*

### Codex

```
npx skills add sfar-ux/long-video-editor-skill -g -a codex --skill "*" -y
```

This puts the three skills into `~/.agents/skills`, where Codex looks for them. You can also ask Codex itself: *"$skill-installer install the skills from github.com/sfar-ux/long-video-editor-skill, folder skills"*. Restart Codex if they do not appear, then write `$long-video-editor` or simply describe your video.

### Antigravity

```
npx skills add sfar-ux/long-video-editor-skill -g -a antigravity --skill "*" -y
```

Antigravity reads personal skills from `~/.gemini/config/skills` and also from `~/.agents/skills`; for one project only, `.agents/skills` inside it. Open a new conversation and type `/long-video-editor`, or describe your video.

### All three, without npx

Download with git (or "Code → Download ZIP" on GitHub), then:

```
git clone https://github.com/sfar-ux/long-video-editor-skill
cd long-video-editor-skill
python install.py all
```

Instead of `all`: `claude`, `codex` or `antigravity`. `--project FOLDER` installs for one project only, `--remove` takes the skills away again. On macOS and Linux the command may be `python3`.

> Use **one** way for each assistant. Installed twice, a skill also shows up twice.

## Set up the computer

The assistant does this with you. By hand:

**1. Programs**

| | Windows | macOS | Linux |
|---|---|---|---|
| Node.js 18+ | `winget install OpenJS.NodeJS.LTS` | `brew install node` | [nodejs.org](https://nodejs.org/en/download) |
| Python 3.10–3.13 | `winget install Python.Python.3.12` | `brew install python@3.12` | `sudo apt install python3 python3-venv` |
| ffmpeg | `winget install Gyan.FFmpeg` | `brew install ffmpeg` | `sudo apt install ffmpeg` |
| Blender (optional, 3D thumbnails) | `winget install BlenderFoundation.Blender` | `brew install --cask blender` | `sudo snap install blender --classic` |

Open a new terminal afterwards. 8 GB of memory is enough; no graphics card is needed.

**2. The kit** (in the folder of this repository)

```
python skills/long-video-editor/scripts/setup.py --check
python skills/long-video-editor/scripts/setup.py --voice
```

The first command only looks. The second one gets about 750 MB: Python packages and the free voice.

**3. Try the sample**

```
python skills/long-video-editor/scripts/new_project.py sky-video
cd sky-video
python tools/make.py sounds
python tools/make.py voice
python tools/make.py all
```

The first run also gets a small Chrome (130 MB) for drawing and Whisper (480 MB) for word timing. The results are in `out/`. More, with solutions for common problems: [setup.md](skills/long-video-editor/references/setup.md).

## How a project works

```
script.txt        what is said, one paragraph a line
video.json        title, language, look, voice, music, and which files to make
src/plan.ts       which picture on which words, with its sounds
src/own.tsx       scenes drawn only for this video
src/thumbs.ts     thumbnails and covers        src/slides.tsx   carousels
tools/make.py     check · voice · sounds · shots · build · verify
out/              finished videos, subtitles (.srt) and pictures
```

```json
"outputs": {
  "film":     { "kind": "film",   "size": "youtube" },
  "reel-1":   { "kind": "clip",   "size": "reel", "lines": ["01-hook_1", "02-why_2", "x-end_1"] },
  "thumb-1":  { "kind": "thumb",  "size": "youtube-thumb", "design": "sky" },
  "carousel": { "kind": "slides", "size": "post", "slides": "sky" }
}
```

`python tools/make.py build film thumb-1` makes only those two. Guides: [niches](skills/long-video-editor/references/niches.md) · [script](skills/long-video-editor/references/script.md) · [voice](skills/long-video-editor/references/voice.md) · [scenes](skills/long-video-editor/references/scenes.md) · [sound](skills/long-video-editor/references/sound.md) · [formats](skills/long-video-editor/references/formats.md) · [thumbnails](skills/long-video-editor/references/thumbnails.md)

## Good to know

- Tested on Windows 11 with Node 26, Python 3.12 and ffmpeg 9. The code avoids anything that exists only on Windows, but macOS and Linux have not been tried yet; please open an issue if something is wrong there.
- Script, voice and pictures stay on your computer (your assistant itself, of course, reads what you give it).
- The assistant is told never to post anything, invent facts or copy somebody's voice without consent. Check important facts yourself before publishing.

## Licences

The code of this repository: [MIT](LICENSE). It uses, and does not include:

- [Remotion](https://remotion.dev/license) for drawing: free for individuals, non-profits and companies of up to 3 people; larger companies need a licence.
- [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) voice (Apache 2.0) through [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) (MIT), [faster-whisper](https://github.com/SYSTRAN/faster-whisper) (MIT), [Lucide](https://lucide.dev/license) icons (ISC), ffmpeg, and optionally Blender.

Included fonts: [Geist](https://github.com/vercel/geist-font) and [Anek Devanagari](https://github.com/EkType/Anek), both SIL Open Font License; the licence texts lie next to them.
