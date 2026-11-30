# SignSetu

**Every sign heard. Every word seen.** A two-way Indian Sign Language ⇄ voice interpreter for hospital, bank and government counters. Built for Design for Bharat 2026.

## Run

```bash
npm install
cp .env.example .env.local   # NEXT_PUBLIC_MOCK=1 uses the mock engine
npm run dev
```

## Structure

- `src/app/page.tsx`: landing page
- `src/app/(app)/setup`: choose setting + language
- `src/components/`: UI (Sayan)
- `src/lib/engine/`: camera, recognition, voice (Ankit) — UI only imports from `@/lib/engine`
- `src/data/phrases.json`: 15 OPD phrases with en/hi/bn text
