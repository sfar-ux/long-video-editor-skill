# The voice

`video.json`:

```json
"voice": { "engine": "kokoro", "name": "hm_omega", "speed": 1.0, "tempo": 1.05, "gaps": [0.11, 0.2, 0.4] }
```

- `speed`: how fast the voice speaks. `tempo`: speeds the finished recording up without changing its pitch (1.0 to 1.2 sounds natural).
- `gaps`: the longest silence allowed between words, after a comma, after a full stop, in seconds. For slow, serious videos `[0.2, 0.35, 0.7]`.
- `python tools/make.py voice 03-file_2` speaks one line again. Lines whose text changed are spoken again by themselves.

## Engines

**`kokoro`** is free, runs on any computer without a graphics card, and its licence (Apache 2.0) allows commercial use. Good names to start with:

| Language | `language` | Voices |
|---|---|---|
| English (US) | `en` | `am_michael` `am_fenrir` `af_heart` `af_bella` |
| English (UK) | `en` | `bm_george` `bf_emma` |
| Hindi | `hi` | `hm_omega` `hm_psi` `hf_alpha` `hf_beta` |
| Spanish | `es` | `em_alex` `ef_dora` |
| French | `fr` | `ff_siwis` |
| Italian | `it` | `im_nicola` `if_sara` |
| Portuguese (BR) | `pt` | `pm_alex` `pf_dora` |

A wrong name prints the full list.

**`own`** is the person's own recording, and usually the best choice for a channel. Either one file for the whole script:

```
python tools/make.py split recording.wav
python tools/make.py voice
```

or one file for each line, `voice/lines/01-hook_1.wav`. Advice for them: a quiet room with soft things in it, a hand's width from the microphone, the same place for everything, read the script as written, and repeat no sentences in the file (cut retakes first).

For a video in which the person is **seen speaking**, add `"keep": true`: nothing is cut or sped up. Each continuous take is one line and one `Footage` shot with `talk: true`; save its sound as `voice/lines/NAME.wav`.

**`command`** is any other program that turns text into a sound file: a paid service, a larger model, a system voice.

```json
"voice": { "engine": "command", "command": ["python", "say.py", "{text_file}", "{out}"], "tempo": 1.0 }
```

`{text_file}` holds the line, `{out}` is the WAV file it must write. For a deeper, more natural narrator with a graphics card, look at VoxCPM2 (github.com/OpenBMB/VoxCPM): it can design a voice from a description and keep it with a reference recording. Read a model's licence before using it for a channel. API keys belong in environment variables, never in the project.

Clone a voice only if it is the person's own or its owner agreed.

## When it sounds wrong

- **A name is mispronounced:** `"say": { "NASA": "Nassa", "GPT": "जी पी टी" }` changes only what the voice hears, not captions or plan.
- **"only 60% of its words were recognised":** listen to that line. If it is spoken well, the listener does not know the names: add them to `"hear": "Perseverance, Viking"`. If words are missing or doubled, speak the line again or split it in two.
- **Timing a little off for rare words:** choose another word of the line as the cue, or shift it: `["impact", "word", 0.7, 0.1]`.
- **Better hearing for a difficult language:** `"listener": "medium"` (slower, 1.5 GB) instead of `small`.
