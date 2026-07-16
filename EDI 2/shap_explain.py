# =========================================================
# EARLY WARNING SYSTEM FOR LOAN DELINQUENCY
# SHAP EXPLAINABILITY LAYER
# =========================================================

# ==============================
# 1. IMPORT LIBRARIES
# ==============================

import pandas as pd
import joblib
import shap
import matplotlib.pyplot as plt

print("Libraries Imported Successfully")


# =========================================================
# 2. LOAD DATASET
# =========================================================

print("\nLoading Dataset...")

df = pd.read_csv(
    "data/cleaned_final_dataset.csv"
)

print("Dataset Loaded Successfully")


# =========================================================
# 3. PREPARE FEATURES & TARGET
# =========================================================

print("\nPreparing Features...")

target_column = 'TARGET'

X = df.drop(columns=[target_column])

y = df[target_column]

print("Features Prepared")

print("\nFeature Shape:")
print(X.shape)


# =========================================================
# 4. LOAD OPTIMIZED MODEL
# =========================================================

print("\nLoading Optimized XGBoost Model...")

model = joblib.load(
    "models/optimized_xgboost_model.pkl"
)

print("Optimized Model Loaded Successfully")


# =========================================================
# 5. CREATE SHAP EXPLAINER
# =========================================================

print("\nCreating SHAP Explainer...")

explainer = shap.TreeExplainer(model)

shap_values = explainer.shap_values(X)

print("SHAP Explainer Created Successfully")


# =========================================================
# 6. CREATE SHAP SUMMARY PLOT
# =========================================================

print("\nGenerating SHAP Summary Plot...")

plt.figure()

shap.summary_plot(
    shap_values,
    X,
    show=False
)

plt.savefig(
    "models/shap_summary_plot.png",
    bbox_inches='tight'
)

print("SHAP Summary Plot Saved")


# =========================================================
# 7. CREATE SHAP BAR PLOT
# =========================================================

print("\nGenerating SHAP Feature Importance Plot...")

plt.figure()

shap.summary_plot(
    shap_values,
    X,
    plot_type="bar",
    show=False
)

plt.savefig(
    "models/shap_bar_plot.png",
    bbox_inches='tight'
)

print("SHAP Feature Importance Plot Saved")


# =========================================================
# 8. EXPLAIN ONE CUSTOMER
# =========================================================

print("\nGenerating Individual Customer Explanation...")

customer_index = 0

shap.waterfall_plot(
    shap.Explanation(
        values=shap_values[customer_index],
        base_values=explainer.expected_value,
        data=X.iloc[customer_index],
        feature_names=X.columns
    ),
    show=False
)

plt.savefig(
    "models/shap_waterfall_plot.png",
    bbox_inches='tight'
)

print("Customer Explanation Plot Saved")


# =========================================================
# 9. DISPLAY TOP FEATURES
# =========================================================

print("\nCalculating Global Feature Importance...")

importance_df = pd.DataFrame({
    'Feature': X.columns,
    'SHAP Importance': abs(shap_values).mean(axis=0)
})

importance_df = importance_df.sort_values(
    by='SHAP Importance',
    ascending=False
)

print("\nTop 10 SHAP Features:")

print(
    importance_df.head(10)
)


# =========================================================
# 10. PROJECT COMPLETED
# =========================================================

print("\nSHAP EXPLAINABILITY PIPELINE COMPLETED SUCCESSFULLY")