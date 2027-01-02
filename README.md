# Turn one script into a YouTube video, a Reel and a thumbnail

Long Video Editor gives **Claude Code, Codex and Antigravity** three skills for making narrated videos. It renders on your computer and times the animation to your voice. Record your own narration or use an offline voice in English, Hindi, Spanish, French, Italian or Portuguese.

[![Preview of the sky explainer in landscape and vertical formats](docs/preview.gif)](docs/demo.mp4)

**[Watch the 25-second demo](docs/demo.mp4)** · [Play the full samples with sound](https://long-video-editor-skill.vercel.app/#s-screens) · [Quick start](#quick-start) · [हिंदी में पढ़ें](README.hi.md)

The demo uses the included [sky script](skills/long-video-editor/template/script.txt). Watch how the Reel skips ahead while the landscape video takes time to explain the science. The audio follows the Reel.

## Quick start

**1. Install the three skills for one assistant.** Pick only one option. The terminal commands use `npx`, which comes with Node.js.

<details>
<summary><strong>Claude Code</strong></summary>

Run each command separately inside Claude Code.

```text
/plugin marketplace add sfar-ux/long-video-editor-skill
/plugin install long-video-editor@long-video-editor
```

</details>

<details>
<summary><strong>Codex</strong></summary>

Run in your terminal.

```text
npx skills add sfar-ux/long-video-editor-skill -g -a codex --skill "*" -y
```

</details>

<details>
<summary><strong>Antigravity</strong></summary>

Run in your terminal.

```text
npx skills add sfar-ux/long-video-editor-skill -g -a antigravity --skill "*" -y
```

</details>

**2. Start a new session and paste this prompt.** Restart the assistant if the skills don't appear.

> Use the long-video-editor skill. Check my computer and explain any missing software before downloading it. Render the included “Why the sky is blue” sample in a new folder called sky-video. Use the English offline voice. Show me the video, Reel and thumbnail when they're ready.

**3. Open `sky-video/out/`.** Review the exports, then ask for a change such as “Make a second thumbnail that compares noon and sunset.” You can keep the same project for later edits.

First render requires Node.js 18+, Python 3.10–3.13 and FFmpeg. Allow about 1.5 GB for shared downloads plus project files and rendering space. Blender is optional for 3D assets.

[Follow the guided setup](https://long-video-editor-skill.vercel.app/#install) · [Troubleshoot installation](skills/long-video-editor/references/setup.md)

## Make your own video

| Skill | Try asking |
| --- | --- |
| [long-video-editor](skills/long-video-editor/SKILL.md) | Turn my script into a narrated YouTube explainer. Use my recording and add subtitles. |
| [instagram-editor](skills/instagram-editor/SKILL.md) | Cut the strongest moment into a vertical Reel and make a five-slide carousel. |
| [thumbnail-designer](skills/thumbnail-designer/SKILL.md) | Make three thumbnail options and show me how they look at phone size. |

![Examples of English and Hindi thumbnails](docs/thumbnails.jpg)

Start with a topic if you don't have a script yet. Ask the assistant to show you the draft before recording. You can choose the look, language, voice and outputs independently.

[Sample frames](docs/shots.jpg) · [Output settings](skills/long-video-editor/template/video.json) · [How scenes follow words](skills/long-video-editor/template/src/plan.ts)

## Manual setup

<details>
<summary>Install from a local copy, use the Claude CLI or remove skills</summary>

For Claude Code, you can run these in your terminal instead of using the in-app commands.

```
claude plugin marketplace add sfar-ux/long-video-editor-skill
claude plugin install long-video-editor@long-video-editor
```

To install from source, run the commands below. If you already extracted a ZIP, open a terminal in the extracted folder and run only the last command.

```
git clone https://github.com/sfar-ux/long-video-editor-skill
cd long-video-editor-skill
python install.py all
```

Replace `all` with `claude`, `codex` or `antigravity` for a single assistant. Add `--project FOLDER` for a project-only install. To remove a manual install, repeat the same install.py command with `--remove`. On macOS and Linux the command may be `python3`.

</details>

<details>
<summary>Check dependencies and render the sample by hand</summary>

Run the Python commands from a local copy of the repository. On macOS or Linux, use `python3` if needed.

**1. Programs**

| | Windows | macOS | Linux |
|---|---|---|---|
| Node.js 18+ | `winget install OpenJS.NodeJS.LTS` | `brew install node` | [nodejs.org](https://nodejs.org/en/download) |
| Python 3.10–3.13 | `winget install Python.Python.3.12` | `brew install python@3.12` | `sudo apt install python3 python3-venv` |
| ffmpeg | `winget install Gyan.FFmpeg` | `brew install ffmpeg` | `sudo apt install ffmpeg` |
| Blender (optional, 3D thumbnails) | `winget install BlenderFoundation.Blender` | `brew install --cask blender` | `sudo snap install blender --classic` |

Open a new terminal afterwards. You can start with 8 GB of memory and integrated graphics.

**2. Check the kit, then install the voice**

```
python skills/long-video-editor/scripts/setup.py --check
python skills/long-video-editor/scripts/setup.py --voice
```

The first command reports missing dependencies. The second downloads about 750 MB of Python packages and offline voice files.

**3. Try the sample**

```
python skills/long-video-editor/scripts/new_project.py sky-video
cd sky-video
python tools/make.py sounds
python tools/make.py voice
python tools/make.py all
```

The first run also downloads Chrome (130 MB) for rendering and Whisper (480 MB) for word timing. Find your results in `out/`. For common errors, see [setup.md](skills/long-video-editor/references/setup.md).

</details>

## How a project works

```
script.txt        what is said, one paragraph a line
video.json        title, language, look, voice, music, and which files to make
src/plan.ts       which picture on which words, with its sounds
src/own.tsx       scenes drawn only for this video
src/thumbs.ts     thumbnails and covers
src/slides.tsx    carousels
tools/make.py     check · voice · sounds · shots · build · verify
out/              finished videos, subtitles (.srt) and pictures
```

```json
{ "outputs": {
  "film":     { "kind": "film",   "size": "youtube" },
  "reel-1":   { "kind": "clip",   "size": "reel", "lines": ["01-hook_1", "02-why_2", "x-end_1"] },
  "thumb-1":  { "kind": "thumb",  "size": "youtube-thumb", "design": "sky" },
  "carousel": { "kind": "slides", "size": "post", "slides": "sky" }
} }
```

`python tools/make.py build film thumb-1` makes only those two. See the guides for [niches](skills/long-video-editor/references/niches.md) · [script](skills/long-video-editor/references/script.md) · [voice](skills/long-video-editor/references/voice.md) · [scenes](skills/long-video-editor/references/scenes.md) · [sound](skills/long-video-editor/references/sound.md) · [formats](skills/long-video-editor/references/formats.md) · [thumbnails](skills/long-video-editor/references/thumbnails.md)

## Compatibility and privacy

- Tested on Windows 11 with Node 26, Python 3.12 and ffmpeg 9. macOS and Linux remain untested. Please [report problems](https://github.com/sfar-ux/long-video-editor-skill/issues) with your OS and the command that failed.
- Rendering runs locally. Anything you share with your AI assistant is subject to its data settings.
- The assistant is told never to post anything, invent facts or copy somebody's voice without consent. Check important facts yourself before publishing.

## Licences

You can use the code under either the [MIT License](LICENSE-MIT) or the [Apache License 2.0](LICENSE-APACHE), at your choice. See the [NOTICE](NOTICE) for attribution. Third-party tools have their own terms.

- [Remotion](https://remotion.dev/license) renders the scenes. Check its license for your team.
- [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) voice (Apache 2.0) through [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) (MIT), [faster-whisper](https://github.com/SYSTRAN/faster-whisper) (MIT), [Lucide](https://lucide.dev/license) icons (ISC), ffmpeg, and optionally Blender.

Included fonts: [Geist](https://github.com/vercel/geist-font) and [Anek Devanagari](https://github.com/EkType/Anek), both SIL Open Font License; the licence texts lie next to them.
