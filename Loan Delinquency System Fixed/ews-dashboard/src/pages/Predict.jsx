import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import PageWrapper from '../components/layout/PageWrapper';
import RiskBadge from '../components/risk/RiskBadge';
import { Brain, Save, AlertTriangle, Info } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const InputField = ({ label, type='number', value, onChange, placeholder, min, max, suffix, tooltip }) => (
  <div>
    <div className="flex items-center gap-1.5 mb-1.5">
      <label style={{ fontFamily: 'Inter', fontSize: '12px', color: '#94A3B8', fontWeight: 500 }}>{label}</label>
      {tooltip && <Info size={12} className="text-slate-600 cursor-help" title={tooltip} />}
    </div>
    <div className="relative">
      <input type={type} value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder} min={min} max={max}
        className="w-full px-4 outline-none transition-all"
        style={{ height: '42px', borderRadius: '8px', background: '#0F172A', border: '1px solid #334155', color: '#F1F5F9', fontFamily: 'Roboto Mono', fontSize: '14px' }}
        onFocus={e => e.target.style.borderColor = '#3B82F6'}
        onBlur={e => e.target.style.borderColor = '#334155'}
      />
      {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs" style={{ fontFamily: 'Inter' }}>{suffix}</span>}
    </div>
  </div>
);

