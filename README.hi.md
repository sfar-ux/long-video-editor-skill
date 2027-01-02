# एक स्क्रिप्ट से YouTube वीडियो, Reel और थंबनेल बनाइए

Claude Code, Codex या Antigravity को अपनी स्क्रिप्ट दीजिए। Long Video Editor आपके कंप्यूटर पर वीडियो बनाता है और आवाज़ के साथ हर सीन का समय मिलाता है। अपनी रिकॉर्डिंग इस्तेमाल करें या हिंदी समेत छह भाषाओं में से कोई ऑफ़लाइन आवाज़ चुनें।

[![एक ही स्क्रिप्ट से बना YouTube वीडियो और Reel](docs/preview.gif)](docs/demo.mp4)

**[25 सेकंड का डेमो देखें](docs/demo.mp4)** · [आवाज़ के साथ नमूने देखें](https://long-video-editor-skill.vercel.app/#s-screens) · [Read in English](README.md)

## इंस्टॉल करना

**1. अपना असिस्टेंट चुनें।** सिर्फ़ एक तरीका इस्तेमाल करें। टर्मिनल में चलने वाली कमांड के लिए Node.js के साथ मिलने वाला `npx` चाहिए।

<details>
<summary><strong>Claude Code</strong></summary>

Claude Code में एक बार में एक कमांड चलाएँ।

```text
/plugin marketplace add sfar-ux/long-video-editor-skill
/plugin install long-video-editor@long-video-editor
```

</details>

<details>
<summary><strong>Codex</strong></summary>

टर्मिनल में चलाएँ।

```text
npx skills add sfar-ux/long-video-editor-skill -g -a codex --skill "*" -y
```

</details>

<details>
<summary><strong>Antigravity</strong></summary>

टर्मिनल में चलाएँ।

```text
npx skills add sfar-ux/long-video-editor-skill -g -a antigravity --skill "*" -y
```

</details>

**2. नई बातचीत खोलकर यह लिखें।** अगर स्किल न दिखे तो असिस्टेंट दोबारा खोलें।

> long-video-editor से मेरा कंप्यूटर जाँचो। कुछ डाउनलोड करने से पहले बताओ कि क्या चाहिए। sky-video नाम के नए फ़ोल्डर में “Why the sky is blue” वाला नमूना बनाओ। अंग्रेज़ी की ऑफ़लाइन आवाज़ इस्तेमाल करो। तैयार वीडियो, Reel और थंबनेल मुझे दिखाओ।

**3. `sky-video/out/` खोलें।** तैयार फ़ाइलें यहाँ मिलेंगी। अपना वीडियो हिंदी में बनाने के लिए अपनी स्क्रिप्ट दें और हिंदी की आवाज़ चुनें।

पहली बार करीब 1.5 GB डाउनलोड होगा। प्रोजेक्ट और वीडियो बनाने के लिए अतिरिक्त जगह रखें। Node.js 18+, Python 3.10–3.13 और FFmpeg चाहिए। 3D के लिए Blender वैकल्पिक है।

[इंस्टॉल करने की गाइड](https://long-video-editor-skill.vercel.app/#install) · [सेटअप में मदद](skills/long-video-editor/references/setup.md)

![हिंदी और अंग्रेज़ी के थंबनेल](docs/thumbnails.jpg)

## इसमें तीन skill हैं

| Skill | ऐसे बोलिए |
|---|---|
| **long-video-editor** | "मेरी स्क्रिप्ट से लंबी वीडियो बनाओ" |
| **thumbnail-designer** | "इस वीडियो के लिए तीन थंबनेल बनाओ" |
| **instagram-editor** | "इससे दो Reels, एक कैरोसेल और कवर बनाओ" |

क्या बनेगा, यह आप तय करते हैं: सिर्फ़ लंबी वीडियो, सिर्फ़ Reel, सिर्फ़ थंबनेल या सब कुछ। साइज़, लंबाई, भाषा, आवाज़ और स्टाइल भी आपकी पसंद से।

<details>
<summary>ख़ुद इंस्टॉल करें और नमूना बनाएँ</summary>

### तीनों एक साथ (npx के बिना)

```
git clone https://github.com/sfar-ux/long-video-editor-skill
cd long-video-editor-skill
python install.py all
```

`all` की जगह `claude`, `codex` या `antigravity` भी लिख सकते हैं। हटाने के लिए आख़िर में `--remove` लगाइए।

> हर असिस्टेंट के लिए एक ही तरीका चुनिए, वरना skill दो बार दिखेगी।

## कंप्यूटर तैयार करना

नीचे दी गई Python कमांड रिपॉज़िटरी के फ़ोल्डर से चलाएँ। macOS या Linux पर ज़रूरत हो तो `python3` लिखें।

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

</details>

## आवाज़

- **मुफ़्त आवाज़:** हिंदी (`hm_omega`, `hm_psi`, `hf_alpha`, `hf_beta`), अंग्रेज़ी और चार और भाषाएँ।
- **अपनी आवाज़:** पूरी स्क्रिप्ट एक फ़ाइल में रिकॉर्ड कीजिए, किट ख़ुद उसे लाइनों में काट देती है।
- **कोई और प्रोग्राम:** जो भी टेक्स्ट से साउंड फ़ाइल बनाता हो।

## ध्यान रखें

- टेस्ट Windows 11 पर हुआ है। macOS और Linux पर अभी आज़माया नहीं गया। दिक्कत आए तो GitHub पर issue खोलिए।
- इस्तेमाल से पहले [Remotion की लाइसेंस शर्तें](https://remotion.dev/license) देखें।
- इस रिपॉज़िटरी का कोड इस्तेमाल करने के लिए आप [MIT लाइसेंस](LICENSE-MIT) या [Apache License 2.0](LICENSE-APACHE) में से कोई एक चुन सकते हैं। दूसरे टूल और फ़ॉन्ट की अपनी लाइसेंस शर्तें हैं।
