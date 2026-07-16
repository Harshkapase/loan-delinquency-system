# =========================================================
# EARLY WARNING SYSTEM FOR LOAN DELINQUENCY
# OPTIMIZED XGBOOST TRAINING PIPELINE
# =========================================================

# ==============================
# 1. IMPORT LIBRARIES
# ==============================

import pandas as pd
import numpy as np
import joblib

from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    roc_auc_score
)

from xgboost import XGBClassifier

from imblearn.over_sampling import SMOTE

print("Libraries Imported Successfully")


# =========================================================
# 2. LOAD CLEANED DATASET
# =========================================================

print("\nLoading Cleaned Dataset...")

df = pd.read_csv(
    "data/cleaned_final_dataset.csv"
)

print("Dataset Loaded Successfully")

print("\nDataset Shape:")
print(df.shape)


# =========================================================
# 3. PREPARE FEATURES & TARGET
# =========================================================

print("\nPreparing Features and Target...")

target_column = 'TARGET'

X = df.drop(columns=[target_column])

y = df[target_column]

print("Features and Target Prepared")

print("\nOriginal Class Distribution:")
print(y.value_counts())


# =========================================================
# 4. TRAIN-TEST SPLIT
# =========================================================

print("\nPerforming Train-Test Split...")

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

print("Train-Test Split Completed")


# =========================================================
# 5. APPLY SMOTE
# =========================================================

print("\nApplying SMOTE...")

smote = SMOTE(
    random_state=42
)

X_train_smote, y_train_smote = smote.fit_resample(
    X_train,
    y_train
)

print("SMOTE Applied Successfully")

print("\nBalanced Class Distribution:")
print(pd.Series(y_train_smote).value_counts())


# =========================================================
# 6. TRAIN OPTIMIZED XGBOOST MODEL
# =========================================================

print("\nTraining Optimized XGBoost Model...")

model = XGBClassifier(
    n_estimators=300,
    max_depth=8,
    learning_rate=0.03,
    subsample=0.8,
    colsample_bytree=0.8,
    scale_pos_weight=5,
    random_state=42,
    eval_metric='logloss'
)

model.fit(
    X_train_smote,
    y_train_smote
)

print("Optimized XGBoost Model Trained Successfully")


# =========================================================
# 7. GENERATE PREDICTIONS
# =========================================================

print("\nGenerating Predictions...")

y_prob = model.predict_proba(X_test)[:, 1]

# LOWER THRESHOLD FOR BETTER RECALL
threshold = 0.30

y_pred = (
    y_prob >= threshold
).astype(int)

print("Predictions Generated")


# =========================================================
# 8. MODEL EVALUATION
# =========================================================

print("\nEvaluating Optimized Model...")

accuracy = accuracy_score(
    y_test,
    y_pred
)

roc_auc = roc_auc_score(
    y_test,
    y_prob
)

print(f"\nAccuracy: {accuracy:.4f}")

print(f"\nROC-AUC Score: {roc_auc:.4f}")

print("\nClassification Report:")

print(
    classification_report(
        y_test,
        y_pred
    )
)

print("\nConfusion Matrix:")

print(
    confusion_matrix(
        y_test,
        y_pred
    )
)


# =========================================================
# 9. FEATURE IMPORTANCE
# =========================================================

print("\nTop 10 Important Features:")

feature_importance = pd.DataFrame({
    'Feature': X.columns,
    'Importance': model.feature_importances_
})

feature_importance = feature_importance.sort_values(
    by='Importance',
    ascending=False
)

print(
    feature_importance.head(10)
)


# =========================================================
# 10. SAVE OPTIMIZED MODEL
# =========================================================

print("\nSaving Optimized Model...")

joblib.dump(
    model,
    "models/optimized_xgboost_model.pkl"
)

print("Optimized Model Saved Successfully")

print("\nModel File:")
print("models/optimized_xgboost_model.pkl")


# =========================================================
# 11. PROJECT COMPLETED
# =========================================================

print("\nOPTIMIZED XGBOOST TRAINING COMPLETED SUCCESSFULLY")