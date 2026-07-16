import PageWrapper from '../components/layout/PageWrapper';
import { reports } from '../data/mockData';

import {
  FileText,
  Download,
  Plus,
  Clock,
  CheckCircle,
  AlertTriangle,
  ShieldAlert
} from 'lucide-react';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';


// =====================================================
// SAMPLE REPORT DATA
// =====================================================

const sampleReportData = [

  {
    customerId: "100002",
    customerName: "Rahul Sharma",
    riskLevel: "HIGH",
    riskScore: 0.91,
    emiStatus: "Overdue",
    salaryStability: "Low",
    creditUtilization: "92%",
    savingsTrend: "Declining",
    delinquencyProbability: "91%",
    topFactors: [
      "High credit utilization",
      "Repeated EMI delays",
      "Salary instability",
      "High transaction volatility"
    ],
    recommendation:
      "Immediate intervention required. High probability of delinquency detected."
  },

  {
    customerId: "100184",
    customerName: "Priya Verma",
    riskLevel: "MEDIUM",
    riskScore: 0.63,
    emiStatus: "Delayed",
    salaryStability: "Moderate",
    creditUtilization: "68%",
    savingsTrend: "Stable",
    delinquencyProbability: "63%",
    topFactors: [
      "Moderate EMI delay",
      "Increasing liabilities",
      "Credit card dependency"
    ],
    recommendation:
      "Monitor customer closely and recommend financial restructuring."
  },

  {
    customerId: "100981",
    customerName: "Arjun Patel",
    riskLevel: "LOW",
    riskScore: 0.18,
    emiStatus: "On Time",
    salaryStability: "High",
    creditUtilization: "21%",
    savingsTrend: "Growing",
    delinquencyProbability: "18%",
    topFactors: [
      "Low transaction risk",
      "Strong repayment history"
    ],
    recommendation:
      "Customer is financially stable. Continue standard monitoring."
  }

];


// =====================================================
// BADGE COLORS
// =====================================================

const formatBadge = (f) => {

  const colors = {

    PDF: '#EF4444',

    CSV: '#10B981',

    Excel: '#3B82F6'
  };

  return (

    <span
      key={f}
      className="px-1.5 py-0.5 rounded text-xs mr-1"
      style={{
        background: `${colors[f]}15`,
        color: colors[f],
        fontFamily: 'Inter',
        fontWeight: 500
      }}
    >
      {f}
    </span>
  );
};


// =====================================================
// MAIN COMPONENT
// =====================================================

