"""Crop Advisor — Smart Farming Assistant

Streamlit app that recommends the best crops for given soil and weather
conditions using a Random Forest model trained on the Crop Recommendation
dataset (2,200 rows, 22 crops, test accuracy 99.55%).

Inference modes:
- Default: fully local, loads model.pkl (no internet, no keys needed).
- Optional: if WATSONX_API_KEY / WATSONX_PROJECT_ID / WATSONX_URL are set in
  a .env file, the predict_with_watsonx() hook can be wired to a deployed
  watsonx model later. No real keys are stored in this repo — see .env.example.

Built for the AICTE-Edunet IBM SkillsBuild AI Internship. IBM Bob portal was
unavailable during the build window, so the front end was built with another
AI coding tool, as the mentor allowed. IBM Watson Speech services are live
in the deployed web app.
"""

import json
import os
from pathlib import Path

import joblib
import numpy as np
import streamlit as st

BASE = Path(__file__).resolve().parent
FEATURES = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]

# ---------------------------------------------------------------------------
# Fertilizer / practice tips (rule-based, one line per crop)
# ---------------------------------------------------------------------------
CROP_TIPS = {
    "rice": "Keep the field flooded with 2-5 cm standing water; apply urea in 3 split doses.",
    "maize": "Apply NPK 120:60:40 kg/ha; keep the field weed-free for the first 40 days.",
    "chickpea": "Needs very little nitrogen; add phosphorus and treat seed with Rhizobium culture.",
    "kidneybeans": "Use well-drained soil and balanced NPK; avoid waterlogging at flowering.",
    "pigeonpeas": "Deep, well-drained soil works best; apply 20:50 kg/ha NP at sowing.",
    "mothbeans": "Very drought-hardy; sow with the first monsoon rain and add a light dose of phosphorus.",
    "mungbean": "Short-duration crop; apply 20:40 kg/ha NP and harvest pods in 2-3 pickings.",
    "blackgram": "Grows well on residual moisture; add phosphorus and sulphur for better pod filling.",
    "lentil": "Cool-season crop; apply 20:40 kg/ha NP and one light irrigation at flowering.",
    "pomegranate": "Needs well-drained soil and drip irrigation; prune regularly for good fruit size.",
    "banana": "Heavy feeder — apply NPK in splits with plenty of organic manure and regular irrigation.",
    "mango": "Plant in deep, well-drained soil; apply manure after harvest and prune dead wood yearly.",
    "grapes": "Needs pruning twice a year and controlled irrigation; use trellis support for vines.",
    "watermelon": "Sandy loam is ideal; give frequent light irrigation but stop near ripening for sweetness.",
    "muskmelon": "Warm, dry weather at ripening gives sweet fruit; avoid wetting the vines while watering.",
    "apple": "Needs winter chilling; plant on slopes with good drainage and prune every dormant season.",
    "orange": "Apply NPK with zinc and iron micronutrients; keep the basin weed-free and mulched.",
    "papaya": "Very sensitive to waterlogging; plant on raised beds and feed NPK monthly in splits.",
    "coconut": "Apply NPK plus 25 kg organic manure per palm yearly; irrigate regularly in summer.",
    "cotton": "Apply NPK 120:60:60 kg/ha in splits; monitor closely for bollworm from day 45.",
    "jute": "Needs standing water at early growth; apply nitrogen in two splits for tall, fine fibre.",
    "coffee": "Grows best under shade; mulch heavily and apply NPK in two splits before the monsoon.",
}


# ---------------------------------------------------------------------------
# Model loading and prediction
# ---------------------------------------------------------------------------
def _train_from_csv():
    """Fallback for cloud deployment: if model.pkl is not present (it is a
    binary file and is not stored in GitHub), train the same Random Forest
    on the bundled dataset. Takes only a few seconds for 2,200 rows."""
    import pandas as pd
    from sklearn.ensemble import RandomForestClassifier

    df = pd.read_csv(BASE / "Crop_recommendation.csv")
    model = RandomForestClassifier(n_estimators=200, random_state=42, n_jobs=-1)
    model.fit(df[FEATURES], df["label"])
    return model


@st.cache_resource
def load_model():
    pkl = BASE / "model.pkl"
    if pkl.exists():
        model = joblib.load(pkl)
    else:
        model = _train_from_csv()
    info = json.loads((BASE / "model_info.json").read_text(encoding="utf-8"))
    return model, info


