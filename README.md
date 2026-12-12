<div align="center">
  <h1>🌾 Crop Advisor — Smart Farming Assistant</h1>
  <p><strong>Enter 7 soil and weather values, get the top 3 crops your field is best suited for — with confidence scores and a farming tip.</strong></p>
  <p><em>Built for the AICTE–Edunet Foundation IBM SkillsBuild Internship on AI (Nov–Dec 2026), IBM Watson Speech to Text and Text to Speech are live in the deployed app; the IBM Bob portal was unavailable during the build, so the front end was built with another AI tool as the mentor allowed (see Mentor checklist).</em></p>

  [![Streamlit](https://img.shields.io/badge/Streamlit-App-FF4B4B?logo=streamlit&logoColor=white)](https://streamlit.io/)
  [![scikit-learn](https://img.shields.io/badge/scikit--learn-Random%20Forest-F7931E?logo=scikit-learn&logoColor=white)](https://scikit-learn.org/)
  [![Python](https://img.shields.io/badge/Python-3.x-3776AB?logo=python&logoColor=white)](https://www.python.org/)
  [![Test accuracy](https://img.shields.io/badge/Test%20accuracy-99.55%25-brightgreen)](#model-performance)
</div>

<br />

| | |
|---|---|
| **Repository** | https://github.com/iamartya15/crop-advisor |
| **Live app** | https://crop-advisor-chi.vercel.app |
| **Run it** | `streamlit run app.py` (see [Run it locally](#run-it-locally)) |
| **Full demo video** | [Watch the 25-second walkthrough (MP4)](https://drive.google.com/file/d/1ZXS2ZJxExBVCqeIq7A-b2SiJbKX1kRv6/view) |
| **All README media** | [Screenshots, GIF and video (Google Drive folder)](https://drive.google.com/drive/folders/1SMsAQPBpSksZCSU6XaUC9eKltHwwYPmG) |

Updated presentation: Crop_Advisor_PPT_FINAL_v3.pptx (template-structured updated presentation; live link and IBM Watson Speech; the form-submitted PPT could not be replaced).

Farmers often choose crops by habit or guesswork, which leads to poor yield when the crop does not match the soil and climate. **Crop Advisor** solves this: the farmer enters 7 simple values — soil Nitrogen, Phosphorus, Potassium, temperature, humidity, soil pH and rainfall — and a Random Forest model instantly recommends the **top 3 most suitable crops** with confidence scores, plus a practical fertilizer tip for the best crop. The UI is in English with Hindi labels, because the farmers it is built for read both.

This README documents everything in the project, **including what works and what does not**, with screenshots captured from the app running locally on **7 December 2026**, and the live web version upgraded on **11 December 2026** with IBM Watson voice services, a live voice assistant, and a full professional UI/UX redesign (sticky navigation, tool-first hero with sample presets, ranked result cards with an evidence line, labelled assistant entry points). The complete web app source now lives in [`web-app/`](web-app/).

**Status legend:** ✅ Working (verified by running it) · ⚠️ Partial / with conditions · ❌ Not working / not available

---

## Table of contents

1. [Demo video and animated tour](#demo-video-and-animated-tour)
2. [Feature list A–Z](#feature-list-az)
3. [Screenshots](#screenshots)
4. [What works (verified)](#what-works-verified-7-dec-2026)
5. [What does NOT work / partial](#what-does-not-work--partial-honest-list)
6. [Model performance](#model-performance)
7. [Project structure](#project-structure)
8. [Tech stack](#tech-stack)
9. [Run it locally](#run-it-locally)
10. [Environment variables](#environment-variables)

---

## Demo video and animated tour

**Walkthrough video (25 s, MP4):** the input form → a real prediction (Rice, 99.0% confidence) → input validation → the headless test output → the app source → the app on a phone screen.

▶️ **[Watch / download the walkthrough](https://drive.google.com/file/d/1ZXS2ZJxExBVCqeIq7A-b2SiJbKX1kRv6/view)** · [Direct MP4 link](https://drive.google.com/uc?export=view&id=1ZXS2ZJxExBVCqeIq7A-b2SiJbKX1kRv6)

### Animated tour (GIF)

<img src="https://drive.google.com/uc?export=view&id=1RxQ6UOCINmP6lerBSDz6xxCL_KWylpXE" alt="Crop Advisor animated tour: filling the form and getting a prediction" width="640" />

---

## Feature list A–Z

| Feature | What it does | Status |
|---|---|---|
| Live voice conversation | One tap on the **Live** pill starts a continuous spoken conversation: you speak, the assistant answers in voice, then listens again automatically, until you tap Stop. Listening / thinking / speaking states are shown, and tapping the orb while it speaks barges in | ✅ |
| IBM Watson Speech to Text | Real IBM Cloud service (Lite plan, us-south) converts voice questions to text through the `/api/stt` serverless backend; browser Web Speech is the fallback | ✅ |
| IBM Watson Text to Speech | Real IBM Cloud service (Lite plan, us-south) speaks the assistant's replies through the `/api/tts` serverless backend; browser speechSynthesis is the fallback | ✅ |
| Ask-anything chat assistant | Chat popup answers farming and general questions in Hindi, Hinglish or English via an NVIDIA NIM language model (`/api/chat`), with the form values and model top-3 as context; built-in dataset answers are the fallback | ✅ |
| Live web app | https://crop-advisor-chi.vercel.app — static frontend plus Vercel serverless backend, never sleeps, no login | ✅ |
| Crop tips for all 22 crops | A `CROP_TIPS` dictionary holds one fertilizer / farming-practice tip per crop; the tip for the top recommendation is shown in an info box | ✅ |
| English UI with Hindi labels | Headings and inputs carry Hindi text alongside English (e.g. "Temperature — तापमान") for farmer-friendliness | ✅ |
| Headless test (`test_predict.py`) | Runs 3 sample soil profiles through the prediction logic without the server and asserts every top crop has a tip. Passed on 7 Dec 2026: rice 99.0%, chickpea 100.0%, banana 99.5% | ✅ |
| Input validation | Friendly error messages for out-of-range values (verified live: temperature 0 → "Temperature looks too low — please check the value."); the widgets also enforce ranges | ✅ |
| Local Random Forest inference | `predict_proba` on a 200-tree Random Forest; top-3 crops with confidence % and progress bars; best crop in a success box | ✅ |
| Model info caption | The app shows model name, test accuracy (99.55%), training rows (2,200) and crop count (22) from `model_info.json` | ✅ |
| Model loading from `model.pkl` | If `model.pkl` exists it is loaded with joblib (cached). Verified: after training, the restarted app predicted from the saved model | ✅ |
| Model training script (`train_model.py`) | Compares Random Forest vs Logistic Regression on an 80/20 stratified split, refits the best model on the full data, writes `model.pkl` + `model_info.json`. Verified: RF 99.55%, LR 97.27% — exactly the numbers in `model_info.json` | ✅ |
| `model.pkl` shipped in the repo | The trained model file is **not** committed; it is generated locally by `train_model.py` (or by the startup fallback below) | ❌ not in repo (by design) |
| Seven inputs with ranges | N 0–150, P 0–150, K 0–210, temperature 0–50 °C, humidity 0–100%, pH 0–14, rainfall 0–300 mm, in a 3-column + 2-column layout | ✅ |
| Single-page Streamlit UI | Centered layout, wheat icon, soil-nutrients and weather sections, one Predict button | ✅ |
| Startup fallback training | If `model.pkl` is absent, the app trains the same Random Forest from `Crop_recommendation.csv` at startup, so a fresh clone (or Streamlit Cloud) works with no setup. Verified on a clean copy | ✅ |
| watsonx cloud inference | The code is structured for IBM watsonx: `watsonx_configured()` checks `WATSONX_API_KEY` / `WATSONX_PROJECT_ID` / `WATSONX_URL` from `.env`. But the watsonx branch of `predict_top3()` is a **placeholder hook** — it falls back to local inference. No real watsonx scoring call exists yet | ⚠️ stub |

---

## Screenshots

*Captured from the app running locally on 7 Dec 2026. Click any screenshot to open the full-resolution file.*

#### The form — 7 inputs, English with Hindi labels ✅

<a href="https://drive.google.com/file/d/1XWUOokBeDu0u6fHL_cg3grSwQh1qNvth/view"><img src="https://drive.google.com/thumbnail?id=1XWUOokBeDu0u6fHL_cg3grSwQh1qNvth&sz=w1280" alt="Crop Advisor input form" width="880" /></a>

#### A real prediction — rice-like profile → Rice at 99.0% confidence, with tip ✅

Values used: N 90, P 42, K 43, temperature 20.9 °C, humidity 82%, pH 6.5, rainfall 202.9 mm. Top 3: Rice 99.0%, Jute 1.0%, Pomegranate 0.0%.

<a href="https://drive.google.com/file/d/1pArmurroMoUrdwE2MlIoJ_tPGnOpyH4E/view"><img src="https://drive.google.com/thumbnail?id=1pArmurroMoUrdwE2MlIoJ_tPGnOpyH4E&sz=w1280" alt="Crop Advisor prediction result" width="880" /></a>

#### Input validation — a friendly error instead of a wrong answer ✅

<a href="https://drive.google.com/file/d/1588PNe-rxk3d29LF0k8jeIyue0l8BT29/view"><img src="https://drive.google.com/thumbnail?id=1588PNe-rxk3d29LF0k8jeIyue0l8BT29&sz=w1280" alt="Crop Advisor validation error" width="880" /></a>

#### Headless test output — `python test_predict.py` ✅

<a href="https://drive.google.com/file/d/1WevqSrULfTllcEDBY4ztA-99xbKduz-l/view"><img src="https://drive.google.com/thumbnail?id=1WevqSrULfTllcEDBY4ztA-99xbKduz-l&sz=w1280" alt="test_predict.py output" width="880" /></a>

#### The app on a phone — form and prediction ✅

<a href="https://drive.google.com/file/d/1Igp8h4iKmtTu7SEBYKB8j_Jg6Lw6eEGR/view"><img src="https://drive.google.com/thumbnail?id=1Igp8h4iKmtTu7SEBYKB8j_Jg6Lw6eEGR&sz=w1280" alt="Crop Advisor form on mobile" width="360" /></a>
<a href="https://drive.google.com/file/d/1YSU2zf3Kg5-L0ASEbZNVpohWqqIU1WqJ/view"><img src="https://drive.google.com/thumbnail?id=1YSU2zf3Kg5-L0ASEbZNVpohWqqIU1WqJ&sz=w1280" alt="Crop Advisor prediction on mobile" width="360" /></a>

#### Source — `app.py` (first 42 lines)

<a href="https://drive.google.com/file/d/1aZLiKRvAyKpmrJJePXhccnCwqY0p9HJe/view"><img src="https://drive.google.com/thumbnail?id=1aZLiKRvAyKpmrJJePXhccnCwqY0p9HJe&sz=w1280" alt="app.py source code" width="880" /></a>

---

## What works (verified, 7 Dec 2026)

| # | Feature | Evidence |
|---|---------|----------|
| 1 | App starts and renders | `streamlit run app.py` on a clean copy; the form rendered with the model-info caption (Random Forest · 99.55% · 2,200 samples · 22 crops) |
| 2 | Real prediction in the UI | Filled the rice-like profile and clicked Predict: "Best crop for your field: Rice", top-3 with confidence bars, and the rice tip |
| 3 | Same prediction on mobile layout | The full flow repeated at a 390px phone viewport; Rice result returned |
| 4 | Input validation | Temperature set to 0 produced the error "Temperature looks too low — please check the value." and no prediction |
| 5 | Headless tests | `python test_predict.py` → "All headless tests passed." (rice 99.0%, chickpea 100.0%, banana 99.5%; a tip exists for every top crop) |
| 6 | Training script | `python train_model.py` → Random Forest 99.55%, Logistic Regression 97.27%, wrote `model.pkl` (7.7 MB) and `model_info.json` |
| 7 | Startup fallback | With no `model.pkl` present, the app trained from `Crop_recommendation.csv` at startup and predicted normally |
| 8 | Saved-model path | After training, the restarted app loaded `model.pkl` and predicted Rice for the same profile |

## What does NOT work / partial (honest list)

| # | Item | Status | Detail |
|---|------|--------|--------|
| 1 | IBM AutoAI / watsonx inference | ❌ | Not used. AutoAI needs a Cloud Object Storage instance, which IBM refused on the free trial account without a paid card-backed account, so it was honestly dropped. The IBM services actually used are Watson Speech to Text and Watson Text to Speech (both live, verified). The Streamlit `app.py` still carries a watsonx-ready `.env` hook that falls back to the local model. |
| 2 | `model.pkl` in the repo | ❌ | Not committed (7.7 MB binary). Generate it with `python train_model.py`, or just run the app — the startup fallback trains the identical model from the CSV. |
| 3 | Live deployment | ✅ | Live at https://crop-advisor-chi.vercel.app (Vercel). The web version runs a compact Random Forest (30 trees, max depth 8) exported to JavaScript, measured at the same 99.55% test accuracy; the Streamlit version in this repo runs the full 200-tree model. |
| 4 | License | ❌ | This repository has no LICENSE file. |

---

## Model performance

Trained on the **Crop Recommendation dataset** — 2,200 samples, 7 features, 22 crop classes (rice, maize, chickpea, kidneybeans, pigeonpeas, mothbeans, mungbean, blackgram, lentil, pomegranate, banana, mango, grapes, watermelon, muskmelon, apple, orange, papaya, coconut, cotton, jute, coffee). 80/20 train-test split, stratified. Both numbers below were reproduced by running `train_model.py` on 7 Dec 2026.

| Model | Test Accuracy |
|---|---|
| **Random Forest** (shipped) | **99.55%** |
| Logistic Regression | 97.27% |

## Project structure

```
crop-advisor/
├── app.py                  # Streamlit app (UI + prediction + tips)
├── Crop_recommendation.csv # Dataset (2,200 rows, 22 crops)
├── model_info.json         # Feature order, labels, accuracy, trained date
├── train_model.py          # Training script (RF vs LR comparison)
├── test_predict.py         # Headless prediction tests
├── requirements.txt
├── .env.example            # watsonx placeholders — never commit real keys
├── BOB_PROMPTS.md          # Prepared IBM Bob prompts (portal unavailable — see Mentor checklist)
├── web-app/                # Live web app source (deployed on Vercel)
│   ├── index.html          # Page + design system (mobile-first, Hindi + English)
│   ├── app.js              # Prediction UI logic + tips for 22 crops
│   ├── assistant.js        # Chat assistant + live voice mode + languages
│   ├── model.js            # Compact Random Forest (30 trees) for the browser
│   ├── api/chat.js         # Serverless chat endpoint (NVIDIA NIM)
│   ├── api/stt.js          # Serverless endpoint: IBM Watson Speech to Text
│   ├── api/tts.js          # Serverless endpoint: IBM Watson Text to Speech
│   └── .env.example        # Env var names only — real keys stay in Vercel
└── README.md
```

Note: `model.pkl` (the trained Random Forest) is generated locally by `train_model.py` and is not stored in this repository. When `model.pkl` is absent — for example on Streamlit Cloud — `app.py` trains the same model from `Crop_recommendation.csv` at startup, so the deployed app works exactly the same.

## Architecture (live web version)

```text
Farmer (form values / voice / chat)
        |
        v
Frontend on Vercel (HTML + CSS + JavaScript, Hindi labels)
  |-- Random Forest model in the browser -> top-3 crops + confidence
  |-- Chat popup + Live voice mode
        |
        v
Vercel serverless backend (API keys stay server-side)
  |-- /api/chat -> NVIDIA NIM language model (assistant answers)
  |-- /api/stt  -> IBM Watson Speech to Text (voice -> text)
  |-- /api/tts  -> IBM Watson Text to Speech (text -> voice)
```

Guardrails: the assistant gives general farming guidance, advises following pesticide label instructions and local agriculture officers for chemical doses, adds a disclaimer for medical/legal/financial specifics, and never invents live mandi prices or weather forecasts.

---

## Tech stack

| Layer | Technology |
|---|---|
| Live frontend | HTML, CSS, JavaScript on Vercel (Hindi labels, mobile-first) |
| Live backend | Vercel serverless functions (`/api/chat`, `/api/stt`, `/api/tts`) |
| IBM services (live) | IBM Watson Speech to Text + IBM Watson Text to Speech (Lite, us-south) |
| Chat AI | NVIDIA NIM language model |
| ML Model | scikit-learn Random Forest — 200 trees (Streamlit) / compact 30 trees in browser (web), 99.55% test accuracy |
| Dataset | Crop Recommendation — 2,200 samples, 7 features, 22 crops |
| Data handling | pandas, NumPy |
| Model storage | joblib (`model.pkl`) |
| Streamlit app | `app.py` in this repo (local run) |
| IBM Bob | Portal unavailable during build; front end built with another AI tool as mentor allowed — no Bob code/screenshots claimed |

## Run it locally

```bash
git clone https://github.com/iamartya15/crop-advisor.git
cd crop-advisor
pip install -r requirements.txt
streamlit run app.py
```

Then open the local URL shown in the terminal (default http://localhost:8501), enter your soil and weather values, and click **Predict Crop**.

To retrain the model and run the headless check:

```bash
python train_model.py   # trains on Crop_recommendation.csv and writes model.pkl
python test_predict.py  # headless sanity check of predictions
```

## Environment variables

Names only — real values live in Vercel Environment Variables / local `.env`, never in this repo (see `.env.example` for placeholders):

| Variable | Used by |
|---|---|
| `IBM_STT_API_KEY`, `IBM_STT_URL` | `/api/stt` — IBM Watson Speech to Text |
| `IBM_TTS_API_KEY`, `IBM_TTS_URL` | `/api/tts` — IBM Watson Text to Speech |
| `NVIDIA_API_KEY` | `/api/chat` — NVIDIA NIM language model |
| `WATSONX_API_KEY`, `WATSONX_PROJECT_ID`, `WATSONX_URL` | Optional future watsonx hook in Streamlit `app.py` |

Without the IBM/NVIDIA keys the web app still predicts crops and answers from its built-in dataset; voice falls back to the browser's Web Speech API.

**Disclaimer:** Educational internship project. Confirm recommendations with local agricultural experts and soil testing before sowing.

---

## Author

**Amartya Kushwaha** — B.Tech CSE (AI & ML), R.R. Institute of Modern Technology, Lucknow.
AICTE–Edunet IBM SkillsBuild AI Internship, Nov–Dec 2026.
GitHub: [@iamartya15](https://github.com/iamartya15)

---

*Screenshots, the GIF and the walkthrough video in this README were captured on 7 December 2026 from the app running locally (a clean copy, installed from `requirements.txt`), and are hosted in a [public Google Drive folder](https://drive.google.com/drive/folders/1SMsAQPBpSksZCSU6XaUC9eKltHwwYPmG) because this repository's upload path does not accept image binaries. Feature status was verified by running the app, the training script and the headless tests; anything not verified is marked ⚠️ or ❌ above instead of being claimed as working.*
