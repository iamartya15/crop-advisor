# Crop Advisor — Web App (live version)

Source of the live site: https://crop-advisor-chi.vercel.app

- `index.html` — page, design system and layout (mobile-first, Hindi + English)
- `app.js` — crop prediction UI logic and growing tips for all 22 crops
- `model.js` — compact Random Forest (30 trees) exported for the browser, 99.55% test accuracy
- `assistant.js` — chat assistant, live voice mode, language selection
- `api/chat.js` — serverless chat endpoint (NVIDIA NIM)
- `api/stt.js` — serverless speech-to-text endpoint (IBM Watson Speech to Text)
- `api/tts.js` — serverless text-to-speech endpoint (IBM Watson Text to Speech)

API keys live only in Vercel Environment Variables (see `.env.example` for names).
Deploy: push this folder to a Vercel project as the root directory, set the
environment variables, and deploy to Production. No build step is needed.
