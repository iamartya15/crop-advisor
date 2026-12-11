# IBM Bob Prompts — Crop Advisor (prepared prompts)

> **Honest note:** these prompts were prepared for IBM Bob, but the IBM Bob
> portal was unavailable during the build window, so they were not run in
> Bob and no Bob screenshots or Bob-generated code are claimed. As the
> mentor allowed, the front end was built with another AI coding tool.
> The IBM services genuinely live in this project are IBM Watson Speech
> to Text and IBM Watson Text to Speech.

**Coin budget:** 50 Bobcoins total for the whole internship project.
**Target for these 4 prompts: ≤ 25 coins.** Everything (model, data, tips,
final code) is already prepared locally in this folder, so Bob only has to
recreate a small, fully-specified app. That is what keeps the coin burn low.

## Coin-saving rules (follow strictly)

1. Paste each prompt **once, exactly as written**. Do not rephrase and resend.
2. Keep prompts small — every extra back-and-forth costs coins.
3. Do **not** ask Bob to "test again", "improve", or "explain" inside Bob.
   If the generated code has a small error, fix it by hand or ask outside Bob.
4. Do all local testing outside Bob (the local `app.py` in this folder is the
   reference — it already works).
5. One session, one project. Do not open side experiments in Bob.

---

## Prompt 1 — App skeleton with the 7 inputs (paste first)

```
Create a Streamlit app in a single file app.py titled "Crop Advisor — Smart Farming Assistant". Add number inputs for exactly these 7 fields with these ranges: Nitrogen N (0-150), Phosphorus P (0-150), Potassium K (0-210), Temperature in °C (0-50), Humidity % (0-100), Soil pH (0-14), Rainfall mm (0-300). Add one button labelled "Predict Crop". Do not add a model or prediction logic yet.
```

## Prompt 2 — Model loading, top-3 prediction and tips (paste second)

```
In app.py, load a scikit-learn model from model.pkl using joblib with st.cache_resource. The model takes features in this exact order: N, P, K, temperature, humidity, ph, rainfall, and its classes are 22 crop names. On Predict button click, use predict_proba to show the top 3 crops with confidence percent and a progress bar for each. Below the results, show a one-line fertilizer tip for the top crop from a Python dictionary named CROP_TIPS defined in the same file, with one short tip for each of these crops: rice, maize, chickpea, kidneybeans, pigeonpeas, mothbeans, mungbean, blackgram, lentil, pomegranate, banana, mango, grapes, watermelon, muskmelon, apple, orange, papaya, coconut, cotton, jute, coffee.
```

## Prompt 3 — UI polish (paste third, only if coins are comfortable)

```
Polish app.py UI only, do not change any logic: use st.set_page_config with title "Crop Advisor" and a wheat emoji icon, arrange N, P, K inputs in three columns and the remaining four inputs in two columns, add a few Hindi labels in brackets next to the English headings, show the best crop in a st.success box, tips in a st.info box, and add a footer line: "Built with IBM Bob · AICTE-Edunet IBM SkillsBuild AI Internship".
```

## Prompt 4 — Run / deployment help (paste last, only if needed)

```
Give me the exact terminal commands to run this Streamlit app locally and the contents of requirements.txt for it. The app uses streamlit, scikit-learn, pandas, joblib and numpy. Keep the answer short, commands only.
```

---

## After Bob generates the code

1. Compare Bob's `app.py` with the local reference `app.py` in this folder —
   the local one is tested and working; prefer it if Bob's version differs
   in logic.
2. Put `model.pkl` and `model_info.json` next to `app.py` (already trained —
   do **not** ask Bob to train a model, that wastes coins).
3. Run locally: `streamlit run app.py` and take the screenshots needed for
   the PPT (input screen, prediction output, Bob workspace).
4. Push `app.py`, `model.pkl`, `model_info.json`, `requirements.txt`,
   `.env.example` and `README.md` to GitHub. **Never** push a real `.env`
   file or any API key.
