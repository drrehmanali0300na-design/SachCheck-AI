# SachCheck AI — Research Plan

**Urdu/Hindi AI Video Detection jo compression ke baad bhi kaam kare, wajah bataye, aur sab ke liye free ho.**
Researcher: Abdul Rehman (Full Stack Web Developer, Pakistan) — 2026

## 1. Masla (The Problem)

AI se bani jhooti videos ab asal lagti hain. WhatsApp aur Instagram par ye
videos croreon logon tak pohanchti hain — jhooti khabrein, fraud, aur
siyasi gumrahi isi se phailti hai. AI video detectors mojood hain (Hive,
Sensity, TrueMedia, Intel FakeCatcher), lekin phir bhi masla hal nahi hua.

## 2. Sab Detectors Ki Common Kami

1. **Naye AI par fail:** Detector sirf wohi AI pehchanta hai jis par woh
   trained hua tha. Naya model aata hai, us ke nishan alag hote hain, aur
   detector usay asal video samajh kar chor deta hai. Har naye AI ke saath
   detector purana par jata hai.
2. **Compression se nishan mit jate hain:** Video WhatsApp, Instagram ya
   YouTube par jaye to compress ho jati hai, aur detector jin bareek pixel
   nishanon ko dekhta tha wohi gayab ho jate hain.
3. **Wajah nahi batate:** Detector sirf "AI hai" ya "asal hai" kehta hai.
   News walay aur adalatein is par bharosa nahi karteen, kyun ke saboot
   nahi milta.
4. **Urdu/Hindi par kamzor:** Zyada tar research English par hai. Urdu/Hindi
   awaz wali AI videos par khaas kaam nahi hua, halanke Pakistan aur India
   mein yehi videos sab se zyada phailti hain.

## 3. Hamara Approach

Bareek pixel nishanon ke bajaye woh nishan dekho jo compression se
mit-te nahi — matlab (semantics) aur jism ki harkat ke nishan:

### 3.1 Urdu/Hindi Hont-Awaz Forensic Check (sab se bari taqat)
Awaz sun kar naapna ke hont usi lafz ki harkat kar rahe hain jo suna ja
raha hai. English par ye kaam ho raha hai, Urdu/Hindi par nahi. Ye farq
compression ke baad bhi rehta hai kyun ke ye pixel ka nahi, matlab ka
farq hai.

### 3.2 WhatsApp-Proof Score
Jawab ke saath bharose ki wajah: "ye video itni compress ho chuki hai, is
ke bawajood mera jawab itna pakka hai." Training bhi compression ke saath
hogi — detector ko WhatsApp/Instagram jaisi dabbi hui videos dikha kar
sikhaya jayega.

### 3.3 Roman Urdu Saboot Report
Report Roman Urdu mein, second ke saath: "0:12 par hont awaz se match
nahi karte, 0:20 par haath ki ungliyan ghalat hain" — tasveer par nishan,
awaz mein sunne ki sahulat, PDF download. Aam aadmi, sahafi, adalat —
sab samajh sakain.

### 3.4 Baaki signals
- Metadata / encoder markers, camera metadata ki mojoodgi
- Frame-to-frame consistency (flicker, achanak tabdeeli)
- Noise aur frequency pattern (AI video hadd se zyada smooth)
- Aankh jhapakna, ungliyan, saaye ki simt, roshni ka milan
- Awaz ki qudrati utaar-chadhao (prosody)

### 3.5 Free model
Jo features paid detectors paisay le kar dete hain (tafseeli report, batch
check, lambi video, awaz+video dono, API) — aam logon ke liye sab free,
koi limit nahi. Kamai baad mein news channels/banks/companies ki khaas
service se, aam aadmi se nahi.

## 4. Dataset Plan

| Data | Source | Target |
|---|---|---|
| Asal Urdu/Hindi videos | Apni recording, public datasets (VoxCeleb waghera) | 2,000+ clips |
| AI videos | Apni kahani videos + mukhtalif AI tools se bani | 2,000+ clips |
| Compressed versions | Har clip ke WhatsApp/Instagram/YouTube level versions | Har clip x3 |
| Hont-awaz pairs | Urdu bolne walon ki asal + AI dub ki hui videos | 500+ pairs |

Har clip ke saath label: asal/AI, AI tool ka naam (agar maloom), compression
level, zaban.

## 5. Evaluation Plan

- **Metrics:** Accuracy, Precision, Recall, F1, ROC-AUC
- **Sab se aham test — unseen AI:** Ek AI tool ki videos training se bilkul
  bahar rakho, phir test karo. Yehi asal imtihan hai, kyun ke yehi sab
  detectors ki common kami hai.
- **Compression test:** Wohi video asal quality, WhatsApp level, aur
  Instagram level par check karke score ka farq naapo.
- **False positive rate** alag se report karo — asal video ko AI kehna
  sab se khatarnak ghalti hai.
- Har result ke saath confidence interval, sirf ek number nahi.

## 6. Roadmap

- **Phase 1 (ho gaya):** Research plan, heuristic detector v1
  (`detector.py`), 3D web interface demo (`index.html`), pehla test
  (RESULTS.md).
- **Phase 2:** Dataset ikattha karna — asal + AI Urdu/Hindi clips,
  compressed versions ke saath.
- **Phase 3:** Hont-awaz milan model (lip-sync forensic) Urdu/Hindi par.
- **Phase 4:** Compression-augmented training, unseen-AI evaluation.
- **Phase 5:** Web service + free public launch, API companies ke liye.
- **Phase 6:** Research paper / technical report, results public.

## 7. Imaandari (Honest Limits)

- v1 heuristic hai, trained model nahi. Score ishara hai, saboot nahi.
- Frontend demo analysis file ke metadata/size/duration se ishara deti
  hai; asal jaanch `detector.py` aur aanay wala model karega.
- Koi detector 100% pakka nahi ho sakta. Maqsad hai: sab se zyada
  bharosa, wajah ke saath, un videos par jo asal mein phailti hain —
  Urdu/Hindi, WhatsApp-compressed.
