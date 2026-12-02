# SignSetu

**Every sign heard. Every word seen.**

A two-way Indian Sign Language ⇄ voice interpreter built as a Progressive Web App. Designed for hospital OPD counters where patients who are Deaf or hard of hearing communicate with doctors and staff. Built for Design for Bharat 2026.

---

## What it does

| Direction | How it works |
|---|---|
| Patient → Doctor | Patient shows an ISL hand sign to the camera. The app recognises the gesture and speaks the phrase aloud to the doctor. |
| Doctor → Patient | Doctor speaks into the microphone. The app matches the speech to a known phrase and displays the ISL sign video to the patient. |

Supports **English, Hindi, and Bengali**. After the first load, sign → voice works fully offline (PWA with service worker caching). Voice → sign uses the browser's speech recognition, which needs internet; staff quick replies work offline.

---

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

`.env.local` has `NEXT_PUBLIC_MOCK=1` by default, which runs a mock engine (no camera required). Remove that line or set it to `0` to use the real MediaPipe + KNN engine.

---

## Building for production

```bash
npm run build
npm start
```

The production build uses the real engine. Make sure `NEXT_PUBLIC_MOCK` is not set (or is `0`) in your production environment.

---

## Collecting training data

The classifier needs real recordings to recognise gestures accurately. Use the built-in recorder:

```bash
npm run dev   # must be running in development mode
```

Open [http://localhost:3000/record](http://localhost:3000/record) and record **20 samples per phrase**. Each recording captures 2 seconds of hand landmark frames. Training data is saved automatically to `src/data/samples/` and `src/data/training.json` is rebuilt on every save.

To rebuild `training.json` manually from existing samples:

```bash
npm run rebuild
```

To regenerate synthetic seed data (for testing without recordings):

```bash
npm run seed
```

---

## Project structure

```
src/
├── app/
│   ├── page.tsx              # Landing page
│   ├── (app)/setup/          # Language + role selection
│   ├── record/               # Dev-only sample recorder
│   └── api/record/           # Dev-only API: save samples, rebuild training
├── components/
│   └── app/                  # UI components (SignCard, CameraView, etc.)
├── lib/
│   ├── engine/
│   │   ├── index.ts          # Public API — switches between mock and real engine
│   │   ├── real.ts           # Real engine (MediaPipe + KNN + Web Speech)
│   │   ├── mock.ts           # Mock engine for UI development
│   │   ├── camera.ts         # MediaPipe HandLandmarker setup (numHands: 2)
│   │   ├── recognizer.ts     # KNN classifier with temporal smoother
│   │   ├── normalise.ts      # 84-dim two-hand landmark normalisation
│   │   └── voice.ts          # TTS (speak) + STT (listen) via Web Speech API
│   └── voice.ts              # speakNatural helper
├── data/
│   ├── phrases.json          # 20 OPD phrases (en/hi/bn) with clip filenames
│   ├── training.json         # Classifier training vectors (auto-generated)
│   └── samples/              # Raw recorded samples per phrase
public/
├── clips/                    # ISL sign videos (.mp4), one per phrase
├── sw.js                     # Service worker (offline caching)
└── icon/                     # PWA icons
scripts/
├── rebuild-training.mjs      # Rebuilds training.json from samples/
└── seed-training.mjs         # Generates synthetic training data
```

---

## How the classifier works

1. **Capture** — MediaPipe HandLandmarker detects up to 2 hands at 30+ fps using GPU acceleration.
2. **Normalise** — Each frame is converted to an 84-dimension vector: 21 landmarks × (x, y) × 2 hands. Each hand is translated to wrist origin and scaled by wrist-to-middle-MCP distance. Missing hand = 42 zeros.
3. **Classify** — K-Nearest Neighbours (K=5) over the training vectors using L2 distance.
4. **Smooth** — A 20-frame sliding window requires 60% agreement before emitting a result, preventing flickering.

---

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Hand tracking | MediaPipe Tasks Vision (WASM + GPU delegate) |
| Classifier | KNN, implemented in TypeScript |
| Speech | Web Speech API (TTS + STT) |
| Styling | Tailwind CSS |
| Offline | Service Worker with clip video caching |
| Type checking | TypeScript (strict) |

---

## Team

- **Ankit** — engine, classifier, data pipeline, service worker
- **Sayan** — UI components, design system
