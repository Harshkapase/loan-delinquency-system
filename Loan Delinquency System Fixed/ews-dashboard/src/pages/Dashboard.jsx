import { useEffect, useState } from "react";
import PageWrapper from "../components/layout/PageWrapper";
import KpiCard from "../components/ui/KpiCard";
import AlertCard from "../components/alerts/AlertCard";
import api from "../services/api";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import { RefreshCw, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload) return null;

  return (
    <div
      className="p-3 rounded-lg text-xs"
      style={{
        background: "#1E293B",
        border: "1px solid #334155"
      }}
    >
      <p
        style={{
          color: "#94A3B8",
          marginBottom: 4,
          fontFamily: "Inter"
        }}
      >
        {label}
      </p>

      {payload.map((p) => (
        <p
          key={p.dataKey}
          style={{
            color: p.color,
            fontFamily: "Roboto Mono"
          }}
        >
          {p.name}: {p.value.toLocaleString()}
        </p>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("30D");

  useEffect(() => {
    loadDashboard();
  }, [timeRange]);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const [statsRes, alertsRes, trendRes] = await Promise.all([
        api.get(`/dashboard-stats?time_range=${timeRange}`),
        api.get(`/alerts?time_range=${timeRange}`),
        api.get(`/trend-data?time_range=${timeRange}`)
      ]);

      if (statsRes.data.success) {
        setStats(statsRes.data);
      }

      if (alertsRes.data.success) {
        setAlerts(alertsRes.data.alerts);
      }

      if (trendRes.data.success) {
        setTrendData(trendRes.data.trend);
      }
    } catch (error) {
      console.error("Dashboard Error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return (
      <PageWrapper title="Dashboard Overview">
        <div
          style={{
            color: "#94A3B8",
            fontFamily: "Inter"
          }}
        >
          Loading Dashboard...
        </div>
      </PageWrapper>
    );
  }

  const kpiData = [
    {
      label: "TOTAL CUSTOMERS",
      value: stats.total_customers
    },
    {
      label: "HIGH RISK",
      value: stats.high_risk
    },
    {
      label: "MEDIUM RISK",
      value: stats.medium_risk
    },
    {
      label: "LOW RISK",
      value: stats.low_risk
    },
    {
      label: "AVG RISK SCORE",
      value: stats.avg_risk_score
    }
  ];

  return (
    <PageWrapper title="Dashboard Overview">

      {/* KPI CARDS */}

      <div className="grid grid-cols-3 xl:grid-cols-5 gap-4 mb-6">
        {kpiData.map((k) => (
          <KpiCard key={k.label} {...k} />
        ))}
      </div>

      <div className="grid grid-cols-5 gap-4">

        {/* TREND CHART */}

        <div
          className="col-span-3 rounded-xl p-5"
          style={{
            background: "#1E293B",
            border: "1px solid #334155"
          }}
        >
          <div className="flex items-center justify-between mb-4">

            <div>
              <h2
                style={{
                  fontFamily: "Poppins",
                  fontWeight: 600,
                  fontSize: "15px",
                  color: "#F1F5F9"
                }}
              >
                Portfolio Risk Trend
              </h2>

              <p
                style={{
                  fontFamily: "Inter",
                  fontSize: "12px",
                  color: "#64748B"
                }}
              >
                {timeRange === "7D" ? "7-day" : timeRange === "30D" ? "30-day" : "90-day"} risk tier distribution
              </p>
            </div>

            <div className="flex gap-2">
              {["7D", "30D", "90D"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTimeRange(t)}
                  className="px-2.5 py-1 rounded text-xs"
                  style={{
                    background:
                      t === timeRange
                        ? "rgba(59,130,246,0.15)"
                        : "transparent",

                    color:
                      t === timeRange
                        ? "#60A5FA"
                        : "#64748B",

                    border:
                      t === timeRange
                        ? "1px solid rgba(59,130,246,0.3)"
                        : "1px solid transparent",

                    fontFamily: "Inter",
                    cursor: "pointer"
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <ResponsiveContainer
            width="100%"
            height={220}
          >
            <AreaChart data={trendData}>

              <defs>

                <linearGradient
                  id="high"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor="#EF4444"
                    stopOpacity={0.3}
                  />

                  <stop
                    offset="95%"
                    stopColor="#EF4444"
                    stopOpacity={0}
                  />
                </linearGradient>

                <linearGradient
                  id="med"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor="#F59E0B"
                    stopOpacity={0.2}
                  />

                  <stop
                    offset="95%"
                    stopColor="#F59E0B"
                    stopOpacity={0}
                  />
                </linearGradient>

              </defs>

              <XAxis dataKey="month" tick={{ fill: '#475569', fontSize: 10, fontFamily: 'Inter' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#475569', fontSize: 10, fontFamily: 'Roboto Mono' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />

              <Area
                type="monotone"
                dataKey="high"
                name="High Risk"
                stroke="#EF4444"
                fill="url(#high)"
              />

              <Area
                type="monotone"
                dataKey="medium"
                name="Medium Risk"
                stroke="#F59E0B"
                fill="url(#med)"
              />

            </AreaChart>
          </ResponsiveContainer>

        </div>

        {/* LIVE ALERTS */}

        <div
          className="col-span-2 rounded-xl p-5 flex flex-col"
          style={{
            background: "#1E293B",
            border: "1px solid #334155"
          }}
        >
          <div className="flex items-center justify-between mb-4">

            <div>

              <h2
                style={{
                  fontFamily: "Poppins",
                  fontWeight: 600,
                  fontSize: "15px",
                  color: "#F1F5F9"
                }}
              >
                Live Alerts
              </h2>

            </div>

            <button
              onClick={loadDashboard}
              className="p-1.5 rounded-lg"
            >
              <RefreshCw
                size={13}
                className="text-slate-400"
              />
            </button>

          </div>

          <div className="flex-1 space-y-1 overflow-y-auto">

            {alerts.length === 0 ? (
              <p
                style={{
                  color: "#64748B",
                  fontFamily: "Inter"
                }}
              >
                No active alerts
              </p>
            ) : (
              alerts
                .slice(0, 6)
                .map((a, index) => (
                  <AlertCard
                    key={index}
                    alert={{
                      id: a.customer_id,
                      risk: a.risk_level,
                      reason: a.reason,
                      time: a.time || "Now"
                    }}
                  />
                ))
            )}

          </div>

          <button
            onClick={() => navigate("/customers")}
            className="flex items-center justify-center gap-1.5 mt-3 pt-3 border-t border-slate-700 text-xs text-blue-400"
          >
            View All Alerts
            <ChevronRight size={12} />
          </button>

        </div>

      </div>

    </PageWrapper>
  );
}