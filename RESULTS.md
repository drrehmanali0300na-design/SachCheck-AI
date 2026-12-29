# SachCheck AI — v1 Test Results (2026-12-29)

Imaandari se likha gaya hai: jo pass hua woh bhi, jo fail hua woh bhi.

## Test 1: Abdul ki kahani video (AI-assembled)

File: `pehli-video.mp4` — "Ek Cup Chai Ne Zindagi Badal Di"
(71.5 sec, 1080x1920, AI tasveeron par zoom/pan + Hindi narration + music)

```
AI SCORE  : 26.8 / 100
Verdict   : LIKELY REAL (Zyada imkaan hai ke asal hai)   <-- GALAT
  [metadata   ]  20.0  Metadata mojood, AI ka nishan nahi (encoder: libx264)
  [temporal   ]  25.0  Frame tabdeeli hamwar aur qudrati
  [noise      ]  25.0  Camera jaisa mustaqil noise
  [frequency  ]  25.0  Bareek tafseel theek hai
  [compression]  45.0  Qudrati compression grid nahi; frames synthetic lagte hain
  [audio      ]  30.0  Awaz mojood, 44100 Hz
```

**Natija: FAIL.** Video AI-assembled hai lekin v1 ne usay asal kaha.
Wajah saaf hai: kahani video AI tasveeron par halki harkat (zoom/pan) hai,
is liye frame tabdeeli hamwar hai, noise bhi tasveer se aata hai. Sirf
compression signal ne ishara diya ke frames synthetic hain. Yehi woh kami
hai jo RESEARCH.md mein likhi hai — bareek nishan kaafi nahi, matlab wale
nishan (hont-awaz milan, cheezon ki pehchan) chahiyein.

## Test 2: Wohi video WhatsApp level compress karke

File: wohi video 480x854, CRF 34, 1.1 MB (asal 30 MB)

```
AI SCORE  : 26.8 / 100
Verdict   : LIKELY REAL   <-- phir GALAT, score bilkul nahi badla
```

**Natija:** Compression se score nahi badla — ek taraf ye achi baat hai
(signals stable hain), doosri taraf asal masla wahi hai: signals hi is
qisam ki AI video ko pakar nahi rahe.

## Seekha kya

1. Heuristic pixel signals AI-assembled (tasveer + harkat) videos ko nahi
   pakarte. Ye v1 ki sab se bari had hai.
2. Compression signal (synthetic frames) sab se zyada kaam ka ishara tha.
3. Asal hal Phase 3 hai: Urdu/Hindi hont-awaz forensic + trained model
   jo matlab wale nishan seekhe, compression-augmented data par.

## Agla qadam

Dataset (Phase 2): asal Urdu/Hindi clips + AI clips, har ek ke compressed
versions, phir unseen-AI test ke saath model training.

## Test 3: Real on-device analysis update (2026-12-29, baad mein)

Website ab demo heuristic ki jagah asal measurements karti hai: browser
mein canvas se asal frames (har ~0.5s, max 40, 160px wide) nikal kar
frame-to-frame difference, noise residual, Laplacian/edge sharpness,
saturation, brightness stability, 8x8 blockiness naapi jati hai; audio
WebAudio se energy variation + silence ratio. Timeline ke laal nishan
asal frame anomalies (diff/noise outliers) par lagte hain. Ye on-device
signal analysis hai, trained model nahi, accuracy ka koi dawa nahi.

detector.py mein bhi wohi naye signals add hue: colour saturation,
brightness stability, audio energy/silence (asal PCM decode karke).
Wohi kahani video dobara test:

```
AI SCORE  : 32.0 / 100   (pehle 26.8 tha)
Verdict   : LIKELY REAL  <-- ab bhi GALAT
  [colour     ]  58.0  Saturation hadd se zyada (average 54%)
  [brightness ]  60.0  Roshni frame frame par badalti hai (CV 0.35)
  [compression]  45.0  Synthetic frames ka ishara
  [audio      ]  30.0  Energy variation qudrati (CV 0.43), silence 0%
```

**Natija:** Naye signals ne score sahi simt mein dhakela (26.8 -> 32.0)
aur teen signals ne AI ki taraf ishara kiya, lekin verdict ab bhi galat
hai. Wajah wahi hai: AI tasveer + zoom/pan video ke pixel signals asal
jaisay lagte hain. Asal hal trained model (Phase 3) hi hai; ye update
measurements ko asal banata hai, jadoo nahi karta.

Browser-side measurements synthetic frames par Node mein test hue:
smooth/static/saturated (AI-jaisi) frames score 65, noisy/moving
(camera-jaisi) frames score 29 — measurements sahi simt mein kaam
karte hain.
