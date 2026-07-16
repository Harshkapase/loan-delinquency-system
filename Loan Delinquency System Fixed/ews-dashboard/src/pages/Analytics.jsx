import { useState, useEffect } from 'react';
import api from '../services/api';
import PageWrapper from '../components/layout/PageWrapper';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

export default function Analytics() {
  const [timeRange, setTimeRange] = useState('30D');
  const [trendData, setTrendData] = useState([]);
  const [loanMix, setLoanMix] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [timeRange]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const [trendRes, mixRes, statsRes] = await Promise.all([
        api.get(`/trend-data?time_range=${timeRange}`),
        api.get(`/loan-mix?time_range=${timeRange}`),
        api.get(`/dashboard-stats?time_range=${timeRange}`)
      ]);

      if (trendRes.data.success) {
        setTrendData(trendRes.data.trend || []);
      }

      if (mixRes.data.success) {
        setLoanMix(mixRes.data.mix || []);
      }

      if (statsRes.data.success) {
        setStats(statsRes.data);
      }
    } catch (error) {
      console.error("Analytics Error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Derive delinquency rate from trend data
  const monthlyMetrics = trendData.map(d => ({
    ...d,
    delinquencyRate: (d.high + d.medium + d.low) > 0
      ? ((d.high / (d.high + d.medium + d.low)) * 100).toFixed(2)
      : 0,
  }));

  if (loading) {
    return (
      <PageWrapper title="Portfolio Analytics">
        <div style={{ color: '#94A3B8', fontFamily: 'Inter', padding: '20px' }}>
          Loading Analytics...
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper title="Portfolio Analytics">
      {/* Time Range Selector */}
      <div className="flex items-center justify-between mb-5">
        <div>
          {stats && (
            <p style={{ fontFamily: 'Inter', fontSize: '13px', color: '#64748B' }}>
              {stats.total_customers} customers · {stats.high_risk} high risk · Avg score: {stats.avg_risk_score}
            </p>
          )}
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
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* Monthly risk distribution */}
        <div className="rounded-xl p-5" style={{ background: '#1E293B', border: '1px solid #334155' }}>
          <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '14px', color: '#F1F5F9', marginBottom: 16 }}>Risk Distribution Over Time</h3>
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={trendData} margin={{ left: -20 }}>
                <XAxis dataKey="month" tick={{ fill: '#475569', fontSize: 11, fontFamily: 'Inter' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#475569', fontSize: 10, fontFamily: 'Roboto Mono' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid #334155', fontFamily: 'Inter', fontSize: 12 }} />
                <Bar dataKey="high" name="High" stackId="a" fill="#EF4444" />
                <Bar dataKey="medium" name="Medium" stackId="a" fill="#F59E0B" />
                <Bar dataKey="low" name="Low" stackId="a" fill="#10B981" radius={[3,3,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ fontFamily: 'Inter', fontSize: '13px', color: '#64748B', textAlign: 'center', padding: '40px 0' }}>No trend data available.</p>
          )}
        </div>

        {/* Loan Mix Pie */}
        <div className="rounded-xl p-5" style={{ background: '#1E293B', border: '1px solid #334155' }}>
          <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '14px', color: '#F1F5F9', marginBottom: 16 }}>Portfolio Loan Mix</h3>
          {loanMix.length > 0 ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width={160} height={160}>
                <PieChart>
                  <Pie data={loanMix} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value">
                    {loanMix.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-col gap-2">
                {loanMix.map(l => (
                  <div key={l.name} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: l.color }}></div>
                    <span style={{ fontFamily: 'Inter', fontSize: '12px', color: '#94A3B8' }}>{l.name}</span>
                    <span style={{ fontFamily: 'Roboto Mono', fontSize: '12px', color: '#60A5FA' }}>{l.value.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p style={{ fontFamily: 'Inter', fontSize: '13px', color: '#64748B', textAlign: 'center', padding: '40px 0' }}>No loan mix data available.</p>
          )}
        </div>
      </div>

      {/* Delinquency Rate Trend */}
      <div className="rounded-xl p-5" style={{ background: '#1E293B', border: '1px solid #334155' }}>
        <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '14px', color: '#F1F5F9', marginBottom: 16 }}>Delinquency Rate Trend (%)</h3>
        {monthlyMetrics.length > 0 ? (
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={monthlyMetrics} margin={{ left: -20 }}>
              <defs>
                <linearGradient id="dlr" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fill: '#475569', fontSize: 11, fontFamily: 'Inter' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#475569', fontSize: 10, fontFamily: 'Roboto Mono' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid #334155', fontFamily: 'Inter', fontSize: 12 }} formatter={v => [`${v}%`, 'Delinquency Rate']} />
              <Area type="monotone" dataKey="delinquencyRate" stroke="#EF4444" fill="url(#dlr)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <p style={{ fontFamily: 'Inter', fontSize: '13px', color: '#64748B', textAlign: 'center', padding: '40px 0' }}>No data available.</p>
        )}
      </div>
    </PageWrapper>
  );
}
