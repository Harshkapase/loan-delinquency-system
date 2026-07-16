import PageWrapper from '../components/layout/PageWrapper';
import { shapFeatures } from '../data/mockData';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ScatterChart, Scatter, Legend } from 'recharts';
import { Lightbulb, ToggleLeft, ToggleRight } from 'lucide-react';
import { useState } from 'react';

const portfolioFeatures = [
  { feature: 'Credit Utilization', importance: 0.34, direction: 'risk' },
  { feature: 'EMI Instability', importance: 0.28, direction: 'risk' },
  { feature: 'Salary Delay', importance: 0.21, direction: 'risk' },
  { feature: 'Savings Balance', importance: 0.15, direction: 'protective' },
  { feature: 'Employment Years', importance: 0.11, direction: 'protective' },
  { feature: 'Monthly Income', importance: 0.09, direction: 'protective' },
  { feature: 'Loan-to-Income', importance: 0.07, direction: 'risk' },
];

export default function ShapInsights() {
  const [scope, setScope] = useState('portfolio');
  const [timeRange, setTimeRange] = useState('30D');

  return (
    <PageWrapper title="SHAP Explainability">
      {/* Controls */}
      <div className="flex items-center gap-4 mb-5">
        <div className="flex items-center gap-2 p-1 rounded-lg" style={{ background: '#1E293B', border: '1px solid #334155' }}>
          {['portfolio','customer'].map(s => (
            <button key={s} onClick={() => setScope(s)}
              className="px-3 py-1.5 rounded-md text-xs font-medium transition-colors capitalize"
              style={{ background: scope===s?'rgba(59,130,246,0.2)':'transparent', color: scope===s?'#60A5FA':'#64748B', fontFamily: 'Inter' }}>
              {s === 'portfolio' ? '🌐 Portfolio Level' : '👤 Customer Level'}
            </button>
          ))}
        </div>
        <div className="flex gap-2 ml-auto">
          {['7D','30D','90D'].map(t => (
            <button key={t} onClick={() => setTimeRange(t)}
              className="px-2.5 py-1 rounded text-xs"
              style={{ background: timeRange===t?'rgba(59,130,246,0.15)':'transparent', color: timeRange===t?'#60A5FA':'#64748B', border: `1px solid ${timeRange===t?'rgba(59,130,246,0.3)':'transparent'}`, fontFamily: 'Inter' }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* Feature Importance */}
        <div className="rounded-xl p-5" style={{ background: '#1E293B', border: '1px solid #334155' }}>
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb size={15} style={{ color: '#F59E0B' }} />
            <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '14px', color: '#F1F5F9' }}>Feature Importance Ranking</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={portfolioFeatures} layout="vertical" margin={{ left: 100, right: 20 }}>
              <XAxis type="number" domain={[0, 0.4]} tick={{ fill: '#475569', fontSize: 10, fontFamily: 'Roboto Mono' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="feature" tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'Inter' }} axisLine={false} tickLine={false} width={100} />
              <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid #334155', fontFamily: 'Inter', fontSize: 12 }} formatter={v => v.toFixed(3)} />
              <Bar dataKey="importance" radius={3}>
                {portfolioFeatures.map((f, i) => <Cell key={i} fill={f.direction==='risk'?'#EF4444':'#10B981'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-3">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full" style={{ background: '#EF4444' }}></div>
              <span style={{ fontFamily: 'Inter', fontSize: '11px', color: '#64748B' }}>Risk-increasing</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full" style={{ background: '#10B981' }}></div>
              <span style={{ fontFamily: 'Inter', fontSize: '11px', color: '#64748B' }}>Protective factor</span>
            </div>
          </div>
        </div>

        {/* Contribution Table */}
        <div className="rounded-xl p-5" style={{ background: '#1E293B', border: '1px solid #334155' }}>
          <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '14px', color: '#F1F5F9', marginBottom: 16 }}>Contribution Analysis</h3>
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: '1px solid #334155' }}>
                {['Feature','SHAP Value','Direction','Percentile'].map(h => (
                  <th key={h} className="text-left pb-2" style={{ fontFamily: 'Inter', fontSize: '11px', color: '#475569', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {portfolioFeatures.map((f, i) => (
                <tr key={f.feature} style={{ borderBottom: '1px solid #1E293B' }}>
                  <td className="py-2.5" style={{ fontFamily: 'Inter', fontSize: '12px', color: '#94A3B8' }}>{f.feature}</td>
                  <td style={{ fontFamily: 'Roboto Mono', fontSize: '12px', color: f.direction==='risk'?'#EF4444':'#10B981' }}>
                    {f.direction==='risk'?'+':'-'}{f.importance.toFixed(3)}
                  </td>
                  <td>
                    <span className="px-2 py-0.5 rounded text-xs" style={{
                      background: f.direction==='risk'?'rgba(239,68,68,0.1)':'rgba(16,185,129,0.1)',
                      color: f.direction==='risk'?'#EF4444':'#10B981',
                      fontFamily: 'Inter'
                    }}>
                      {f.direction==='risk'?'↑ Risk':'↓ Protective'}
                    </span>
                  </td>
                  <td style={{ fontFamily: 'Roboto Mono', fontSize: '12px', color: '#60A5FA' }}>
                    P{Math.floor(60 + i * 5)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Waterfall placeholder */}
      <div className="rounded-xl p-5" style={{ background: '#1E293B', border: '1px solid #334155' }}>
        <div className="flex items-center justify-between mb-4">
          <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '14px', color: '#F1F5F9' }}>Individual Customer Waterfall (SHAP Explanation)</h3>
          <select className="px-3 py-1.5 rounded-lg text-xs outline-none"
            style={{ background: '#0F172A', border: '1px solid #334155', color: '#94A3B8', fontFamily: 'Inter' }}>
            <option>CUS-4821</option><option>CUS-3317</option><option>CUS-7092</option>
          </select>
        </div>
        <div className="space-y-2">
          {[
            { label: 'Base Value', value: 0.35, width: 35, color: '#475569', offset: 0 },
            { label: '+ Credit Util.', value: 0.34, width: 34, color: '#EF4444', offset: 35 },
            { label: '+ EMI Instability', value: 0.28, width: 28, color: '#EF4444', offset: 69 },
            { label: '- Employment', value: -0.11, width: 11, color: '#10B981', offset: 58 },
            { label: 'Final Score: 0.91', value: 0.91, width: 91, color: '#EF4444', offset: 0 },
          ].map(row => (
            <div key={row.label} className="flex items-center gap-3">
              <span style={{ fontFamily: 'Inter', fontSize: '11px', color: '#64748B', width: 130, flexShrink: 0 }}>{row.label}</span>
              <div className="flex-1 relative h-5">
                <div className="absolute h-full rounded"
                  style={{ left: `${row.offset}%`, width: `${row.width}%`, background: row.color, opacity: 0.8 }}></div>
              </div>
              <span style={{ fontFamily: 'Roboto Mono', fontSize: '11px', color: row.value > 0 ? '#EF4444' : '#10B981', width: 40, flexShrink: 0 }}>
                {row.value > 0 ? '+' : ''}{row.value.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}
