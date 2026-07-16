import PageWrapper from '../components/layout/PageWrapper';
import { trendData, alerts } from '../data/mockData';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine, BarChart, Bar, Cell } from 'recharts';
import { Shield, Bell, RefreshCw, Activity } from 'lucide-react';
import RiskBadge from '../components/risk/RiskBadge';

const heatmapData = [
  { loan: 'Home Loan', HIGH: 120, MEDIUM: 340, LOW: 4200 },
  { loan: 'Personal', HIGH: 98, MEDIUM: 380, LOW: 3100 },
  { loan: 'Auto', HIGH: 72, MEDIUM: 290, LOW: 2400 },
  { loan: 'Business', HIGH: 52, MEDIUM: 194, LOW: 1204 },
];

export default function RiskMonitoring() {
  return (
    <PageWrapper title="Risk Monitoring Center">
      {/* Alert thresholds */}
      <div className="grid grid-cols-3 gap-4 mb-5">
        {[
          { label: 'High Risk Threshold', current: 342, limit: 500, color: '#EF4444' },
          { label: 'Delinquency Rate', current: 2.7, limit: 5.0, color: '#F59E0B', suffix: '%' },
          { label: 'Model Confidence', current: 94.3, limit: 85, color: '#10B981', suffix: '%', invert: true },
        ].map(t => (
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
            <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '14px', color: '#F1F5F9' }}>12-Month Delinquency Trend + 30-Day Forecast</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trendData} margin={{ left: -20, right: 10 }}>
              <CartesianGrid stroke="#1E293B" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#475569', fontSize: 11, fontFamily: 'Inter' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#475569', fontSize: 10, fontFamily: 'Roboto Mono' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid #334155', fontFamily: 'Inter', fontSize: 12 }} />
              <ReferenceLine x="May" stroke="#3B82F6" strokeDasharray="4 4" label={{ value: 'Today', fill: '#60A5FA', fontSize: 10 }} />
              <Line type="monotone" dataKey="high" name="High Risk" stroke="#EF4444" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="medium" name="Medium Risk" stroke="#F59E0B" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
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
            {alerts.map(a => (
              <div key={a.id} className="p-2.5 rounded-lg text-xs" style={{ background: '#0F172A', border: '1px solid #334155' }}>
                <div className="flex items-center justify-between mb-1">
                  <span style={{ fontFamily: 'Roboto Mono', color: '#60A5FA' }}>{a.id}</span>
                  <RiskBadge level={a.risk} />
                </div>
                <p style={{ fontFamily: 'Inter', color: '#64748B', lineHeight: 1.4 }}>{a.reason}</p>
                <p style={{ fontFamily: 'Inter', color: '#475569', marginTop: 4 }}>{a.time}</p>
              </div>
            ))}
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
                              style={{ width: `${(row[r]/total)*100}%`, background: r==='HIGH'?'#EF4444':r==='MEDIUM'?'#F59E0B':'#10B981' }}></div>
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
