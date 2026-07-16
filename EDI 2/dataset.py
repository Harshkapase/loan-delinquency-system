# =========================================================
# EARLY WARNING SYSTEM FOR LOAN DELINQUENCY
# COMPLETE DATA CLEANING + DATA MERGING CODE
# =========================================================

# ==============================
# 1. IMPORT LIBRARIES
# ==============================

import pandas as pd
import numpy as np
from sklearn.preprocessing import LabelEncoder

print("Libraries Imported Successfully")


# =========================================================
# 2. LOAD DATASETS
# =========================================================

print("\nLoading Datasets...")

try:

    # ---------------------------------------------
    # HOME CREDIT MAIN DATASET
    # ---------------------------------------------

    app_train = pd.read_csv(
        "data/application_train.csv",
        nrows=50000
    )

    # ---------------------------------------------
    # BANK CUSTOMER DATASET
    # ---------------------------------------------

    bank = pd.read_csv(
        "data/BankChurners.csv"
    )

    # ---------------------------------------------
    # FRAUD TRANSACTION DATASET
    # ---------------------------------------------

    fraud = pd.read_csv(
        "data/fraudTest.csv",
        nrows=50000
    )

    print("Datasets Loaded Successfully")

except FileNotFoundError as e:
    print("\nERROR: Dataset file not found.")
    print(e)
    exit()


# =========================================================
# 3. CLEAN HOME CREDIT DATASET
# =========================================================

print("\nCleaning Home Credit Dataset...")

# Remove duplicate rows
app_train.drop_duplicates(inplace=True)

# --------------------------------
# Remove columns with >60% missing values
# --------------------------------

missing_percent = app_train.isnull().mean() * 100

cols_to_drop = missing_percent[
    missing_percent > 60
].index

app_train.drop(columns=cols_to_drop, inplace=True)

print("High missing columns removed")

# --------------------------------
# Separate numerical and categorical columns
# --------------------------------

num_cols = app_train.select_dtypes(
    include=['int64', 'float64']
).columns

cat_cols = app_train.select_dtypes(
    include=['object']
).columns

# --------------------------------
# Fill numerical missing values
# --------------------------------

for col in num_cols:

    app_train[col] = app_train[col].fillna(
        app_train[col].median()
    )

# --------------------------------
# Fill categorical missing values
# --------------------------------

for col in cat_cols:

    app_train[col] = app_train[col].fillna(
        app_train[col].mode()[0]
    )

print("Missing values handled")

# --------------------------------
# Encode categorical columns
# --------------------------------

le = LabelEncoder()

for col in cat_cols:

    app_train[col] = le.fit_transform(
        app_train[col].astype(str)
    )

print("Categorical columns encoded")


# =========================================================
# 4. FEATURE ENGINEERING - HOME CREDIT
# =========================================================

print("\nCreating Home Credit Features...")

# --------------------------------
# Income to Credit Ratio
# --------------------------------

app_train['income_credit_ratio'] = (
    app_train['AMT_INCOME_TOTAL'] /
    (app_train['AMT_CREDIT'] + 1)
)

# --------------------------------
# EMI Burden Ratio
# --------------------------------

app_train['annuity_income_ratio'] = (
    app_train['AMT_ANNUITY'] /
    (app_train['AMT_INCOME_TOTAL'] + 1)
)

# --------------------------------
# Customer Age
# --------------------------------

app_train['age_years'] = (
    abs(app_train['DAYS_BIRTH']) / 365
)

# --------------------------------
# Employment Years
# --------------------------------

app_train['employment_years'] = (
    abs(app_train['DAYS_EMPLOYED']) / 365
)

print("Home Credit Features Created")


# =========================================================
# 5. CLEAN BANKCHURNERS DATASET
# =========================================================

print("\nCleaning BankChurners Dataset...")

# Remove duplicate rows
bank.drop_duplicates(inplace=True)

# --------------------------------
# Remove Naive Bayes Columns
# --------------------------------

bank = bank.loc[
    :,
    ~bank.columns.str.contains("Naive_Bayes")
]

print("Unnecessary columns removed")

# --------------------------------
# Fill Numerical Missing Values
# --------------------------------

bank.fillna(
    bank.median(numeric_only=True),
    inplace=True
)

# --------------------------------
# Encode Categorical Columns
# --------------------------------

bank_cat_cols = bank.select_dtypes(
    include=['object']
).columns

for col in bank_cat_cols:

    bank[col] = le.fit_transform(
        bank[col].astype(str)
    )

