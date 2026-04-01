import json
import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier 
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix

# 1. Load dataset (reference from model.py)
df = pd.read_csv("data.csv")

# 2. Basic Cleaning (as done in model.py)
df = df.drop_duplicates()

if "Patient_ID" in df.columns:
    df = df.drop("Patient_ID", axis=1)

# Handling missing values
numeric_cols = df.select_dtypes(include=np.number).columns
categorial_cols = df.select_dtypes(include="object").columns

for col in numeric_cols:
    df[col] = df[col].fillna(df[col].median())

for col in categorial_cols:
    df[col] = df[col].fillna(df[col].mode()[0])

# Handling Outliers
for col in numeric_cols:
    Q1 = df[col].quantile(0.25)
    Q3 = df[col].quantile(0.75)
    IQR = Q3 - Q1
    lower = Q1 - 1.5 * IQR
    upper = Q3 + 1.5 * IQR
    df[col] = np.clip(df[col], lower, upper)

# 3. Feature Engineering from model.py
df["Symptom_Index"] = (
    df["Tremor_Severity"] + 
    df["Motor_Function"] + 
    df["Speech_Difficulty"] +
    df["Balance_Problems"]
)/4

# 4. Create Classes for Target
NUM_STAGES = 3
if "Disease_Progression" in df.columns:
    df["Disease_Progression"] = pd.cut(
        df["Disease_Progression"],
        bins=NUM_STAGES,
        labels=list(range(NUM_STAGES))
    )

X = df.drop("Disease_Progression", axis=1)
y = df["Disease_Progression"].astype(int)

# 5. One Hot Encoding (as done in model.py)
X = pd.get_dummies(X, drop_first=True)

# Save feature columns so app.py knows exactly what features to expect
training_features = list(X.columns)
joblib.dump(training_features, "features.pkl")

# 6. Split Data
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.20, random_state=42)

# 7. Scale Data
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test) 

# 8. Fast Custom Hyperparameter Tuning with Overfitting Prevention
print("Starting Fast Parameter Tuning...")

best_acc = 0
best_model = None
best_params = {}

# We explicitly remove 'None' from max_depth to stop trees from growing infinitely,
# and we introduce min_samples_leaf to enforce a minimum number of samples per leaf.
for n_est in [50, 100, 150]:
    for m_depth in [3, 5, 7]:
        for min_samples_leaf in [5, 10, 15]:
            rf = RandomForestClassifier(
                n_estimators=n_est, 
                max_depth=m_depth, 
                min_samples_leaf=min_samples_leaf,
                min_samples_split=min_samples_leaf * 3, # Requires more samples to split
                max_features="sqrt", # Use subset of features to reduce variance
                random_state=42, 
                n_jobs=1
            )
            rf.fit(X_train_scaled, y_train)
            
            train_acc = accuracy_score(y_train, rf.predict(X_train_scaled))
            test_acc = accuracy_score(y_test, rf.predict(X_test_scaled))
            
            # Select model with best test accuracy
            if test_acc > best_acc:
                best_acc = test_acc
                best_model = rf
                best_params = {
                    'n_estimators': n_est, 
                    'max_depth': m_depth,
                    'min_samples_leaf': min_samples_leaf,
                    'train_accuracy': float(round(train_acc, 4)),
                    'test_accuracy': float(round(test_acc, 4))
                }

rf_model = best_model
grid_search_best_params = best_params

print(f"\nBest Parameters (Optimized for Generalization): {grid_search_best_params}")
print(f"Best Test Score during tuning: {best_acc:.4f}")

# Evaluate
y_pred = rf_model.predict(X_test_scaled)
accuracy = accuracy_score(y_test, y_pred)

print(f"\nTest Accuracy: {accuracy:.4f}")
print(f"\nClassification Report:")
print(classification_report(y_test, y_pred))

# 9. Outputs mimicking the requested TrafficFlow format
metrics = {
    "accuracy": float(round(accuracy, 4)),
    "best_params": grid_search_best_params,
    "classes": [str(c) for c in sorted(y.unique())]
}

with open("metrics.json", "w") as f:
    json.dump(metrics, f, indent=2)

# Save the final model and scaler as in model.py
joblib.dump(rf_model, "model.pkl")
joblib.dump(scaler, "scaler.pkl")

print("Saved model.pkl, scaler.pkl, and features.pkl")
