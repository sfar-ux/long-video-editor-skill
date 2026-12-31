# Setting up

## What is needed

| Program | Why | Windows | macOS | Linux |
|---|---|---|---|---|
| Node.js 18+ | draws the pictures | `winget install OpenJS.NodeJS.LTS` | `brew install node` | nodejs.org/en/download |
| Python 3.10-3.13 | voice, timing, sound | `winget install Python.Python.3.12` | `brew install python@3.12` | `sudo apt install python3 python3-venv` |
| ffmpeg | sound and video files | `winget install Gyan.FFmpeg` | `brew install ffmpeg` | `sudo apt install ffmpeg` |
| Blender 4.2+ (optional) | 3D objects for thumbnails | `winget install BlenderFoundation.Blender` | `brew install --cask blender` | `sudo snap install blender --classic` |

Open a **new** terminal after installing. 8 GB of memory is enough, 16 GB is comfortable; no graphics card is needed. Space: about 1.5 GB once, about 0.5 GB for each project, and a few GB while a long video is made.

## What is downloaded, and when

| What | Size | When |
|---|---|---|
| Python packages | about 400 MB | `setup.py` |
| Kokoro voice model | 354 MB | `setup.py --voice` |
| Project packages (Remotion, React, icons) | about 340 MB | `new_project.py` |
| Small Chrome for drawing | about 130 MB | first drawing in a project |
| Listener for word times (Whisper small) | about 480 MB | first `make.py voice` |

After that everything works without internet. Nothing is sent anywhere: script, voice and pictures stay on the computer, unless a voice service is set up as `command`.

Shared parts are in `~/.long-video-editor` (`LONG_VIDEO_HOME` moves them, for example to a larger disk). To remove everything, delete that folder and the project folders.

## Problems

- **"python" is not found:** use `python3`, or `py -3.12` on Windows. If Windows opens the Store instead, turn off the "App execution aliases" for Python in Settings.
- **Python is 3.14 or newer:** some packages may not be ready; install 3.12 next to it and run `py -3.12 scripts/setup.py` or `python3.12 scripts/setup.py`.
- **"running scripts is disabled" (PowerShell, npm):** use the ordinary Command Prompt, or call `npm.cmd`.
- **Linux: Chrome does not start:** it needs some system libraries, listed at remotion.dev/docs/miscellaneous/linux-dependencies.
- **The computer becomes slow or a drawing stops with "Target closed":** too little memory. Close other programs, or draw with fewer pages at once: `JOBS=1` (PowerShell: `$env:JOBS=1`).
- **A drawing was stopped:** run the same command again; finished minutes stay.
- **Letters appear as boxes:** the two included fonts cover Latin and Devanagari. For other scripts put a font into `public/fonts` and name it in `video.json`: `"fonts": [["Noto Tamil", "NotoSansTamil.ttf"]]`. Google Fonts with the OFL licence may be used in videos.
- **Watching while changing:** `npm run dev` opens a preview in the browser (pictures without sound).
