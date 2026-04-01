from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import json
import pandas as pd

app = Flask(__name__)
CORS(app)

# 1. Load ML models and expected feature list
rf_model = joblib.load("model.pkl") # Exact name used in model.py
scaler   = joblib.load("scaler.pkl")
features = joblib.load("features.pkl") # Required since we are using get_dummies

# Load saved metrics
with open("metrics.json") as f:
    metrics = json.load(f)

@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.json.get("input", {})

        # 2. Extract Data directly into a DataFrame for One-Hot Encoding
        df_input = pd.DataFrame([data])

        # Feature Engineering from model.py
        if not all(col in df_input.columns for col in ["Tremor_Severity", "Motor_Function", "Speech_Difficulty", "Balance_Problems"]):
            return jsonify({"error": "Missing required basic features."}), 400

        df_input["Symptom_Index"] = (
            float(df_input["Tremor_Severity"].iloc[0]) + 
            float(df_input["Motor_Function"].iloc[0]) + 
            float(df_input["Speech_Difficulty"].iloc[0]) +
            float(df_input["Balance_Problems"].iloc[0])
        ) / 4

        # 3. Apply exact get_dummies approach as train.py
        df_input = pd.get_dummies(df_input)

        # Re-align dummy columns exactly as training features (creates 0 columns for missing features)
        df_input = df_input.reindex(columns=features, fill_value=0)

        # 4. Scale and Predict
        X_scaled = scaler.transform(df_input)
        prediction = rf_model.predict(X_scaled)[0]
        probabilities = rf_model.predict_proba(X_scaled)[0]

        return jsonify({
            "disease_progression_stage": str(prediction),
            "probabilities": {
                "Stage 1": float(probabilities[0]),
                "Stage 2": float(probabilities[1]),
                "Stage 3": float(probabilities[2])
            }
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route("/metrics", methods=["GET"])
def get_metrics():
    return jsonify(metrics)

if __name__ == "__main__":
    app.run(port=5000)
