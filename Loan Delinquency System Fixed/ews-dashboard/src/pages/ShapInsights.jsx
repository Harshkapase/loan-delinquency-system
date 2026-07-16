import { useState, useEffect } from 'react';
import api from '../services/api';
import PageWrapper from '../components/layout/PageWrapper';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Lightbulb } from 'lucide-react';

export default function ShapInsights() {

  const [scope, setScope] = useState('portfolio');
  const [timeRange, setTimeRange] = useState('30D');

  const [customerSearch, setCustomerSearch] = useState("");
  const [shapData, setShapData] = useState([]);
  const [prediction, setPrediction] = useState(null);

  // Portfolio-level data
  const [portfolioFeatures, setPortfolioFeatures] = useState([]);
  const [portfolioLoading, setPortfolioLoading] = useState(false);

  // Load portfolio SHAP data when scope is 'portfolio' or timeRange changes
  useEffect(() => {
    if (scope === 'portfolio') {
      loadPortfolioShap();
    }
  }, [scope, timeRange]);

  const loadPortfolioShap = async () => {
    try {
      setPortfolioLoading(true);
      const res = await api.get(`/portfolio-shap?time_range=${timeRange}`);
      if (res.data.success) {
        setPortfolioFeatures(res.data.features || []);
      }
    } catch (error) {
      console.error("Portfolio SHAP error:", error);
    } finally {
      setPortfolioLoading(false);
    }
  };

  const loadCustomerPrediction = async () => {
    if (!customerSearch) {
      alert("Please enter a Customer ID");
      return;
    }

    try {
      const res = await api.post("/predict", {
        customer_id: Number(customerSearch)
      });

      if (!res.data.success) {
        alert("Customer not found");
        return;
      }

      setPrediction(res.data);
      setShapData(res.data.top_risk_factors || []);
    } catch (error) {
      console.error(error);
      alert("Failed to load prediction");
    }
  };

  // Use portfolio features for the display data
  const displayFeatures = portfolioFeatures.length > 0 ? portfolioFeatures : [];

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
              style={{ background: timeRange===t?'rgba(59,130,246,0.15)':'transparent', color: timeRange===t?'#60A5FA':'#64748B', border: `1px solid ${timeRange===t?'rgba(59,130,246,0.3)':'transparent'}`, fontFamily: 'Inter', cursor: 'pointer' }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {scope === 'portfolio' && (
        <>
          {portfolioLoading ? (
            <div className="rounded-xl p-10 text-center" style={{ background: '#1E293B', border: '1px solid #334155' }}>
              <p style={{ fontFamily: 'Inter', color: '#94A3B8' }}>Loading portfolio SHAP analysis...</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 mb-4">
              {/* Feature Importance */}
              <div className="rounded-xl p-5" style={{ background: '#1E293B', border: '1px solid #334155' }}>
                <div className="flex items-center gap-2 mb-4">
                  <Lightbulb size={15} style={{ color: '#F59E0B' }} />
                  <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '14px', color: '#F1F5F9' }}>Feature Importance Ranking</h3>
                </div>
                {displayFeatures.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={displayFeatures} layout="vertical" margin={{ left: 100, right: 20 }}>
                      <XAxis type="number" domain={[0, 'auto']} tick={{ fill: '#475569', fontSize: 10, fontFamily: 'Roboto Mono' }} axisLine={false} tickLine={false} />
                      <YAxis type="category" dataKey="feature" tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'Inter' }} axisLine={false} tickLine={false} width={100} />
                      <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid #334155', fontFamily: 'Inter', fontSize: 12 }} formatter={v => v.toFixed(4)} />
                      <Bar dataKey="importance" radius={3}>
                        {displayFeatures.map((f, i) => <Cell key={i} fill={f.direction==='risk'?'#EF4444':'#10B981'} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p style={{ fontFamily: 'Inter', fontSize: '13px', color: '#64748B' }}>No portfolio SHAP data available.</p>
                )}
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
                      {['Feature','SHAP Value','Direction','Rank'].map(h => (
                        <th key={h} className="text-left pb-2" style={{ fontFamily: 'Inter', fontSize: '11px', color: '#475569', fontWeight: 600 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {displayFeatures.map((f, i) => (
                      <tr key={f.feature} style={{ borderBottom: '1px solid #1E293B' }}>
                        <td className="py-2.5" style={{ fontFamily: 'Inter', fontSize: '12px', color: '#94A3B8' }}>{f.feature}</td>
                        <td style={{ fontFamily: 'Roboto Mono', fontSize: '12px', color: f.direction==='risk'?'#EF4444':'#10B981' }}>
                          {f.direction==='risk'?'+':'-'}{f.importance.toFixed(4)}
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
                          #{i + 1}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Individual Customer Waterfall (always visible at bottom, or primary when scope is 'customer') */}
      <div className="rounded-xl p-5" style={{ background: '#1E293B', border: '1px solid #334155' }}>
        <div className="flex items-center justify-between mb-4">
          <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '14px', color: '#F1F5F9' }}>Individual Customer Waterfall (SHAP Explanation)</h3>
          <div className="flex gap-2">
            <input
              type="text"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  loadCustomerPrediction();
                }
              }}
              placeholder="Enter Customer ID"
              value={customerSearch}
              onChange={(e) => setCustomerSearch(e.target.value)}
              className="px-3 py-2 rounded-lg text-sm"
              style={{
                background: '#0F172A',
                border: '1px solid #334155',
                color: '#F1F5F9',
                fontFamily: 'Roboto Mono'
              }}
            />
            <button
              onClick={loadCustomerPrediction}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              style={{
                background: 'linear-gradient(135deg, #3B82F6, #1D4ED8)',
                color: 'white',
                fontFamily: 'Inter',
                cursor: 'pointer'
              }}
            >
              Search
            </button>
          </div>
        </div>

        {prediction && (
          <div
            className="mb-4 p-3 rounded-lg flex items-center gap-6"
            style={{
              background: '#0F172A',
              border: '1px solid #334155'
            }}
          >
            <div style={{ fontFamily: 'Inter', fontSize: '13px', color: '#F1F5F9' }}>
              Customer ID: <span style={{ fontFamily: 'Roboto Mono', color: '#60A5FA' }}>{prediction.customer_id}</span>
            </div>
            <div style={{ fontFamily: 'Inter', fontSize: '13px', color: '#F1F5F9' }}>
              Risk Score: <span style={{ fontFamily: 'Roboto Mono', color: prediction.risk_level === 'HIGH' ? '#EF4444' : prediction.risk_level === 'MEDIUM' ? '#F59E0B' : '#10B981', fontWeight: 700 }}>{prediction.risk_score}</span>
            </div>
            <div>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{
                background: prediction.risk_level === 'HIGH' ? 'rgba(239,68,68,0.12)' : prediction.risk_level === 'MEDIUM' ? 'rgba(245,158,11,0.12)' : 'rgba(16,185,129,0.12)',
                color: prediction.risk_level === 'HIGH' ? '#EF4444' : prediction.risk_level === 'MEDIUM' ? '#F59E0B' : '#10B981',
                fontFamily: 'Inter'
              }}>
                {prediction.risk_level}
              </span>
            </div>
          </div>
        )}

        <div className="space-y-2">
          {shapData.map((row, index) => (
            <div key={index} className="flex items-center gap-3">
              <span
                style={{
                  fontFamily: 'Inter',
                  fontSize: '11px',
                  color: '#94A3B8',
                  width: 130,
                  flexShrink: 0
                }}
              >
                {row.Feature}
              </span>

              <div className="flex-1 relative h-5">
                <div
                  className="absolute h-full rounded"
                  style={{
                    width: `${Math.min(Math.abs(row.Impact) * 40, 100)}%`,
                    background: row.Impact > 0 ? '#EF4444' : '#10B981',
                    opacity: 0.8,
                    transition: 'width 0.3s ease-out'
                  }}
                />
              </div>

              <span
                style={{
                  fontFamily: 'Roboto Mono',
                  fontSize: '11px',
                  color: row.Impact > 0 ? '#EF4444' : '#10B981',
                  width: 50,
                  flexShrink: 0
                }}
              >
                {row.Impact > 0 ? '+' : ''}
                {row.Impact.toFixed(2)}
              </span>
            </div>
          ))}

          {shapData.length === 0 && !prediction && (
            <p style={{ fontFamily: 'Inter', fontSize: '13px', color: '#475569', textAlign: 'center', padding: '20px 0' }}>
              Enter a Customer ID above and click Search to see their SHAP explanation.
            </p>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}
