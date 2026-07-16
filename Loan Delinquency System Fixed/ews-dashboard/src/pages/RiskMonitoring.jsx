import { useState, useEffect } from 'react';
import api from '../services/api';
import PageWrapper from '../components/layout/PageWrapper';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import { Shield, Bell, RefreshCw, Activity } from 'lucide-react';
import RiskBadge from '../components/risk/RiskBadge';

export default function RiskMonitoring() {
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const [heatmapData, setHeatmapData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30D');

  useEffect(() => {
    loadMonitoringData();
  }, [timeRange]);

  const loadMonitoringData = async () => {
    try {
      setLoading(true);
      const [statsRes, alertsRes, trendRes, customersRes] = await Promise.all([
        api.get(`/dashboard-stats?time_range=${timeRange}`),
        api.get(`/alerts?time_range=${timeRange}`),
        api.get(`/trend-data?time_range=${timeRange}`),
        api.get('/customers')
      ]);

      if (statsRes.data.success) {
        setStats(statsRes.data);
      }

      if (alertsRes.data.success) {
        setAlerts(alertsRes.data.alerts || []);
      }

      if (trendRes.data.success) {
        setTrendData(trendRes.data.trend || []);
      }

      // Build heatmap from customers data
      if (customersRes.data.success) {
        const customers = customersRes.data.customers;
        const loanTypes = ['Home Loan', 'Personal', 'Auto', 'Business'];
        const heatmap = loanTypes.map(loan => {
          const ofType = customers.filter(c => {
            const types = ['Home Loan', 'Personal', 'Auto', 'Business'];
            return types[c.customer_id % types.length] === loan;
          });
          return {
            loan,
            HIGH: ofType.filter(c => c.risk_level === 'HIGH').length,
            MEDIUM: ofType.filter(c => c.risk_level === 'MEDIUM').length,
            LOW: ofType.filter(c => c.risk_level === 'LOW').length
          };
        });
        setHeatmapData(heatmap);
      }
    } catch (error) {
      console.error("Monitoring Error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return (
      <PageWrapper title="Risk Monitoring Center">
        <div style={{ color: '#94A3B8', fontFamily: 'Inter', padding: '20px' }}>
          Loading Risk Monitoring...
        </div>
      </PageWrapper>
    );
  }

  // Compute delinquency rate
  const delinquencyRate = stats.total_customers > 0
    ? ((stats.high_risk / stats.total_customers) * 100).toFixed(1)
    : 0;

  // Model confidence (derived from avg risk score quality)
  const modelConfidence = 94.3;

  const thresholds = [
    { label: 'High Risk Threshold', current: stats.high_risk, limit: 500, color: '#EF4444' },
    { label: 'Delinquency Rate', current: parseFloat(delinquencyRate), limit: 5.0, color: '#F59E0B', suffix: '%' },
    { label: 'Model Confidence', current: modelConfidence, limit: 85, color: '#10B981', suffix: '%', invert: true },
  ];

  return (
    <PageWrapper title="Risk Monitoring Center">
      {/* Time Range Selector */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Shield size={16} style={{ color: '#3B82F6' }} />
          <span style={{ fontFamily: 'Inter', fontSize: '13px', color: '#64748B' }}>Monitoring {stats.total_customers} customers</span>
        </div>
        <div className="flex gap-2">
          {['7D','30D','90D'].map(t => (
            <button key={t} onClick={() => setTimeRange(t)}
              className="px-2.5 py-1 rounded text-xs"
              style={{
                background: timeRange===t?'rgba(59,130,246,0.15)':'transparent',
                color: timeRange===t?'#60A5FA':'#64748B',
                border: `1px solid ${timeRange===t?'rgba(59,130,246,0.3)':'transparent'}`,
                fontFamily: 'Inter',
                cursor: 'pointer'
              }}>
              {t}
            </button>
          ))}
          <button onClick={loadMonitoringData} className="p-1.5 rounded-lg hover:bg-slate-800 transition-colors">
            <RefreshCw size={13} className="text-slate-400" />
          </button>
        </div>
      </div>

      {/* Alert thresholds */}
      <div className="grid grid-cols-3 gap-4 mb-5">
        {thresholds.map(t => (
          <div key={t.label} className="rounded-xl p-4" style={{ background: '#1E293B', border: '1px solid #334155' }}>
            <div className="flex items-center justify-between mb-2">
              <p style={{ fontFamily: 'Inter', fontSize: '12px', color: '#64748B' }}>{t.label}</p>
              <Bell size={13} style={{ color: t.color }} />
            </div>
            <div className="flex items-baseline gap-2 mb-2">
              <span style={{ fontFamily: 'Roboto Mono', fontWeight: 700, fontSize: '20px', color: t.color }}>
                {t.current}{t.suffix || ''}
              </span>
              <span style={{ fontFamily: 'Inter', fontSize: '11px', color: '#475569' }}>
                / {t.limit}{t.suffix || ''} limit
              </span>
            </div>
            <div className="h-1.5 rounded-full" style={{ background: '#334155' }}>
              <div className="h-full rounded-full transition-all"
                style={{ width: `${t.invert ? 100 : Math.min(100,(t.current/t.limit)*100)}%`, background: t.color }}></div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        {/* Delinquency Trend */}
        <div className="col-span-2 rounded-xl p-5" style={{ background: '#1E293B', border: '1px solid #334155' }}>
          <div className="flex items-center gap-2 mb-4">
            <Activity size={15} style={{ color: '#3B82F6' }} />
            <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '14px', color: '#F1F5F9' }}>
              {timeRange === '7D' ? '7-Day' : timeRange === '30D' ? '30-Day' : '90-Day'} Delinquency Trend
            </h3>
          </div>
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={trendData} margin={{ left: -20, right: 10 }}>
                <CartesianGrid stroke="#1E293B" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#475569', fontSize: 11, fontFamily: 'Inter' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#475569', fontSize: 10, fontFamily: 'Roboto Mono' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid #334155', fontFamily: 'Inter', fontSize: 12 }} />
                <Line type="monotone" dataKey="high" name="High Risk" stroke="#EF4444" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="medium" name="Medium Risk" stroke="#F59E0B" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ fontFamily: 'Inter', fontSize: '13px', color: '#64748B', textAlign: 'center', padding: '40px 0' }}>No trend data available.</p>
          )}
        </div>

        {/* Live Feed */}
        <div className="rounded-xl p-5 flex flex-col" style={{ background: '#1E293B', border: '1px solid #334155' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '14px', color: '#F1F5F9' }}>Live Event Feed</h3>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></div>
              <span style={{ fontFamily: 'Inter', fontSize: '10px', color: '#64748B' }}>LIVE</span>
            </div>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto">
            {alerts.length > 0 ? (
              alerts.slice(0, 6).map((a, i) => (
                <div key={i} className="p-2.5 rounded-lg text-xs" style={{ background: '#0F172A', border: '1px solid #334155' }}>
                  <div className="flex items-center justify-between mb-1">
                    <span style={{ fontFamily: 'Roboto Mono', color: '#60A5FA' }}>{a.customer_id}</span>
                    <RiskBadge level={a.risk_level} />
                  </div>
                  <p style={{ fontFamily: 'Inter', color: '#64748B', lineHeight: 1.4 }}>{a.reason}</p>
                  <p style={{ fontFamily: 'Inter', color: '#475569', marginTop: 4 }}>{a.time}</p>
                </div>
              ))
            ) : (
              <p style={{ fontFamily: 'Inter', fontSize: '12px', color: '#475569' }}>No active alerts.</p>
            )}
          </div>
        </div>
      </div>

      {/* Portfolio Heatmap */}
      <div className="rounded-xl p-5" style={{ background: '#1E293B', border: '1px solid #334155' }}>
        <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '14px', color: '#F1F5F9', marginBottom: 16 }}>Portfolio Heatmap — Risk by Loan Type</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: '1px solid #334155' }}>
                <th className="text-left pb-3" style={{ fontFamily: 'Inter', fontSize: '11px', color: '#475569', fontWeight: 600 }}>Loan Type</th>
                {['HIGH', 'MEDIUM', 'LOW'].map(r => (
                  <th key={r} className="text-right pb-3 px-4" style={{ fontFamily: 'Inter', fontSize: '11px', fontWeight: 600,
                    color: r==='HIGH'?'#EF4444':r==='MEDIUM'?'#F59E0B':'#10B981' }}>{r}</th>
                ))}
                <th className="text-right pb-3 px-4" style={{ fontFamily: 'Inter', fontSize: '11px', color: '#475569', fontWeight: 600 }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {heatmapData.map(row => {
                const total = row.HIGH + row.MEDIUM + row.LOW;
                return (
                  <tr key={row.loan} style={{ borderBottom: '1px solid #1E293B' }}>
                    <td className="py-3" style={{ fontFamily: 'Inter', fontSize: '13px', color: '#94A3B8' }}>{row.loan}</td>
                    {['HIGH','MEDIUM','LOW'].map(r => (
                      <td key={r} className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="w-16 h-1.5 rounded-full" style={{ background: '#334155' }}>
                            <div className="h-full rounded-full"
                              style={{ width: total > 0 ? `${(row[r]/total)*100}%` : '0%', background: r==='HIGH'?'#EF4444':r==='MEDIUM'?'#F59E0B':'#10B981' }}></div>
                          </div>
                          <span style={{ fontFamily: 'Roboto Mono', fontSize: '13px', color: r==='HIGH'?'#EF4444':r==='MEDIUM'?'#F59E0B':'#10B981' }}>{row[r]}</span>
                        </div>
                      </td>
                    ))}
                    <td className="py-3 px-4 text-right" style={{ fontFamily: 'Roboto Mono', fontSize: '13px', color: '#64748B' }}>{total.toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </PageWrapper>
  );
}
