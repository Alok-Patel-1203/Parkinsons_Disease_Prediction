# %%
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import joblib

from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier 

from sklearn.metrics import accuracy_score,r2_score 
from sklearn.metrics import classification_report
from sklearn.metrics import confusion_matrix

# %%
df = pd.read_csv("../dataset/parkinsons_disease_progression_500.csv")

# %%
print("Dataset Shape: ",df.shape)
df.head()

# %%
df = df.drop_duplicates()

# %%
if "Patient_ID" in df.columns:
    df = df.drop("Patient_ID",axis=1)

# %%
# print("Boxplot BEFORE Cleaning")

# num_cols = df.select_dtypes(include=np.number).columns

# plt.figure(figsize=(15,8))

# for i, col in enumerate(num_cols): 

#     plt.subplot(3,4,i+1)
#     sns.boxplot(x=df[col])
#     plt.title(col)

# plt.tight_layout()
# plt.show()

# %%
# Handling misssing values 

numeric_cols = df.select_dtypes(include=np.number).columns
categorial_cols = df.select_dtypes(include="object").columns

for col in numeric_cols:
    df[col] = df[col].fillna(df[col].median())

for col in categorial_cols:
    df[col] = df[col].fillna(df[col].mode()[0])

# %%
# Handling Outliers

for col in numeric_cols:

    Q1 = df[col].quantile(0.25)
    Q3 = df[col].quantile(0.75)

    IQR = Q3 - Q1

    lower = Q1 - 1.5 * IQR
    upper = Q3 + 1.5 * IQR

    df[col] = np.clip(df[col],lower, upper)

# %%
#Boxplot AFTER cleaning 

# print("Boxplot AFTER Cleaning")
# plt.figure(figsize=(15,8))

# for i, col in enumerate(numeric_cols):

#     plt.subplot(3,4,i+1)
#     sns.boxplot(x=df[col])
#     plt.title(col)

# plt.tight_layout()
# plt.show()

# %%
#Feature Engineering 

df["Symptom_Index"] = (
    df["Tremor_Severity"] + 
    df["Motor_Function"] + 
    df["Speech_Difficulty"] +
    df["Balance_Problems"]
)/4

# %%
df

# %%


# %%
# CReated Classes and provided label 

NUM_STAGES = 3

df["Disease_Progression"] = pd.cut(
    df["Disease_Progression"],
    bins=NUM_STAGES,
    labels=list(range(NUM_STAGES))
)

# %%
df["Disease_Progression"].values

# %%
X = df.drop("Disease_Progression",axis=1)
y = df["Disease_Progression"]

# %%
# One Hot Encoding 
X = pd.get_dummies(X,drop_first=True)

# %%
y

# %%
# X_copy = X.copy()

# %%
# X_copy = X_copy.astype(int)

# %%
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.20, random_state=42)

# %%
scaler = StandardScaler()

X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.fit_transform(X_test)

# %%
# Hyperparameter Tuning with GridSearchCV
print("Starting Hyperparameter Tuning...")

# Define the parameter grid
param_grid = {
    'n_estimators': [100, 300, 500, 700],
    'max_depth': [10, 15, 20, 25, 30, None],
    'min_samples_split': [2, 5, 10],
    'min_samples_leaf': [1, 2, 4],
    'max_features': ['sqrt', 'log2'],
    'bootstrap': [True, False]
}

# Create base model
rf_base = RandomForestClassifier(random_state=42, n_jobs=-1)

# GridSearchCV with 5-fold cross-validation
grid_search = GridSearchCV(
    estimator=rf_base,
    param_grid=param_grid,
    cv=5,
    scoring='accuracy',
    n_jobs=-1,
    verbose=1
)

# Fit GridSearchCV
grid_search.fit(X_train_scaled, y_train)

# Get best model
rf_model = grid_search.best_estimator_

print(f"\nBest Parameters: {grid_search.best_params_}")
print(f"Best Cross-validation Score: {grid_search.best_score_:.4f}")

# %%
y_pred = rf_model.predict(X_test_scaled)

# %%
# r2_score = r2_score(y_test,y_pred)
accuracy = accuracy_score(y_test,y_pred)

# %%
# print(r2_score)

# %%
print(f"\nTest Accuracy: {accuracy:.4f}")
print(f"\nClassification Report:")
print(classification_report(y_test, y_pred))

# Save trained model and scaler as pickle files
joblib.dump(rf_model, "model.pkl")
joblib.dump(scaler, "scaler.pkl")

print("Saved model.pkl and scaler.pkl")


