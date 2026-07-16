# =========================================================
# EARLY WARNING SYSTEM FOR LOAN DELINQUENCY
# XGBOOST MODEL TRAINING PIPELINE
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

print("Libraries Imported Successfully")


# =========================================================
# 2. LOAD CLEANED DATASET
# =========================================================

print("\nLoading Cleaned Dataset...")

# THIS LOADS YOUR FINAL CLEANED DATASET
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

# TARGET COLUMN
target_column = 'TARGET'

# FEATURES
X = df.drop(columns=[target_column])

# TARGET
y = df[target_column]

print("Features and Target Prepared")

print("\nFeature Shape:")
print(X.shape)

print("\nTarget Shape:")
print(y.shape)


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

print("\nTraining Data Shape:")
print(X_train.shape)

print("\nTesting Data Shape:")
print(X_test.shape)


# =========================================================
# 5. TRAIN XGBOOST MODEL
# =========================================================

print("\nTraining XGBoost Model...")

model = XGBClassifier(
    n_estimators=200,
    max_depth=6,
    learning_rate=0.05,
    subsample=0.8,
    colsample_bytree=0.8,
    random_state=42,
    eval_metric='logloss'
)

model.fit(
    X_train,
    y_train
)

print("XGBoost Model Trained Successfully")


# =========================================================
# 6. MODEL PREDICTIONS
# =========================================================

print("\nGenerating Predictions...")

y_pred = model.predict(X_test)

y_prob = model.predict_proba(X_test)[:, 1]

print("Predictions Generated")


# =========================================================
# 7. MODEL EVALUATION
# =========================================================

print("\nEvaluating Model...")

# ACCURACY
accuracy = accuracy_score(
    y_test,
    y_pred
)

print(f"\nAccuracy: {accuracy:.4f}")

# ROC-AUC SCORE
roc_auc = roc_auc_score(
    y_test,
    y_prob
)

print(f"\nROC-AUC Score: {roc_auc:.4f}")

# CLASSIFICATION REPORT
print("\nClassification Report:")

print(
    classification_report(
        y_test,
        y_pred
    )
)

# CONFUSION MATRIX
print("\nConfusion Matrix:")

print(
    confusion_matrix(
        y_test,
        y_pred
    )
)


# =========================================================
# 8. FEATURE IMPORTANCE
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
# 9. SAVE TRAINED MODEL
# =========================================================

print("\nSaving Model...")

joblib.dump(
    model,
    "models/xgboost_model.pkl"
)

print("Model Saved Successfully")

print("\nModel File:")
print("models/xgboost_model.pkl")


# =========================================================
# 10. PROJECT COMPLETED
# =========================================================

print("\nXGBOOST TRAINING PIPELINE COMPLETED SUCCESSFULLY")