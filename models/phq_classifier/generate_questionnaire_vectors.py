# ============================================
# generate_questionnaire_vectors.py
# ============================================

import pandas as pd
import numpy as np
import joblib
import os

# 1️⃣ Load PHQ-9 dataset
PHQ_DATASET_PATH = r"C:\\Users\\User\\Downloads\\Major_Project\\data\\raw\\PHQ-9_dataset.csv"
df = pd.read_csv(PHQ_DATASET_PATH)

# Ensure question columns are present
question_cols = [f"q{i}" for i in range(1, 10)]
if not all(col in df.columns for col in question_cols):
    raise ValueError(f"Missing one or more PHQ-9 question columns in dataset: {question_cols}")

X = df[question_cols].values

# 2️⃣ Load the trained scaler (from train_phq_model.ipynb)
SCALER_PATH = r"C:\\Users\\User\\Downloads\\Major_Project\\models\\phq_classifier\\phq_scaler.pkl"
scaler = joblib.load(SCALER_PATH)

# 3️⃣ Transform features
X_scaled = scaler.transform(X)

# 4️⃣ Save to .npy
SAVE_PATH = r"C:\\Users\\User\\Downloads\\Major_Project\\data\\processed\\questionnaire_vectors.npy"
os.makedirs(os.path.dirname(SAVE_PATH), exist_ok=True)
np.save(SAVE_PATH, X_scaled)

print(f"✅ Saved questionnaire_vectors.npy with shape {X_scaled.shape}")
