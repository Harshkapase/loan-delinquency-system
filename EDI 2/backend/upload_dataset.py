import pandas as pd

from supabase import create_client

# =====================================================
# SUPABASE CONFIG
# =====================================================

SUPABASE_URL = "https://zolmibbvnnvfxignfbjc.supabase.co"

SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpvbG1pYmJ2bm52ZnhpZ25mYmpjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk0MTExNzgsImV4cCI6MjA5NDk4NzE3OH0.PxUKdPxmAf4Cm0EnK4kGt254GjUlL1f1YW9u9wLbv2I"

supabase = create_client(
    SUPABASE_URL,
    SUPABASE_KEY
)

# =====================================================
# LOAD DATASET
# =====================================================

df = pd.read_csv(
    "backend/data/cleaned_final_dataset.csv"
)

print("Dataset Loaded Successfully")

# =====================================================
# LIMIT CUSTOMERS
# =====================================================

df = df.head(500)

# =====================================================
# DELETE OLD DATA
# =====================================================

try:

    supabase.table(
        "customers"
    ).delete().neq("id", 0).execute()

    print("Old customers deleted")

except Exception as e:

    print("Delete Error:", e)

# =====================================================
# INSERT CUSTOMERS
# =====================================================

for index, row in df.iterrows():

    try:

        # =========================================
        # RISK SCORE
        # =========================================

        risk_score = float(
            row.get("EXT_SOURCE_2", 0.5)
        )

        if pd.isna(risk_score):

            risk_score = 0.5

        # =========================================
        # RISK LEVEL
        # =========================================

        if risk_score >= 0.75:

            risk_level = "HIGH"

        elif risk_score >= 0.40:

            risk_level = "MEDIUM"

        else:

            risk_level = "LOW"

        # =========================================
        # CUSTOMER DATA
        # =========================================

        customer = {

            "customer_id": int(
                row["SK_ID_CURR"]
            ),

            "customer_name":
                f"Customer {index + 1}",

            "risk_level":
                risk_level,

            "risk_score":
                round(risk_score, 4),

            "salary": float(
                row.get(
                    "AMT_INCOME_TOTAL",
                    0
                )
            ),

            "credit_utilization":
                round(
                    risk_score * 100,
                    2
                ),

            "emi_status":
                "Pending",

            "recommendation":
                "AI-generated repayment monitoring recommendation."
        }

        # =========================================
        # INSERT
        # =========================================

        supabase.table(
            "customers"
        ).insert(customer).execute()

        print(
            f"Inserted Customer {index+1}"
        )

    except Exception as e:

        print(
            f"Error inserting row {index}:",
            e
        )

print("Upload Completed Successfully")