print("Bank Dataset Cleaned")


# =========================================================
# 6. FEATURE ENGINEERING - BANK DATASET
# =========================================================

print("\nCreating Bank Features...")

# --------------------------------
# Credit Utilization Ratio
# --------------------------------

bank['credit_utilization'] = (
    bank['Total_Revolving_Bal'] /
    (bank['Credit_Limit'] + 1)
)

# --------------------------------
# Average Transaction Value
# --------------------------------

bank['avg_transaction_value'] = (
    bank['Total_Trans_Amt'] /
    (bank['Total_Trans_Ct'] + 1)
)

print("Bank Features Created")


# =========================================================
# 7. CLEAN FRAUD DATASET
# =========================================================

print("\nCleaning Fraud Dataset...")

# Remove duplicate rows
fraud.drop_duplicates(inplace=True)

# --------------------------------
# Remove unnecessary columns
# --------------------------------

drop_cols = [
    'trans_num',
    'unix_time'
]

for col in drop_cols:

    if col in fraud.columns:

        fraud.drop(
            columns=col,
            inplace=True
        )

print("Fraud Dataset Cleaned")


# =========================================================
# 8. CREATE CUSTOMER TRANSACTION FEATURES
# =========================================================

print("\nCreating Transaction Features...")

# --------------------------------
# Aggregate Transaction Data
# --------------------------------

fraud_features = fraud.groupby(
    'cc_num'
).agg({
    'amt': ['mean', 'max', 'std', 'count']
})

# --------------------------------
# Rename Columns
# --------------------------------

fraud_features.columns = [
    'avg_amt',
    'max_amt',
    'std_amt',
    'txn_count'
]

# --------------------------------
# Reset Index
# --------------------------------

fraud_features.reset_index(
    inplace=True
)

print("Transaction Features Created")


# =========================================================
# 9. CREATE SYNTHETIC CUSTOMER IDs
# =========================================================

print("\nCreating Synthetic Customer IDs...")

# Reset indexes
app_train.reset_index(
    drop=True,
    inplace=True
)

bank.reset_index(
    drop=True,
    inplace=True
)

fraud_features.reset_index(
    drop=True,
    inplace=True
)

# --------------------------------
# Reduce Dataset Sizes
# --------------------------------

min_size = min(
    len(app_train),
    len(bank),
    len(fraud_features)
)

app_train = app_train.iloc[:min_size]
bank = bank.iloc[:min_size]
fraud_features = fraud_features.iloc[:min_size]

# --------------------------------
# Create Synthetic Customer IDs
# --------------------------------

app_train['customer_id'] = range(
    1,
    min_size + 1
)

bank['customer_id'] = range(
    1,
    min_size + 1
)

fraud_features['customer_id'] = range(
    1,
    min_size + 1
)

print("Customer IDs Created")


# =========================================================
# 10. MERGE DATASETS
# =========================================================

print("\nMerging Datasets...")

# --------------------------------
# Merge Home Credit + Bank Dataset
# --------------------------------

final_df = app_train.merge(
    bank,
    on='customer_id',
    how='left'
)

# --------------------------------
# Merge Fraud Features
# --------------------------------

final_df = final_df.merge(
    fraud_features,
    on='customer_id',
    how='left'
)

print("Datasets Merged Successfully")


# =========================================================
# 11. FINAL CLEANING
# =========================================================

print("\nPerforming Final Cleaning...")

# --------------------------------
# Replace Infinite Values
# --------------------------------

final_df.replace(
    [np.inf, -np.inf],
    np.nan,
    inplace=True
)

# --------------------------------
# Fill Remaining Missing Values
# --------------------------------

final_df.fillna(
    0,
    inplace=True
)

# --------------------------------
# Remove Duplicate Rows
# --------------------------------

final_df.drop_duplicates(
    inplace=True
)

print("Final Cleaning Completed")


# =========================================================
# 12. FINAL DATASET INFORMATION
# =========================================================

print("\nFinal Dataset Shape:")
print(final_df.shape)

print("\nFirst 5 Rows:")
print(final_df.head())

print("\nDataset Information:")
print(final_df.info())


# =========================================================
# 13. SAVE FINAL CLEANED DATASET
# =========================================================

final_df.to_csv(
    "data/cleaned_final_dataset.csv",
    index=False
)

print("\nFinal Dataset Saved Successfully")
print("File Name: cleaned_final_dataset.csv")


# =========================================================
# END OF PROJECT
# =========================================================

print("\nPROJECT EXECUTED SUCCESSFULLY")