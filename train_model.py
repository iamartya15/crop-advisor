"""Train Crop Advisor models (Random Forest + Logistic Regression) on the
Crop Recommendation dataset, report accuracy, and export the best model.

Run:
    PYTHONPATH=/home/hatch/.local/lib/python3.12/site-packages /usr/bin/python3 train_model.py
"""

import json
from datetime import date
from pathlib import Path

import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

BASE = Path(__file__).resolve().parent
DATA = BASE / "Crop_recommendation.csv"

FEATURES = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]


def main() -> None:
    df = pd.read_csv(DATA)
    X = df[FEATURES]
    y = df["label"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    models = {
        "Random Forest": RandomForestClassifier(n_estimators=200, random_state=42, n_jobs=-1),
        "Logistic Regression": Pipeline(
            [
                ("scaler", StandardScaler()),
                ("clf", LogisticRegression(max_iter=1000)),
            ]
        ),
    }

    results = {}
    fitted = {}
    for name, model in models.items():
        model.fit(X_train, y_train)
        acc = model.score(X_test, y_test)
        results[name] = round(float(acc) * 100, 2)
        fitted[name] = model
        print(f"{name}: test accuracy = {results[name]:.2f}%")

    best_name = max(results, key=results.get)
    best_model = fitted[best_name]
    print(f"Best model: {best_name} ({results[best_name]:.2f}%)")

    # Refit the best model on the full dataset for the shipped artifact.
    best_model.fit(X, y)
    joblib.dump(best_model, BASE / "model.pkl")

    info = {
        "model_name": best_name,
        "features": FEATURES,
        "labels": sorted(y.unique().tolist()),
        "test_accuracy_percent": results,
        "trained_on_rows": int(len(df)),
        "trained_date": date.today().isoformat(),
        "dataset": "Crop_recommendation.csv (2,200 rows, 22 crops)",
    }
    (BASE / "model_info.json").write_text(json.dumps(info, indent=2), encoding="utf-8")
    print("Saved model.pkl and model_info.json")


if __name__ == "__main__":
    main()
