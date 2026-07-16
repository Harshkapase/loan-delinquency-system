import { useState } from 'react';
import api from '../services/api';
import PageWrapper from '../components/layout/PageWrapper';
import { FileText, Download, Plus, Clock, Loader2 } from 'lucide-react';

const reportTypes = [
  { type: 'delinquency', title: 'Daily Delinquency Report', desc: 'New high-risk customers, EMIs due today', formats: ['PDF', 'CSV'] },
  { type: 'portfolio', title: 'Monthly Portfolio Summary', desc: 'Risk distribution, trend analysis, model accuracy', formats: ['PDF', 'CSV'] },
  { type: 'shap', title: 'SHAP Analytics Report', desc: 'Feature importance over time, key risk drivers', formats: ['PDF', 'CSV'] },
  { type: 'customer_risk', title: 'Customer Risk Report', desc: 'Individual risk timeline and factor history', formats: ['PDF'] },
  { type: 'compliance', title: 'Regulatory Compliance Report', desc: 'Audit-ready SHAP logs, model performance metrics', formats: ['PDF', 'CSV'] },
  { type: 'custom', title: 'Custom Report Builder', desc: 'Select metrics, date range, and customer segments', formats: ['PDF', 'CSV'] },
];

const formatBadge = (f) => {
  const colors = { PDF: '#EF4444', CSV: '#10B981', Excel: '#3B82F6' };
  return (
    <span key={f} className="px-1.5 py-0.5 rounded text-xs mr-1"
      style={{ background: `${colors[f]}15`, color: colors[f], fontFamily: 'Inter', fontWeight: 500 }}>
      {f}
    </span>
  );
};

export default function Reports() {
  const [timeRange, setTimeRange] = useState('30D');
  const [generating, setGenerating] = useState(null); // "type-format" key

  const handleGenerate = async (reportType, format) => {
    const key = `${reportType}-${format}`;
    try {
      setGenerating(key);

      const response = await api.get('/reports/generate', {
        params: {
          type: reportType,
          format: format.toLowerCase(),
          time_range: timeRange
        },
        responseType: 'blob'
      });

      // Create download link
      const blob = new Blob([response.data], {
        type: format === 'PDF' ? 'application/pdf' : 'text/csv'
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ews_${reportType}_report_${timeRange}_${new Date().toISOString().split('T')[0]}.${format.toLowerCase()}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Report generation error:', error);
      alert('Failed to generate report. Make sure the backend is running.');
    } finally {
      setGenerating(null);
    }
  };

  return (
    <PageWrapper title="Reports">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p style={{ fontFamily: 'Inter', fontSize: '13px', color: '#64748B' }}>Generate, schedule, and export portfolio risk reports</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Time Range Selector */}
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
      </div>

      <div className="grid grid-cols-2 gap-4">
        {reportTypes.map((r, i) => (
          <div key={i} className="rounded-xl p-5 transition-all hover:border-blue-500/30"
            style={{ background: '#1E293B', border: '1px solid #334155' }}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg mt-0.5" style={{ background: 'rgba(59,130,246,0.1)' }}>
                  <FileText size={16} style={{ color: '#3B82F6' }} />
                </div>
                <div>
                  <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '14px', color: '#F1F5F9', marginBottom: 4 }}>{r.title}</h3>
                  <p style={{ fontFamily: 'Inter', fontSize: '12px', color: '#64748B', lineHeight: 1.5 }}>{r.desc}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-4">
              {r.formats.map(f => formatBadge(f))}
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Clock size={12} className="text-slate-600" />
                <span style={{ fontFamily: 'Inter', fontSize: '11px', color: '#475569' }}>
                  Time range: {timeRange}
                </span>
              </div>
              <div className="flex gap-2">
                {r.formats.map(format => (
                  <button
                    key={format}
                    onClick={() => handleGenerate(r.type, format)}
                    disabled={generating === `${r.type}-${format}`}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                    style={{
                      background: format === 'PDF' ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)',
                      color: format === 'PDF' ? '#EF4444' : '#10B981',
                      border: `1px solid ${format === 'PDF' ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)'}`,
                      fontFamily: 'Inter',
                      cursor: generating === `${r.type}-${format}` ? 'wait' : 'pointer',
                      opacity: generating === `${r.type}-${format}` ? 0.6 : 1
                    }}>
                    {generating === `${r.type}-${format}` ? (
                      <><svg className="animate-spin" width="12" height="12" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.3"/>
                        <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
                      </svg> Generating...</>
                    ) : (
                      <><Download size={12} /> {format}</>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Scheduled Reports */}
      <div className="mt-4 rounded-xl p-5" style={{ background: '#1E293B', border: '1px solid #334155' }}>
        <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '14px', color: '#F1F5F9', marginBottom: 12 }}>Scheduled Reports</h3>
        <div className="space-y-3">
          {[
            { name: 'Daily Delinquency Report', schedule: 'Every day at 08:00 AM', status: 'Active', nextRun: 'Tomorrow 08:00' },
            { name: 'Monthly Portfolio Summary', schedule: '1st of every month', status: 'Active', nextRun: 'Jul 1, 2026' },
          ].map(s => (
            <div key={s.name} className="flex items-center justify-between p-3 rounded-lg"
              style={{ background: '#0F172A', border: '1px solid #334155' }}>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-green-400"></div>
                <div>
                  <p style={{ fontFamily: 'Inter', fontSize: '13px', color: '#F1F5F9' }}>{s.name}</p>
                  <p style={{ fontFamily: 'Inter', fontSize: '11px', color: '#64748B' }}>{s.schedule} · Next: {s.nextRun}</p>
                </div>
              </div>
              <span className="px-2 py-1 rounded text-xs" style={{ background: 'rgba(16,185,129,0.1)', color: '#10B981', fontFamily: 'Inter' }}>
                {s.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}
