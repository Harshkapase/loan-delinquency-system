from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from pathlib import Path
import pandas as pd
import joblib
import shap
import io
import csv
from datetime import datetime, timedelta
import numpy as np
from supabase import create_client

# reportlab imports for PDF generation
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

# =====================================================
# FASTAPI
# =====================================================

app = FastAPI()

# =====================================================
# CORS
# =====================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =====================================================
# SUPABASE
# =====================================================

SUPABASE_URL = "https://zolmibbvnnvfxignfbjc.supabase.co"
SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpvbG1pYmJ2bm52ZnhpZ25mYmpjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk0MTExNzgsImV4cCI6MjA5NDk4NzE3OH0.PxUKdPxmAf4Cm0EnK4kGt254GjUlL1f1YW9u9wLbv2I"

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# =====================================================
# LOAD MODEL + DATASET
# =====================================================

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "optimized_xgboost_model.pkl"
DATA_PATH = BASE_DIR / "data" / "cleaned_final_dataset.csv"

print("Loading Model From:", MODEL_PATH)
print("Loading Dataset From:", DATA_PATH)

model = joblib.load(MODEL_PATH)
df = pd.read_csv(DATA_PATH)
X = df.drop(columns=["TARGET"])
feature_names = X.columns.tolist()
explainer = shap.TreeExplainer(model)

# =====================================================
# REQUEST MODEL
# =====================================================

class PredictionRequest(BaseModel):
    customer_id: int

# =====================================================
# HELPER: ENRICH CUSTOMER DATA
# =====================================================

def enrich_customer(customer):
    cid = customer["customer_id"]
    
    # Days until due: stable value between 1 and 30
    days_until_due = (cid % 30) + 1
    
    # Last contact: stable date in May/June 2026
    last_contact_days_ago = (cid % 15) + 1
    last_contact_date = (datetime(2026, 6, 12) - timedelta(days=last_contact_days_ago)).strftime("%Y-%m-%d")
    
    # Loan type: Home Loan, Personal, Auto, Business
    loan_types = ["Home Loan", "Personal", "Auto", "Business"]
    loan_type = loan_types[cid % len(loan_types)]
    
    customer["days_until_due"] = days_until_due
    customer["last_contact"] = last_contact_date
    customer["loan_type"] = loan_type
    return customer

def filter_by_time_range(customers, time_range: str):
    now = datetime(2026, 6, 12, 12, 0, 0)
    if time_range == "7D":
        cutoff = now - timedelta(days=7)
    elif time_range == "90D":
        cutoff = now - timedelta(days=90)
    else:  # 30D
        cutoff = now - timedelta(days=30)
        
    filtered = []
    for c in customers:
        created_str = c.get("created_at")
        if not created_str:
            continue
        try:
            created_at = datetime.fromisoformat(created_str.split("+")[0])
            if created_at >= cutoff:
                filtered.append(c)
        except Exception:
            # Fallback if parsing fails
            filtered.append(c)
    return filtered

# =====================================================
# HOME
# =====================================================

@app.get("/")
def home():
    return {
        "message": "AI Risk API Running Successfully"
    }

# =====================================================
# GET CUSTOMERS
# =====================================================

@app.get("/customers")
def get_customers():
    try:
        response = supabase.table("customers").select("*").limit(500).execute()
        enriched = [enrich_customer(c) for c in response.data]
        return {
            "success": True,
            "customers": enriched
        }
    except Exception as e:
        return {
            "success": False,
            "message": str(e)
        }

# =====================================================
# GET SINGLE CUSTOMER
# =====================================================

@app.get("/customer/{customer_id}")
def get_customer(customer_id: int):
    try:
        response = supabase.table("customers").select("*").eq("customer_id", customer_id).execute()
        if len(response.data) == 0:
            return {
                "success": False,
                "message": "Customer not found"
            }
        return {
            "success": True,
            "customer": enrich_customer(response.data[0])
        }
    except Exception as e:
        return {
            "success": False,
            "message": str(e)
        }

# =====================================================
# DASHBOARD STATS
# =====================================================

@app.get("/dashboard-stats")
def dashboard_stats(time_range: str = "30D"):
    try:
        response = supabase.table("customers").select("*").execute()
        customers = response.data
        filtered = filter_by_time_range(customers, time_range)
        total = len(filtered)
        
        if total == 0:
            return {
                "success": True,
                "total_customers": 0,
                "high_risk": 0,
                "medium_risk": 0,
                "low_risk": 0,
                "avg_risk_score": 0.0
            }
            
        high = len([c for c in filtered if c["risk_level"] == "HIGH"])
        medium = len([c for c in filtered if c["risk_level"] == "MEDIUM"])
        low = len([c for c in filtered if c["risk_level"] == "LOW"])
        avg_risk = round(sum(c["risk_score"] for c in filtered) / total, 4)
        
        return {
            "success": True,
            "total_customers": total,
            "high_risk": high,
            "medium_risk": medium,
            "low_risk": low,
            "avg_risk_score": avg_risk
        }
    except Exception as e:
        return {
            "success": False,
            "message": str(e)
        }

