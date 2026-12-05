"""Headless test of Crop Advisor prediction logic (no Streamlit server)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from app import CROP_TIPS, load_model, predict_top3  # noqa: E402

model, info = load_model()
print(f"Model: {info['model_name']} | labels: {len(info['labels'])}")

SAMPLES = [
    (
        "High rainfall + high humidity (rice-like)",
        {"N": 90, "P": 42, "K": 43, "temperature": 20.9, "humidity": 82.0, "ph": 6.5, "rainfall": 202.9},
    ),
    (
        "Hot, dry, low rainfall (chickpea-like)",
        {"N": 40, "P": 68, "K": 80, "temperature": 17.0, "humidity": 16.0, "ph": 7.8, "rainfall": 80.0},
    ),
    (
        "Warm, very humid, high rainfall (banana/papaya-like)",
        {"N": 100, "P": 82, "K": 50, "temperature": 27.0, "humidity": 80.0, "ph": 6.0, "rainfall": 105.0},
    ),
]

for name, values in SAMPLES:
    top3 = predict_top3(values, model)
    print(f"\n{name}")
    for rank, (crop, conf) in enumerate(top3, start=1):
        print(f"  {rank}. {crop} — {conf}%")
    top = top3[0][0]
    assert top in CROP_TIPS, f"No tip for {top}"
    print(f"  Tip: {CROP_TIPS[top]}")

print("\nAll headless tests passed.")
