# 🌾 Crop Advisor — Smart Farming Assistant

An AI-powered web app that recommends the best crop to grow based on soil
nutrients and weather conditions. Built for the **AICTE–Edunet Foundation
IBM SkillsBuild Internship on AI** (Nov–Dec 2026), using **IBM Bob** as the
development partner.

## Problem Statement

Farmers often choose crops by habit or guesswork, which leads to poor yield
when the crop does not match the soil and climate. **Crop Advisor** solves
this: the farmer enters 7 simple values — soil Nitrogen, Phosphorus,
Potassium, temperature, humidity, soil pH and rainfall — and a machine
learning model instantly recommends the **top 3 most suitable crops** with
confidence scores, plus a practical fertilizer tip for the best crop.

## Features

- 7 easy inputs (N, P, K, temperature, humidity, pH, rainfall) with
  validation and sensible ranges
- Top 3 crop recommendations with confidence % and visual bars
- One-line fertilizer / farming-practice tip for the recommended crop
  (all 22 crops covered)
- English UI with Hindi labels for farmer-friendliness
- Runs fully locally with the trained model; structured so an IBM watsonx
  endpoint can replace local inference later via `.env` variables
  (`WATSONX_API_KEY`, `WATSONX_PROJECT_ID`, `WATSONX_URL`)

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend / App | Streamlit |
| ML Model | scikit-learn Random Forest (200 trees) |
| Data handling | pandas, NumPy |
| Model storage | joblib (`model.pkl`) |
| Development partner | IBM Bob |
| Cloud-ready | IBM watsonx (optional, via `.env`) |

## Model Performance

Trained on the **Crop Recommendation dataset** — 2,200 samples, 7 features,
22 crop classes (rice, maize, chickpea, kidneybeans, pigeonpeas, mothbeans,
mungbean, blackgram, lentil, pomegranate, banana, mango, grapes, watermelon,
muskmelon, apple, orange, papaya, coconut, cotton, jute, coffee).
80/20 train-test split, stratified:

| Model | Test Accuracy |
|---|---|
| **Random Forest** (shipped) | **99.55%** |
| Logistic Regression | 97.27% |

## Project Structure

```
crop-advisor/
├── app.py                  # Streamlit app (UI + prediction + tips)
├── Crop_recommendation.csv # Dataset (2,200 rows, 22 crops)
├── model_info.json         # Feature order, labels, accuracy, trained date
├── train_model.py          # Training script (RF vs LR comparison)
├── test_predict.py         # Headless prediction tests
├── requirements.txt
├── .env.example            # watsonx placeholders — never commit real keys
├── BOB_PROMPTS.md          # Exact prompts used inside IBM Bob
└── README.md

Note: `model.pkl` (the trained Random Forest) is generated locally by
`train_model.py` and is not stored in this repository. When `model.pkl` is
absent — for example on Streamlit Cloud — `app.py` trains the same model
from `Crop_recommendation.csv` at startup, so the deployed app works
exactly the same.
```

## How to Run Locally

```bash
pip install -r requirements.txt
streamlit run app.py
```

Then open the local URL shown in the terminal (default
http://localhost:8501), enter your soil and weather values, and click
**Predict Crop**.

To retrain the model:

```bash
python train_model.py   # trains on Crop_recommendation.csv (in this folder) and writes model.pkl
python test_predict.py  # headless sanity check of predictions
```

## Screenshots

<!-- TODO: add screenshots before final submission -->
- ![Input screen](screenshots/input.png) — *placeholder: app input form*
- ![Prediction output](screenshots/output.png) — *placeholder: top-3 result with tip*
- ![IBM Bob workspace](screenshots/bob.png) — *placeholder: project open in IBM Bob*

## Author

**Amartya Kushwaha** — B.Tech CSE (AI & ML), R.R. Institute of Modern
Technology, Lucknow
AICTE–Edunet IBM SkillsBuild AI Internship, Nov–Dec 2026