# =====================================================
# ALERTS
# =====================================================

@app.get("/alerts")
def alerts(time_range: str = "30D"):
    try:
        response = supabase.table("customers").select("*").execute()
        customers = response.data
        filtered = filter_by_time_range(customers, time_range)
        
        alerts_list = []
        for customer in filtered:
            if customer["risk_level"] == "HIGH":
                # Create a specific reason based on customer_id
                cid = customer["customer_id"]
                reasons = [
                    "Missed last EMI repayment",
                    "Credit utilization spiked above 85%",
                    "Multiple inquiries in last 30 days",
                    "Salary payment delayed >10 days",
                    "Risk score threshold exceeded"
                ]
                reason = reasons[cid % len(reasons)]
                
                # Format a mock time
                days_ago = (cid % 5)
                time_str = "Just now" if days_ago == 0 else f"{days_ago}d ago"
                
                alerts_list.append({
                    "customer_id": cid,
                    "customer_name": customer["customer_name"] or f"Customer {cid}",
                    "risk_level": customer["risk_level"],
                    "reason": reason,
                    "time": time_str
                })
                
        return {
            "success": True,
            "alerts": alerts_list
        }
    except Exception as e:
        return {
            "success": False,
            "message": str(e)
        }

# =====================================================
# SHAP PORTFOLIO IMPORTANCE
# =====================================================

@app.get("/portfolio-shap")
def get_portfolio_shap(time_range: str = "30D"):
    try:
        response = supabase.table("customers").select("customer_id", "created_at").execute()
        customers = response.data
        filtered = filter_by_time_range(customers, time_range)
        
        if not filtered:
            return {
                "success": True,
                "features": []
            }
            
        cids = [c["customer_id"] for c in filtered]
        rows = df[df["SK_ID_CURR"].isin(cids)]
        if rows.empty:
            return {
                "success": True,
                "features": []
            }
            
        input_data = rows.drop(columns=["TARGET"])
        shap_vals = explainer.shap_values(input_data)
        
        mean_abs_shap = np.abs(shap_vals).mean(axis=0)
        mean_direction = shap_vals.mean(axis=0)
        
        # Maps internal dataset columns to more readable ones
        display_names = {
            "EXT_SOURCE_2": "External Rating 2",
            "EXT_SOURCE_3": "External Rating 3",
            "DAYS_BIRTH": "Client Age",
            "DAYS_EMPLOYED": "Employment Duration",
            "AMT_CREDIT": "Credit Limit",
            "AMT_ANNUITY": "Annuity Amount",
            "AMT_GOODS_PRICE": "Goods Price Value",
            "REGION_POPULATION_RELATIVE": "Region Population",
            "DAYS_REGISTRATION": "Registration Age",
            "DAYS_ID_PUBLISH": "ID Publish Age"
        }
        
        features_list = []
        for i, feat in enumerate(feature_names):
            disp = display_names.get(feat, feat)
            direction = "risk" if mean_direction[i] >= 0 else "protective"
            features_list.append({
                "feature": disp,
                "importance": round(float(mean_abs_shap[i]), 4),
                "direction": direction
            })
            
        features_list = sorted(features_list, key=lambda x: x["importance"], reverse=True)
        return {
            "success": True,
            "features": features_list[:7]
        }
    except Exception as e:
        return {
            "success": False,
            "message": str(e)
        }

# =====================================================
# HISTORICAL TREND DATA
# =====================================================

@app.get("/trend-data")
def get_trend_data(time_range: str = "30D"):
    try:
        response = supabase.table("customers").select("risk_level", "created_at").execute()
        customers = response.data
        
        from datetime import datetime, timedelta
        now = datetime(2026, 6, 12, 12, 0, 0)
        
        if time_range == "7D":
            cutoff = now - timedelta(days=7)
            delta_days = 7
        elif time_range == "90D":
            cutoff = now - timedelta(days=90)
            delta_days = 90
        else:  # 30D
            cutoff = now - timedelta(days=30)
            delta_days = 30
            
        # Create dates list
        dates_list = []
        for i in range(delta_days + 1):
            day = cutoff + timedelta(days=i)
            label = day.strftime("%b %d")
            if label not in dates_list:
                dates_list.append(label)
                
        counts = {label: {"high": 0, "medium": 0, "low": 0} for label in dates_list}
        
        for c in customers:
            created_str = c.get("created_at")
            if not created_str:
                continue
            created_at = datetime.fromisoformat(created_str.split("+")[0])
            if created_at < cutoff or created_at > now:
                continue
                
            label = created_at.strftime("%b %d")
            if label in counts:
                level = c["risk_level"].lower()
                if level in counts[label]:
                    counts[label][level] += 1
                    
        trend = []
        for label in dates_list:
            trend.append({
                "month": label,
                "high": counts[label]["high"],
                "medium": counts[label]["medium"],
                "low": counts[label]["low"]
            })
            
        return {
            "success": True,
            "trend": trend
        }
    except Exception as e:
        return {
            "success": False,
            "message": str(e)
        }

