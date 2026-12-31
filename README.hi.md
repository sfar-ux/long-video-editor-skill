# YouTube और Instagram वीडियो एडिटर – Claude Code, Codex और Antigravity के लिए skill

**[इंस्टॉल की स्टेप-बाय-स्टेप गाइड](https://long-video-editor-skill.vercel.app)** · **[Read in English](README.md)**

अपने AI असिस्टेंट को स्क्रिप्ट दीजिए। वह वीडियो का niche समझता है, फ़ैक्ट जाँचता है, आवाज़ बनाता है, हर सीन और साउंड बोले गए शब्द पर बैठाता है, और तैयार फ़ाइलें देता है: लंबी YouTube वीडियो, Shorts, Instagram Reels, पोस्ट, कैरोसेल और थंबनेल। सब कुछ आपके अपने कंप्यूटर पर, मुफ़्त टूल से।

![नमूना वीडियो के सीन](docs/shots.jpg)

![किट से बने थंबनेल](docs/thumbnails.jpg)

## इसमें तीन skill हैं

| Skill | ऐसे बोलिए |
|---|---|
| **long-video-editor** | "मेरी स्क्रिप्ट से लंबी वीडियो बनाओ" |
| **thumbnail-designer** | "इस वीडियो के लिए तीन थंबनेल बनाओ" |
| **instagram-editor** | "इससे दो Reels, एक कैरोसेल और कवर बनाओ" |

क्या बनेगा, यह आप तय करते हैं: सिर्फ़ लंबी वीडियो, सिर्फ़ Reel, सिर्फ़ थंबनेल या सब कुछ। साइज़, लंबाई, भाषा, आवाज़ और स्टाइल भी आपकी पसंद से।

## इंस्टॉल करना

### Claude Code

Claude Code के अंदर ये दो लाइनें लिखिए:

```
/plugin marketplace add sfar-ux/long-video-editor-skill
/plugin install long-video-editor@long-video-editor
```

या टर्मिनल में:

```
claude plugin marketplace add sfar-ux/long-video-editor-skill
claude plugin install long-video-editor@long-video-editor
```

फिर नया सेशन खोलकर लिखिए: "मुझे लंबी वीडियो बनानी है।"

### Codex

```
npx skills add sfar-ux/long-video-editor-skill -g -a codex --skill "*" -y
```

Codex दोबारा खोलिए, फिर `$long-video-editor` लिखिए या सीधे अपनी वीडियो के बारे में बताइए।

### Antigravity

```
npx skills add sfar-ux/long-video-editor-skill -g -a antigravity --skill "*" -y
```

नई बातचीत खोलकर `/long-video-editor` लिखिए।

### तीनों एक साथ (npx के बिना)

```
git clone https://github.com/sfar-ux/long-video-editor-skill
cd long-video-editor-skill
python install.py all
```

`all` की जगह `claude`, `codex` या `antigravity` भी लिख सकते हैं। हटाने के लिए आख़िर में `--remove` लगाइए।

> हर असिस्टेंट के लिए एक ही तरीका चुनिए, वरना skill दो बार दिखेगी।

## कंप्यूटर तैयार करना

असिस्टेंट यह आपके साथ करता है। ख़ुद करना हो तो:

**1. प्रोग्राम** (इसके बाद नया टर्मिनल खोलिए)

| | Windows | macOS | Linux |
|---|---|---|---|
| Node.js 18+ | `winget install OpenJS.NodeJS.LTS` | `brew install node` | [nodejs.org](https://nodejs.org/en/download) |
| Python 3.10–3.13 | `winget install Python.Python.3.12` | `brew install python@3.12` | `sudo apt install python3 python3-venv` |
| ffmpeg | `winget install Gyan.FFmpeg` | `brew install ffmpeg` | `sudo apt install ffmpeg` |
| Blender (ज़रूरी नहीं, सिर्फ़ 3D थंबनेल के लिए) | `winget install BlenderFoundation.Blender` | `brew install --cask blender` | `sudo snap install blender --classic` |

8 GB RAM काफ़ी है, ग्राफ़िक्स कार्ड की ज़रूरत नहीं।

**2. किट** (इसी repo के फ़ोल्डर में)

```
python skills/long-video-editor/scripts/setup.py --check
python skills/long-video-editor/scripts/setup.py --voice
```

पहली कमांड सिर्फ़ देखती है कि क्या मौजूद है। दूसरी लगभग 750 MB डाउनलोड करती है (Python के पैकेज और मुफ़्त आवाज़)।

**3. नमूना बनाकर देखिए**

```
python skills/long-video-editor/scripts/new_project.py sky-video
cd sky-video
python tools/make.py sounds
python tools/make.py voice
python tools/make.py all
```

पहली बार में छोटा Chrome (130 MB) और Whisper (480 MB) भी डाउनलोड होते हैं। तैयार फ़ाइलें `out/` में मिलेंगी।

## आवाज़

- **मुफ़्त आवाज़:** हिंदी (`hm_omega`, `hm_psi`, `hf_alpha`, `hf_beta`), अंग्रेज़ी और चार और भाषाएँ।
- **अपनी आवाज़:** पूरी स्क्रिप्ट एक फ़ाइल में रिकॉर्ड कीजिए, किट ख़ुद उसे लाइनों में काट देती है।
- **कोई और प्रोग्राम:** जो भी टेक्स्ट से साउंड फ़ाइल बनाता हो।

## ध्यान रखें

- टेस्ट Windows 11 पर हुआ है। macOS और Linux पर अभी आज़माया नहीं गया; दिक्कत आए तो GitHub पर issue खोलिए।
- किट के सारे साउंड और म्यूज़िक कंप्यूटर पर ही बनते हैं, इसलिए कॉपीराइट की चिंता नहीं।
- Remotion अकेले लोगों और 3 लोगों तक की कंपनी के लिए मुफ़्त है; बड़ी कंपनी को [उसका लाइसेंस](https://remotion.dev/license) चाहिए।
- इस repo का कोड [MIT लाइसेंस](LICENSE) में है।
