# Sound

`python tools/make.py sounds` makes everything from arithmetic: no downloads, no claims on YouTube. To use your own file, put it into `public/sfx` under the same or a new name (WAV, MP3, M4A, OGG or FLAC); music files begin with `bed-`. Take only files whose licence allows it (CC0 is simplest) and keep a note of where they came from.

| For | Effects |
|---|---|
| appearing | `pop` `card` `swish` `ping` |
| hits, reveals | `impact` `boom` `stamp` `sub-drop` |
| before a reveal | `riser` (1.6 s) `reverse` (1.6 s): start it that much earlier, for example `["riser", "word", 0.4, -1.4]` |
| right, wrong | `success` `coin` `error` `glitch` |
| things | `click` `switch` `lock` `typing` `paper` `rip` `marker` `shutter` `notify` `clock` `tick` |

Every cut already has a quiet `whoosh`. Loudness 0.4 to 0.9; one main sound a shot, at most three. Put the sound on the word on which something visibly happens. Silence before the most important sentence is the strongest effect: `"music": { "05-truth": "none" }`.

Music for each section in `video.json`, by section name: `calm` (explaining), `curious` (questions, tech), `tense` (danger, crime), `upbeat` (lists, good news), `power` (turning point, finale), `none`. It goes down under the voice by itself. The finished mix has -14 LUFS, the loudness that YouTube and Instagram play at.