export default function Reports() {

  // =====================================================
  // GENERATE REPORT
  // =====================================================

  const generateReport = (reportName) => {

    alert(`${reportName} generated successfully`);
  };


  // =====================================================
  // EXPORT PROFESSIONAL PDF
  // =====================================================

  const exportPDF = (reportName) => {

    const doc = new jsPDF();

    // =================================================
    // COLORS
    // =================================================

    const primary = '#1E3A8A';

    const dark = '#0F172A';


    // =================================================
    // HEADER
    // =================================================

    doc.setFillColor(primary);

    doc.rect(0, 0, 210, 35, 'F');

    doc.setTextColor(255, 255, 255);

    doc.setFontSize(24);

    doc.text(
      'AI Loan Delinquency Report',
      14,
      20
    );

    doc.setFontSize(11);

    doc.text(
      `Generated: ${new Date().toLocaleString()}`,
      14,
      28
    );

    let y = 45;


    // =================================================
    // CUSTOMER REPORTS
    // =================================================

    sampleReportData.forEach((c, index) => {

      // CARD

      doc.setFillColor(248, 250, 252);

      doc.roundedRect(
        10,
        y,
        190,
        72,
        4,
        4,
        'F'
      );

      // TITLE

      doc.setTextColor(dark);

      doc.setFontSize(16);

      doc.text(
        `Customer ${index + 1}`,
        16,
        y + 10
      );

      // RISK BADGE

      let riskColor = '#10B981';

      if (c.riskLevel === 'HIGH') {
        riskColor = '#EF4444';
      }

      if (c.riskLevel === 'MEDIUM') {
        riskColor = '#F59E0B';
      }

      doc.setFillColor(riskColor);

      doc.roundedRect(
        150,
        y + 3,
        35,
        10,
        3,
        3,
        'F'
      );

      doc.setTextColor(255, 255, 255);

      doc.setFontSize(10);

      doc.text(
        c.riskLevel,
        161,
        y + 10
      );

      // CUSTOMER DETAILS

      doc.setTextColor(dark);

      doc.setFontSize(11);

      const details = [

        `Customer ID: ${c.customerId}`,

        `Customer Name: ${c.customerName}`,

        `Risk Score: ${c.riskScore}`,

        `EMI Status: ${c.emiStatus}`,

        `Salary Stability: ${c.salaryStability}`,

        `Credit Utilization: ${c.creditUtilization}`,

        `Savings Trend: ${c.savingsTrend}`,

        `Delinquency Probability: ${c.delinquencyProbability}`

      ];

      let detailY = y + 20;

      details.forEach((line) => {

        doc.text(
          line,
          18,
          detailY
        );

        detailY += 6;
      });


      // =================================================
      // FACTORS TABLE
      // =================================================

      autoTable(doc, {

        startY: y + 5,

        margin: { left: 105 },

        tableWidth: 85,

        head: [['Top Risk Factors']],

        body: c.topFactors.map((f) => [f]),

        styles: {

          fontSize: 9,

          cellPadding: 2
        },

        headStyles: {

          fillColor: [30, 58, 138]
        }
      });


      // =================================================
      // RECOMMENDATION BOX
      // =================================================

      doc.setFillColor(219, 234, 254);

      doc.roundedRect(
        15,
        y + 58,
        175,
        10,
        2,
        2,
        'F'
      );

      doc.setTextColor(dark);

      doc.setFontSize(9);

      doc.text(
        `AI Recommendation: ${c.recommendation}`,
        18,
        y + 64
      );

      y += 84;


      // PAGE BREAK

      if (y > 230) {

        doc.addPage();

        y = 20;
      }

    });


    // =================================================
    // FOOTER
    // =================================================

    doc.setDrawColor(200);

    doc.line(
      10,
      285,
      200,
      285
    );

    doc.setFontSize(9);

    doc.setTextColor(100);

    doc.text(
      'AI Early Warning System • Loan Delinquency Monitoring',
      14,
      291
    );


    // =================================================
    // SAVE
    // =================================================

    doc.save(`${reportName}.pdf`);
  };


  // =====================================================
  // UI
  // =====================================================

  return (

    <PageWrapper title="Reports">

      {/* TOP BAR */}

      <div className="flex items-center justify-between mb-5">

        <div>

          <p
            style={{
              fontFamily: 'Inter',
              fontSize: '13px',
              color: '#64748B'
            }}
          >
            Generate, schedule, and export portfolio risk reports
          </p>

        </div>

        <button
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium"
          style={{
            background: 'linear-gradient(135deg, #3B82F6, #1D4ED8)',
            color: 'white',
            fontFamily: 'Inter'
          }}
        >
          <Plus size={14} />

          Custom Report
        </button>

      </div>


      {/* REPORT CARDS */}

      <div className="grid grid-cols-2 gap-4">

        {reports.map((r, i) => (

          <div
            key={i}
            className="rounded-xl p-5 transition-all hover:border-blue-500/30"
            style={{
              background: '#1E293B',
              border: '1px solid #334155'
            }}
          >

            {/* HEADER */}

            <div className="flex items-start justify-between mb-3">

              <div className="flex items-start gap-3">

                <div
                  className="p-2 rounded-lg mt-0.5"
                  style={{
                    background: 'rgba(59,130,246,0.1)'
                  }}
                >
                  <FileText
                    size={16}
                    style={{
                      color: '#3B82F6'
                    }}
                  />
                </div>

                <div>

                  <h3
                    style={{
                      fontFamily: 'Poppins',
                      fontWeight: 600,
                      fontSize: '14px',
                      color: '#F1F5F9',
                      marginBottom: 4
                    }}
                  >
                    {r.type}
                  </h3>

                  <p
                    style={{
                      fontFamily: 'Inter',
                      fontSize: '12px',
                      color: '#64748B',
                      lineHeight: 1.5
                    }}
                  >
                    {r.desc}
                  </p>

                </div>

              </div>

            </div>


            {/* FORMATS */}

            <div className="flex items-center gap-2 mb-4">

              {r.formats.map(f => formatBadge(f))}

            </div>


            {/* STATS */}

            <div
              className="grid grid-cols-3 gap-2 mb-5"
            >

              <div
                className="rounded-lg p-3"
                style={{
                  background: '#0F172A'
                }}
              >

                <div className="flex items-center gap-1 mb-1">

                  <ShieldAlert
                    size={14}
                    color="#EF4444"
                  />

                  <span
                    style={{
                      fontSize: '11px',
                      color: '#94A3B8'
                    }}
                  >
                    High Risk
                  </span>

                </div>

                <p
                  style={{
                    fontSize: '18px',
                    color: 'white',
                    fontWeight: 700
                  }}
                >
                  342
                </p>

              </div>


              <div
                className="rounded-lg p-3"
                style={{
                  background: '#0F172A'
                }}
              >

                <div className="flex items-center gap-1 mb-1">

                  <AlertTriangle
                    size={14}
                    color="#F59E0B"
                  />

                  <span
                    style={{
                      fontSize: '11px',
                      color: '#94A3B8'
                    }}
                  >
                    Medium
                  </span>

                </div>

                <p
                  style={{
                    fontSize: '18px',
                    color: 'white',
                    fontWeight: 700
                  }}
                >
                  1204
                </p>

              </div>


              <div
                className="rounded-lg p-3"
                style={{
                  background: '#0F172A'
                }}
              >

                <div className="flex items-center gap-1 mb-1">

                  <CheckCircle
                    size={14}
                    color="#10B981"
                  />

                  <span
                    style={{
                      fontSize: '11px',
                      color: '#94A3B8'
                    }}
                  >
                    Safe
                  </span>

                </div>

                <p
                  style={{
                    fontSize: '18px',
                    color: 'white',
                    fontWeight: 700
                  }}
                >
                  10904
                </p>

              </div>

            </div>


            {/* FOOTER */}

            <div className="flex items-center justify-between">

              <div className="flex items-center gap-1.5">

                <Clock
                  size={12}
                  className="text-slate-600"
                />

                <span
                  style={{
                    fontFamily: 'Inter',
                    fontSize: '11px',
                    color: '#475569'
                  }}
                >
                  {r.lastRun
                    ? `Last run: ${r.lastRun}`
                    : 'Never run'}
                </span>

              </div>


              {/* BUTTONS */}

              <div className="flex gap-2">

                <button
                  onClick={() => generateReport(r.type)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                  style={{
                    background: 'rgba(59,130,246,0.1)',
                    color: '#60A5FA',
                    border: '1px solid rgba(59,130,246,0.2)',
                    fontFamily: 'Inter'
                  }}
                >
                  Generate
                </button>

                <button
                  onClick={() => exportPDF(r.type)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition-colors"
                  style={{
                    background: 'rgba(16,185,129,0.1)',
                    color: '#10B981',
                    border: '1px solid rgba(16,185,129,0.2)',
                    fontFamily: 'Inter'
                  }}
                >
                  <Download size={12} />

                  Export
                </button>

              </div>

            </div>

          </div>

        ))}

      </div>


      {/* SCHEDULED REPORTS */}

      <div
        className="mt-4 rounded-xl p-5"
        style={{
          background: '#1E293B',
          border: '1px solid #334155'
        }}
      >

        <h3
          style={{
            fontFamily: 'Poppins',
            fontWeight: 600,
            fontSize: '14px',
            color: '#F1F5F9',
            marginBottom: 12
          }}
        >
          Scheduled Reports
        </h3>

        <div className="space-y-3">

          {[
            {
              name: 'Daily Delinquency Report',
              schedule: 'Every day at 08:00 AM',
              status: 'Active',
              nextRun: 'Tomorrow 08:00'
            },

            {
              name: 'Monthly Portfolio Summary',
              schedule: '1st of every month',
              status: 'Active',
              nextRun: 'Jun 1, 2026'
            }

          ].map(s => (

            <div
              key={s.name}
              className="flex items-center justify-between p-3 rounded-lg"
              style={{
                background: '#0F172A',
                border: '1px solid #334155'
              }}
            >

              <div className="flex items-center gap-3">

                <div className="w-2 h-2 rounded-full bg-green-400"></div>

                <div>

                  <p
                    style={{
                      fontFamily: 'Inter',
                      fontSize: '13px',
                      color: '#F1F5F9'
                    }}
                  >
                    {s.name}
                  </p>

                  <p
                    style={{
                      fontFamily: 'Inter',
                      fontSize: '11px',
                      color: '#64748B'
                    }}
                  >
                    {s.schedule} · Next: {s.nextRun}
                  </p>

                </div>

              </div>

              <span
                className="px-2 py-1 rounded text-xs"
                style={{
                  background: 'rgba(16,185,129,0.1)',
                  color: '#10B981',
                  fontFamily: 'Inter'
                }}
              >
                {s.status}
              </span>

            </div>

          ))}

        </div>

      </div>

    </PageWrapper>
  );
}