# SachCheck AI — Urdu/Hindi AI Video Detector


**Live demo:** https://drrehmanali0300na-design.github.io/SachCheck-AI/
**Is this video real, or made by AI? Check it free, with reasons.**

SachCheck AI is a research project by **Abdul Rehman** (Full Stack Web
Developer, Pakistan) building an AI video detector designed for the videos
that actually spread in Pakistan and India: Urdu/Hindi, WhatsApp-compressed,
and shared without context.

## Why another detector?

Existing detectors share three weaknesses:

1. **They fail on new AI models** — a detector only recognises the
   generators it was trained on.
2. **Compression erases their signals** — once a video passes through
   WhatsApp or Instagram, the fine pixel traces they rely on are gone.
3. **They don't explain themselves** — a bare "AI / real" verdict is not
   evidence a journalist or a court can use.

SachCheck AI attacks exactly these weaknesses:

- **Urdu/Hindi lip-sync forensics** — does the mouth movement match the
  Urdu/Hindi speech? Semantic mismatch survives compression.
- **WhatsApp-proof confidence score** — every verdict ships with how much
  the answer can be trusted after compression.
- **Roman Urdu evidence report** — findings with timestamps, listenable
  aloud, downloadable as PDF.
- **Free for everyone** — detailed reports, batch checks, long videos and
  audio+video analysis are free, with no limits. Features other detectors
  charge for.

## What's in this repo

| File | What it is |
|---|---|
| `index.html` | 3D web interface (Three.js + CSS 3D), Times New Roman headings, Roboto body. Double-click to open, or use the launcher. |
| `detector.py` | CLI heuristic detector v1 (stdlib + numpy + PIL + ffmpeg): metadata, temporal consistency, noise, frequency, compression, audio. Score 0–100 with a reason per signal, in English and Roman Urdu. |
| `RESEARCH.md` | Research plan: problem, common weaknesses, approach, dataset & evaluation plan, roadmap. |
| `RESULTS.md` | Honest test results of v1, including where it fails. |
| `SachCheck-Launcher.command` | macOS double-click launcher: starts a local server and opens the interface. |

## Quick start

**Interface:** double-click `index.html`, or on macOS double-click
`SachCheck-Launcher.command`.

**Detector CLI:**

```bash
pip install numpy pillow   # ffmpeg/ffprobe must be installed
python3 detector.py your-video.mp4
python3 detector.py your-video.mp4 --json
```

## Honest status

v1 is a **heuristic prototype, not a trained model**. The web interface
runs real on-device signal analysis in the browser (actual frames and
audio measured with canvas/WebAudio: frame change, noise, detail,
colour, brightness, compression grid, voice energy) — not a trained
model yet, and no accuracy is claimed; the trained
Urdu lip-sync forensic model is the research roadmap in `RESEARCH.md`.
Scores are indications, not proof.

## Roadmap

1. ✅ Research plan, heuristic detector v1, 3D interface, first tests
2. Urdu/Hindi dataset (real + AI, with compressed versions)
3. Urdu/Hindi lip-sync forensic model
4. Compression-augmented training, unseen-generator evaluation
5. Free public web service + API
6. Technical report with public results

## License

Free for public use. Research and educational purposes.

## Website Pages

Multi-page site (open `index.html`): Home (detector), Features, How It Works,
Research, Pricing, About, FAQ, Contact — shared `style.css` and `app.js`,
Times New Roman headings, Roboto body, 3D background and tilt cards.
