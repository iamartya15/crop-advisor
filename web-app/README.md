# Crop Advisor — Web App (live version)

Source of the live site: https://crop-advisor-chi.vercel.app
Repository: https://github.com/iamartya15/crop-advisor

- `index.html` — page, design system and layout (mobile-first, clean slate/emerald/teal palette, professional English with Devanagari Hindi labels)
- `app.js` — crop prediction UI logic and growing tips for all 22 crops
- `model.js` — compact Random Forest (30 trees) exported for the browser, 99.55% test accuracy
- `assistant.js` — Crop Assistant chat (full-screen sheet on mobile), live voice mode, language selection, error cards with retry, session history
- `api/chat.js` — serverless chat endpoint (NVIDIA NIM)
- `api/stt.js` — serverless speech-to-text endpoint (IBM Watson Speech to Text)
- `api/tts.js` — serverless text-to-speech endpoint (IBM Watson Text to Speech)

## Architecture

```text
Farmer (form values / voice / chat)
        |
        v
Frontend on Vercel (HTML + CSS + JavaScript, Hindi labels)
  |-- Random Forest model in the browser -> top-3 crops + confidence
  |-- Crop Assistant chat + Live voice mode
        |
        v
Vercel serverless backend (API keys stay server-side)
  |-- /api/chat -> NVIDIA NIM language model (assistant answers)
  |-- /api/stt  -> IBM Watson Speech to Text (voice -> text)
  |-- /api/tts  -> IBM Watson Text to Speech (text -> voice)
```

English voice runs on IBM Watson; Hindi and other Indian languages use
browser speech, because IBM Watson has no Hindi voice.

## Mentor checklist (summary)

1. Real IBM services live and named: IBM Watson Speech to Text + Text to Speech.
2. Frontend (HTML/CSS/JS), backend (Vercel serverless) and every IBM service named above and on the site.
3. Architecture/flow shown above and on the site.
4. GitHub + live links at the top of this file and in the site footer.
5. Guardrails/disclaimer on the site and inside the assistant.
6. IBM Bob: portal unavailable during the build, front end built with another AI tool as the mentor allowed; no Bob screenshots/code claimed.
7. IBM AutoAI not used (needs card-backed paid storage); mentor rule of at least one IBM service is met by Watson Speech.
8. Dataset: Crop Recommendation, 2,200 samples, 22 crops. Model: Random Forest, 99.55% test accuracy.
9. No real keys in the repo; `.env.example` placeholders only, real values in Vercel Environment Variables.

API keys live only in Vercel Environment Variables (see `.env.example` for names).
Deploy: push this folder to a Vercel project as the root directory, set the
environment variables, and deploy to Production. No build step is needed.