def predict_top3_local(model, values: dict) -> list:
    """Return [(crop, confidence_percent), ...] top 3 from the local model."""
    x = np.array([[values[f] for f in FEATURES]], dtype=float)
    proba = model.predict_proba(x)[0]
    classes = list(model.classes_)
    top_idx = np.argsort(proba)[::-1][:3]
    return [(classes[i], round(float(proba[i]) * 100, 1)) for i in top_idx]


def watsonx_configured() -> bool:
    """True only if all watsonx .env variables are present (optional mode)."""
    return all(
        os.getenv(k) for k in ("WATSONX_API_KEY", "WATSONX_PROJECT_ID", "WATSONX_URL")
    )


def predict_top3(values: dict, model) -> list:
    """Prediction entry point.

    Default and only active path today: local model.pkl inference.
    When a watsonx deployment is ready, replace the body of the watsonx
    branch with an authenticated scoring call to WATSONX_URL using
    WATSONX_API_KEY and WATSONX_PROJECT_ID from the environment.
    """
    if watsonx_configured():
        # Placeholder hook: falls back to local inference until a watsonx
        # endpoint is deployed and wired here.
        return predict_top3_local(model, values)
    return predict_top3_local(model, values)


# ---------------------------------------------------------------------------
# UI
# ---------------------------------------------------------------------------
def main() -> None:
    st.set_page_config(page_title="Crop Advisor", page_icon="🌾", layout="centered")
    st.title("🌾 Crop Advisor — Smart Farming Assistant")
    st.write(
        "Apni mitti aur mausam ki jaankari bharein (enter your soil and weather "
        "values) — the model will suggest the **top 3 crops** best suited for "
        "your field."
    )

    model, info = load_model()
    st.caption(
        f"Model: {info['model_name']} · Test accuracy: "
        f"{info['test_accuracy_percent'][info['model_name']]}% · "
        f"Trained on {info['trained_on_rows']} samples · 22 crops"
    )

    st.subheader("Soil nutrients (मिट्टी के पोषक तत्व)")
    col1, col2, col3 = st.columns(3)
    with col1:
        n_val = st.number_input("Nitrogen — N (kg/ha)", 0, 150, 60)
    with col2:
        p_val = st.number_input("Phosphorus — P (kg/ha)", 0, 150, 50)
    with col3:
        k_val = st.number_input("Potassium — K (kg/ha)", 0, 210, 50)

    st.subheader("Weather & soil condition (मौसम और मिट्टी)")
    col4, col5 = st.columns(2)
    with col4:
        temp = st.number_input("Temperature — तापमान (°C)", 0.0, 50.0, 25.0, step=0.5)
        ph = st.number_input("Soil pH", 0.0, 14.0, 6.5, step=0.1)
    with col5:
        humidity = st.number_input("Humidity — नमी (%)", 0.0, 100.0, 70.0, step=1.0)
        rainfall = st.number_input("Rainfall — वर्षा (mm)", 0.0, 300.0, 120.0, step=1.0)

    if st.button("🌱 Predict Crop (फसल जानें)", use_container_width=True):
        # Validation
        errors = []
        if not (0.0 <= ph <= 14.0):
            errors.append("pH must be between 0 and 14.")
        if not (0.0 <= humidity <= 100.0):
            errors.append("Humidity must be between 0 and 100%.")
        if temp <= 0:
            errors.append("Temperature looks too low — please check the value.")
        if errors:
            for e in errors:
                st.error(e)
            return

        values = {
            "N": n_val,
            "P": p_val,
            "K": k_val,
            "temperature": temp,
            "humidity": humidity,
            "ph": ph,
            "rainfall": rainfall,
        }
        top3 = predict_top3(values, model)

        st.success(f"🏆 Best crop for your field: **{top3[0][0].title()}**")
        st.subheader("Top 3 recommended crops (शीर्ष 3 फसलें)")
        for rank, (crop, conf) in enumerate(top3, start=1):
            st.markdown(f"**{rank}. {crop.title()}** — confidence {conf}%")
            st.progress(min(int(conf), 100))

        top_crop = top3[0][0]
        tip = CROP_TIPS.get(top_crop)
        if tip:
            st.info(f"💡 **Tip for {top_crop.title()}:** {tip}")

    st.divider()
    st.caption(
        "AICTE-Edunet IBM SkillsBuild AI Internship · "
        "Model runs locally; watsonx-ready via .env"
    )


if __name__ == "__main__":
    main()