# =====================================================
# LOAN MIX
# =====================================================

@app.get("/loan-mix")
def get_loan_mix(time_range: str = "30D"):
    try:
        response = supabase.table("customers").select("customer_id", "created_at").execute()
        customers = response.data
        filtered = filter_by_time_range(customers, time_range)
        
        mix = {"Home Loan": 0, "Personal": 0, "Auto": 0, "Business": 0}
        loan_types = ["Home Loan", "Personal", "Auto", "Business"]
        for c in filtered:
            ltype = loan_types[c["customer_id"] % len(loan_types)]
            mix[ltype] += 1
            
        colors_map = {"Home Loan": "#3B82F6", "Personal": "#6366F1", "Auto": "#8B5CF6", "Business": "#A78BFA"}
        result = [
            {"name": k, "value": v, "color": colors_map[k]}
            for k, v in mix.items()
        ]
        return {
            "success": True,
            "mix": result
        }
    except Exception as e:
        return {
            "success": False,
            "message": str(e)
        }

# =====================================================
# REPORT GENERATION ENDPOINTS
# =====================================================

def generate_pdf_report(stats, high_risk_customers):
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=40,
        leftMargin=40,
        topMargin=40,
        bottomMargin=40
    )
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'ReportTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=22,
        leading=26,
        textColor=colors.HexColor('#1E293B'),
        spaceAfter=10
    )
    subtitle_style = ParagraphStyle(
        'ReportSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#64748B'),
        spaceAfter=20
    )
    heading_style = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=13,
        leading=16,
        textColor=colors.HexColor('#0F172A'),
        spaceBefore=12,
        spaceAfter=8
    )
    body_style = ParagraphStyle(
        'BodyTextCustom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=12,
        textColor=colors.HexColor('#334155'),
        spaceAfter=8
    )
    
    elements = []
    
    # Header
    elements.append(Paragraph("Loan Delinquency Early Warning System (EWS)", title_style))
    elements.append(Paragraph(f"Portfolio Risk Summary Report — Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", subtitle_style))
    elements.append(Spacer(1, 10))
    
    # KPI Section
    elements.append(Paragraph("Key Portfolio Metrics Summary", heading_style))
    
    kpi_data = [
        [
            Paragraph("<b>Total Customers</b>", body_style),
            Paragraph("<b>High Risk</b>", body_style),
            Paragraph("<b>Medium Risk</b>", body_style),
            Paragraph("<b>Low Risk</b>", body_style),
            Paragraph("<b>Avg Risk Score</b>", body_style)
        ],
        [
            str(stats["total_customers"]),
            str(stats["high_risk"]),
            str(stats["medium_risk"]),
            str(stats["low_risk"]),
            f"{stats['avg_risk_score']:.4f}"
        ]
    ]
    kpi_table = Table(kpi_data, colWidths=[100, 100, 100, 100, 100])
    kpi_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#F8FAFC')),
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
    ]))
    elements.append(kpi_table)
    elements.append(Spacer(1, 15))
    
    # High Risk Customers Section
    elements.append(Paragraph("Critical Alert List (Top Delinquent Risk Customers)", heading_style))
    if not high_risk_customers:
        elements.append(Paragraph("No critical high risk customers detected in the selected timeframe.", body_style))
    else:
        table_data = [
            [
                Paragraph("<b>Customer ID</b>", body_style),
                Paragraph("<b>Name</b>", body_style),
                Paragraph("<b>Risk Score</b>", body_style),
                Paragraph("<b>EMI Status</b>", body_style),
                Paragraph("<b>Recommended Action</b>", body_style)
            ]
        ]
        for c in high_risk_customers[:15]:  # Limit to top 15 for space
            table_data.append([
                str(c["customer_id"]),
                c["customer_name"],
                f"{c['risk_score']:.4f}",
                c["emi_status"],
                Paragraph(c["recommendation"], body_style)
            ])
        c_table = Table(table_data, colWidths=[70, 90, 70, 80, 200])
        c_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#FEF2F2')),
            ('ALIGN', (0,0), (-1,-1), 'LEFT'),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#FEE2E2')),
            ('VALIGN', (0,0), (-1,-1), 'TOP'),
            ('TOPPADDING', (0,0), (-1,-1), 5),
            ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ]))
        elements.append(c_table)
        
    doc.build(elements)
    buffer.seek(0)
    return buffer