export default function Predict() {
  const [form, setForm] = useState({
    
    customerId: '', income: '', emi: '', creditUtil: 50, savings: '', employment: '', salaryDelay: 0
  });
  useEffect(() => {
  console.log("Form State:", form);
}, [form]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [searchParams] = useSearchParams();
  useEffect(() => { console.log("Search Params:", searchParams.toString());

  const id = searchParams.get('id');

  console.log("Found ID:", id);

  if (id) {

    setForm(f => ({
      ...f,
      customerId: id
    }));

  }

}, [searchParams]);
  const set = (key) => (val) => setForm(f => ({ ...f, [key]: val }));

  const predict = async () => {
  if (!form.customerId) return;

  try {
    setLoading(true);

    const response = await api.post("/predict", {
      customer_id: Number(form.customerId)
    });

    const data = response.data;

    if (!data.success) {
      alert(data.message || "Prediction failed");
      setLoading(false);
      return;
    }

    const recommendation =
      data.risk_level === "HIGH"
        ? "Immediate intervention required. Schedule customer call within 24 hours."
        : data.risk_level === "MEDIUM"
        ? "Monitor closely and send payment reminders."
        : "Customer appears stable. Continue monitoring.";

    setResult({
      score: data.risk_score,
      level: data.risk_level,
      confidence: 95,
      recommendation,
      factors: data.top_risk_factors
    });

    setLoading(false);

  } catch (err) {
    console.error(err);
    alert("Prediction API failed");
    setLoading(false);
  }
};

  const riskColor = result ? (result.level==='HIGH'?'#EF4444':result.level==='MEDIUM'?'#F59E0B':'#10B981') : '#3B82F6';

  return (
    <PageWrapper title="Risk Prediction">
      <div className="grid grid-cols-5 gap-5">
        {/* Form */}
        <div className="col-span-2 rounded-xl p-6" style={{ background: '#1E293B', border: '1px solid #334155' }}>
          <div className="flex items-center gap-2 mb-5">
            <Brain size={18} style={{ color: '#3B82F6' }} />
            <h2 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '15px', color: '#F1F5F9' }}>Customer Input</h2>
          </div>

          <div className="space-y-4">
            <InputField label="Customer ID *" type="text" value={form.customerId} onChange={set('customerId')} placeholder="100002" />
            <div className="grid grid-cols-2 gap-3">
              <InputField label="Monthly Income *" value={form.income} onChange={set('income')} placeholder="38000" suffix="₹" />
              <InputField label="EMI Amount *" value={form.emi} onChange={set('emi')} placeholder="12000" suffix="₹" />
            </div>
            <InputField label="Savings Balance" value={form.savings} onChange={set('savings')} placeholder="5000" suffix="₹" />
            <div className="grid grid-cols-2 gap-3">
              <InputField label="Employment Years" value={form.employment} onChange={set('employment')} placeholder="3" min="0" max="50" suffix="yrs" />
              <InputField label="Salary Delay" value={form.salaryDelay} onChange={set('salaryDelay')} placeholder="0" tooltip="Days salary was delayed this month" suffix="days" />
            </div>

            {/* Credit Utilization Slider */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label style={{ fontFamily: 'Inter', fontSize: '12px', color: '#94A3B8', fontWeight: 500 }}>Credit Utilization</label>
                <span style={{ fontFamily: 'Roboto Mono', fontSize: '14px', fontWeight: 700,
                  color: form.creditUtil >= 70 ? '#EF4444' : form.creditUtil >= 50 ? '#F59E0B' : '#10B981' }}>
                  {form.creditUtil}%
                </span>
              </div>
              <input type="range" min="0" max="100" value={form.creditUtil} onChange={e => set('creditUtil')(e.target.value)}
                className="w-full h-2 rounded-full appearance-none cursor-pointer"
                style={{ background: `linear-gradient(to right, ${form.creditUtil>=70?'#EF4444':form.creditUtil>=50?'#F59E0B':'#10B981'} ${form.creditUtil}%, #334155 ${form.creditUtil}%)`, accentColor: form.creditUtil>=70?'#EF4444':'#3B82F6' }} />
              <div className="flex justify-between mt-1">
                <span style={{ fontFamily: 'Inter', fontSize: '10px', color: '#475569' }}>0%</span>
                <span style={{ fontFamily: 'Inter', fontSize: '10px', color: '#F59E0B' }}>70% caution</span>
                <span style={{ fontFamily: 'Inter', fontSize: '10px', color: '#475569' }}>100%</span>
              </div>
            </div>
          </div>

          <button onClick={predict} disabled={loading || !form.customerId}
            className="w-full mt-6 font-semibold transition-all flex items-center justify-center gap-2"
            style={{ height: '46px', borderRadius: '10px', background: loading||!form.customerId?'#1E293B':'linear-gradient(135deg, #3B82F6, #1D4ED8)', color: loading||!form.customerId?'#475569':'white', fontFamily: 'Inter', fontWeight: 600, fontSize: '14px', cursor: loading||!form.customerId?'not-allowed':'pointer', border: loading||!form.customerId?'1px solid #334155':'none' }}>
            {loading ? (
              <><svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3"/>
                <path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round"/>
              </svg> Analyzing...</>
            ) : (<><Brain size={16} /> Run Prediction</>)}
          </button>
        </div>

        {/* Output */}
        <div className="col-span-3 rounded-xl p-6" style={{ background: '#1E293B', border: '1px solid #334155' }}>
          {!result && !loading && (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ background: 'rgba(59,130,246,0.1)' }}>
                <Brain size={32} style={{ color: '#3B82F6' }} />
              </div>
              <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, color: '#F1F5F9', marginBottom: 8 }}>Ready to Predict</h3>
              <p style={{ fontFamily: 'Inter', fontSize: '13px', color: '#64748B' }}>Fill in the customer details and click Run Prediction to get an AI risk assessment.</p>
            </div>
          )}

          {loading && (
            <div className="h-full flex flex-col items-center justify-center text-center gap-4">
              <div className="w-16 h-16 rounded-full border-2 border-blue-500/30 animate-spin" style={{ borderTopColor: '#3B82F6' }}></div>
              <p style={{ fontFamily: 'Inter', fontSize: '14px', color: '#64748B' }}>Running XGBoost model analysis...</p>
            </div>
          )}

          {result && !loading && (
            <div className="fade-in space-y-5">
              <div className="flex items-center gap-4">
                {/* Score Circle */}
                <div className="relative w-24 h-24">
                  <svg viewBox="0 0 100 100" className="w-24 h-24 -rotate-90">
                    <circle cx="50" cy="50" r="40" fill="none" stroke="#334155" strokeWidth="8" />
                    <circle cx="50" cy="50" r="40" fill="none" stroke={riskColor} strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={`${result.score * 251} 251`}
                      style={{ transition: 'stroke-dasharray 0.8s ease-out' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span style={{ fontFamily: 'Roboto Mono', fontWeight: 700, fontSize: '18px', color: riskColor }}>
                      {result.score.toFixed(2)}
                    </span>
                  </div>
                </div>
                <div>
                  <p style={{ fontFamily: 'Inter', fontSize: '12px', color: '#64748B', marginBottom: 6 }}>Risk Assessment for {form.customerId}</p>
                  <div className="mb-2"><RiskBadge level={result.level} pulse={result.level==='HIGH'} /></div>
                  <div className="flex items-center gap-2">
                    <span style={{ fontFamily: 'Inter', fontSize: '12px', color: '#64748B' }}>Model confidence:</span>
                    <div className="w-24 h-1.5 rounded-full" style={{ background: '#334155' }}>
                      <div className="h-full rounded-full" style={{ width: `${result.confidence}%`, background: '#3B82F6' }}></div>
                    </div>
                    <span style={{ fontFamily: 'Roboto Mono', fontSize: '12px', color: '#60A5FA' }}>{result.confidence}%</span>
                  </div>
                </div>
              </div>

              {/* Recommendation */}
              <div className="p-4 rounded-lg" style={{ background: `${riskColor}10`, border: `1px solid ${riskColor}30` }}>
                <div className="flex items-start gap-2">
                  <AlertTriangle size={14} style={{ color: riskColor, marginTop: 1 }} />
                  <div>
                    <p style={{ fontFamily: 'Inter', fontSize: '12px', fontWeight: 600, color: riskColor, marginBottom: 4 }}>Recommended Action</p>
                    <p style={{ fontFamily: 'Inter', fontSize: '13px', color: '#94A3B8', lineHeight: 1.6 }}>{result.recommendation}</p>
                  </div>
                </div>
              </div>

              {/* SHAP Chart */}
              <div>
                <p style={{ fontFamily: 'Inter', fontSize: '12px', color: '#64748B', marginBottom: 8, fontWeight: 500 }}>SHAP Feature Contributions</p>
                <ResponsiveContainer width="100%" height={140}>
                  <BarChart
                  data={
                    result?.factors?.map(item => ({
                      factor: item.Feature,
                      value: item.Impact,
                      positive: item.Impact > 0
                    })) || []
                  }
                  layout="vertical"
                  margin={{ left: 80 }}
                >
                    <XAxis type="number" domain={['auto', 'auto']} tick={{ fill: '#475569', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="factor" tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'Inter' }} axisLine={false} tickLine={false} width={80} />
                    <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid #334155', fontFamily: 'Inter', fontSize: 12 }} formatter={v => v.toFixed(3)} />
                    <Bar dataKey="value" radius={3}>
                      {result?.factors?.map((entry, i) => <Cell
                      key={i}
                      fill={
                        entry.Impact > 0
                          ? '#EF4444'
                          : '#10B981'
                      }
                    />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors"
                style={{ background: 'rgba(16,185,129,0.1)', color: '#10B981', border: '1px solid rgba(16,185,129,0.2)', fontFamily: 'Inter' }}>
                <Save size={14} /> Save to Customer Record
              </button>
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}