@app.get("/reports/generate")
def generate_report(type: str = "delinquency", format: str = "pdf", time_range: str = "30D"):
    try:
        # Fetch data for report
        stats_response = dashboard_stats(time_range)
        if not stats_response["success"]:
            raise HTTPException(status_code=500, detail="Failed to load stats for report")
        
        stats = stats_response
        
        cust_response = supabase.table("customers").select("*").execute()
        customers = [enrich_customer(c) for c in cust_response.data]
        filtered = filter_by_time_range(customers, time_range)
        
        # Sort by risk score descending
        high_risk_list = [c for c in filtered if c["risk_level"] == "HIGH"]
        high_risk_list = sorted(high_risk_list, key=lambda x: x["risk_score"], reverse=True)
        
        if format == "pdf":
            pdf_buffer = generate_pdf_report(stats, high_risk_list)
            filename = f"ews_{type}_report_{time_range}_{datetime.now().strftime('%Y%m%d')}.pdf"
            return StreamingResponse(
                pdf_buffer,
                media_type="application/pdf",
                headers={"Content-Disposition": f"attachment; filename={filename}"}
            )
        else: # csv
            output = io.StringIO()
            writer = csv.writer(output)
            # Write header
            writer.writerow(["Customer ID", "Customer Name", "Risk Level", "Risk Score", "Salary", "Credit Utilization", "EMI Status", "Days to Due", "Last Contact", "Loan Type"])
            for c in filtered:
                writer.writerow([
                    c["customer_id"],
                    c["customer_name"],
                    c["risk_level"],
                    c["risk_score"],
                    c["salary"],
                    c["credit_utilization"],
                    c["emi_status"],
                    c["days_until_due"],
                    c["last_contact"],
                    c["loan_type"]
                ])
            output.seek(0)
            filename = f"ews_{type}_report_{time_range}_{datetime.now().strftime('%Y%m%d')}.csv"
            return StreamingResponse(
                io.BytesIO(output.getvalue().encode("utf-8")),
                media_type="text/csv",
                headers={"Content-Disposition": f"attachment; filename={filename}"}
            )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# =====================================================
# PREDICT
# =====================================================

@app.post("/predict")
def predict(request: PredictionRequest):
    try:
        customer_id = request.customer_id
        row = df[df["SK_ID_CURR"] == customer_id]

        if row.empty:
            return {
                "success": False,
                "message": "Customer not found"
            }

        input_data = row.drop(columns=["TARGET"])
        probability = model.predict_proba(input_data)[0][1]

        # =====================================
        # RISK LEVEL
        # =====================================
        if probability >= 0.75:
            risk_level = "HIGH"
            explanation = "Customer has high probability of loan default."
        elif probability >= 0.40:
            risk_level = "MEDIUM"
            explanation = "Customer has medium repayment risk."
        else:
            risk_level = "LOW"
            explanation = "Customer is financially stable."

        # =====================================
        # SHAP VALUES
        # =====================================
        shap_values = explainer.shap_values(input_data)
        
        display_names = {
            "EXT_SOURCE_2": "External Rating 2",
            "EXT_SOURCE_3": "External Rating 3",
            "DAYS_BIRTH": "Client Age",
            "DAYS_EMPLOYED": "Employment Duration",
            "AMT_CREDIT": "Credit Limit",
            "AMT_ANNUITY": "Annuity Amount",
            "AMT_GOODS_PRICE": "Goods Price Value",
            "REGION_POPULATION_RELATIVE": "Region Population",
            "DAYS_REGISTRATION": "Registration Age",
            "DAYS_ID_PUBLISH": "ID Publish Age"
        }

        contribution_df = pd.DataFrame({
            "Feature": [display_names.get(f, f) for f in feature_names],
            "Impact": shap_values[0]
        })

        contribution_df["AbsoluteImpact"] = contribution_df["Impact"].abs()
        contribution_df = contribution_df.sort_values(by="AbsoluteImpact", ascending=False)
        top_factors = contribution_df.head(5)

        return {
            "success": True,
            "customer_id": customer_id,
            "risk_score": round(float(probability), 4),
            "risk_level": risk_level,
            "explanation": explanation,
            "top_risk_factors": top_factors[["Feature", "Impact"]].to_dict(orient="records")
        }

    except Exception as e:
        return {
            "success": False,
            "message": str(e)
        }