import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import PageWrapper from '../components/layout/PageWrapper';
import RiskBadge from '../components/risk/RiskBadge';
import { Search, Eye, Phone, Flag, ChevronRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

function ExpandedRow({ customer }) {
  const [tab, setTab] = useState(0);
  const [shapFactors, setShapFactors] = useState([]);
  const [shapLoading, setShapLoading] = useState(false);

  useEffect(() => {
    if (tab === 0) {
      loadShapData();
    }
  }, [tab]);

  const loadShapData = async () => {
    try {
      setShapLoading(true);
      const res = await api.post("/predict", {
        customer_id: Number(customer.id)
      });
      if (res.data.success && res.data.top_risk_factors) {
        setShapFactors(res.data.top_risk_factors.map(f => ({
          factor: f.Feature,
          value: f.Impact
        })));
      }
    } catch (err) {
      console.error("SHAP load error:", err);
    } finally {
      setShapLoading(false);
    }
  };

  return (
    <tr>
      <td colSpan={9} style={{ background: '#0F172A', padding: '16px 24px' }}>
        <div className="flex gap-2 mb-4">
          {['SHAP Factors', 'Payment History', 'Financial Trends'].map((t, i) => (
            <button key={t} onClick={() => setTab(i)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
              style={{
                background: tab === i ? 'rgba(59,130,246,0.15)' : 'transparent',
                color: tab === i ? '#60A5FA' : '#64748B',
                border: `1px solid ${tab === i ? 'rgba(59,130,246,0.3)' : 'transparent'}`,
                fontFamily: 'Inter'
              }}>
              {t}
            </button>
          ))}
        </div>
        {tab === 0 && (
          <div>
            <p style={{ fontFamily: 'Inter', fontSize: '12px', color: '#64748B', marginBottom: 8 }}>Top contributing SHAP factors for {customer.id}</p>
            {shapLoading ? (
              <p style={{ fontFamily: 'Inter', fontSize: '12px', color: '#475569' }}>Loading SHAP data...</p>
            ) : shapFactors.length > 0 ? (
              <ResponsiveContainer width="100%" height={120}>
                <BarChart data={shapFactors} layout="vertical" margin={{ left: 80 }}>
                  <XAxis type="number" domain={['auto', 'auto']} tick={{ fill: '#475569', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="factor" tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'Inter' }} axisLine={false} tickLine={false} width={80} />
                  <Tooltip formatter={v => v.toFixed(3)} contentStyle={{ background: '#1E293B', border: '1px solid #334155', fontFamily: 'Inter', fontSize: 12 }} />
                  <Bar dataKey="value" radius={3}>
                    {shapFactors.map((entry, i) => (
                      <Cell key={i} fill={entry.value > 0 ? '#EF4444' : '#10B981'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p style={{ fontFamily: 'Inter', fontSize: '12px', color: '#475569' }}>No SHAP data available for this customer.</p>
            )}
          </div>
        )}
        {tab === 1 && (
          <div className="flex gap-2">
            {['Dec','Jan','Feb','Mar','Apr','May'].map((m, i) => {
              const statuses = ['Paid','Paid','Paid','Overdue','Overdue','Overdue'];
              const s = statuses[i];
              return (
                <div key={m} className="flex flex-col items-center gap-1">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xs font-bold"
                    style={{ background: s==='Paid'?'rgba(16,185,129,0.15)':'rgba(239,68,68,0.15)', color: s==='Paid'?'#10B981':'#EF4444', fontFamily: 'Roboto Mono' }}>
                    {s==='Paid'?'✓':'✗'}
                  </div>
                  <span style={{ fontFamily: 'Inter', fontSize: '11px', color: '#64748B' }}>{m}</span>
                </div>
              );
            })}
          </div>
        )}
        {tab === 2 && (
          <p style={{ fontFamily: 'Inter', fontSize: '13px', color: '#64748B' }}>Financial trend chart (savings vs. spending over 90 days) — connect to live API for real data.</p>
        )}
      </td>
    </tr>
  );
}

export default function Customers() {

  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');
  const [expanded, setExpanded] = useState(null);

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [flaggedCustomers, setFlaggedCustomers] = useState([]);

  useEffect(() => {
    loadCustomers();
  }, 
  []);

const handleView = (customer) => {
  alert(
`Customer Details

ID: ${customer.id}

Name: ${customer.name}

Risk Level: ${customer.level}

Risk Score: ${customer.score}

EMI Status: ${customer.emiStatus}

Loan Type: ${customer.loanType}

Days Until Due: ${customer.daysUntilDue}

Last Contact: ${customer.lastContact}`
  );
};

const handleCall = (customer) => {
  alert(
`Calling Customer ${customer.id}`
  );
};

const handleFlag = (customer) => {
  if (
    flaggedCustomers.includes(customer.id)
  ) return;

  setFlaggedCustomers(prev => [
    ...prev,
    customer.id
  ]);

  alert(
    `Customer ${customer.id} flagged successfully`
  );
};

const handlePredict = (customer) => {
  navigate(
    `/predict?id=${customer.id}`
  );
};

const loadCustomers = async () => {

  try {

    const response = await api.get('/customers');

    if (response.data.success) {

      const transformed =
        response.data.customers.map(customer => ({

          id: String(customer.customer_id),

          name: customer.customer_name || `Customer ${customer.customer_id}`,

          score: Number(customer.risk_score),

          level: customer.risk_level,

          emiStatus: customer.emi_status || 'Pending',

          daysUntilDue: customer.days_until_due || 0,

          lastContact: customer.last_contact || 'N/A',

          loanType: customer.loan_type || 'N/A'

        }));

      setCustomers(transformed);

    }

  } catch (error) {

    console.error('Customer API Error:', error);

  } finally {

    setLoading(false);

  }

};

  const filtered = customers.filter(customer => {

    const matchSearch =

      customer.id
        .toLowerCase()
        .includes(search.toLowerCase()) ||

      customer.name
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchRisk =

      riskFilter === 'All' ||

      customer.level === riskFilter;

    return matchSearch && matchRisk;

  });

  if (loading) {

    return (

      <PageWrapper title="Customer Analytics">

        <div
          style={{
            color: '#94A3B8',
            padding: '20px'
          }}
        >
          Loading Customers...
        </div>

      </PageWrapper>

    );

  }
  return (
    <PageWrapper title="Customer Analytics">
      {/* Filters */}
      <div className="flex gap-3 mb-5 items-center">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by ID or name..."
            className="w-full pl-9 pr-4 py-2.5 rounded-lg outline-none text-sm"
            style={{ background: '#1E293B', border: '1px solid #334155', color: '#F1F5F9', fontFamily: 'Inter' }} />
        </div>
        {['All','HIGH','MEDIUM','LOW'].map(r => (
          <button key={r} onClick={() => setRiskFilter(r)}
            className="px-3 py-2 rounded-lg text-xs font-medium transition-colors"
            style={{
              background: riskFilter===r ? 'rgba(59,130,246,0.15)' : '#1E293B',
              color: riskFilter===r ? '#60A5FA' : '#64748B',
              border: `1px solid ${riskFilter===r ? 'rgba(59,130,246,0.3)' : '#334155'}`,
              fontFamily: 'Inter'
            }}>
            {r}
          </button>
        ))}
        <div className="ml-auto" style={{ fontFamily: 'Inter', fontSize: '12px', color: '#475569' }}>
          {filtered.length} customers
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #334155' }}>
        <table className="w-full">
          <thead>
            <tr style={{ background: '#0F172A', borderBottom: '1px solid #334155' }}>
              {['', 'Customer ID','Name','Risk Score','Risk Level','EMI Status','Days to Due','Last Contact','Actions'].map(h => (
                <th key={h} className="text-left px-4 py-3" style={{ fontFamily: 'Inter', fontSize: '11px', color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((c, i) => (
              <React.Fragment key={c.id}>
                <tr 
                  className="border-b cursor-pointer transition-colors hover:bg-slate-800/40"
                  style={{ borderColor: '#1E293B', background: expanded===c.id ? '#0F172A' : i%2===0?'#1E293B':'#172032' }}
                  onClick={() => setExpanded(expanded===c.id ? null : c.id)}>
                  <td className="px-3 py-3.5">
                    <ChevronRight size={14} className="text-slate-500 transition-transform"
                      style={{ transform: expanded===c.id?'rotate(90deg)':'rotate(0deg)' }} />
                  </td>
                  <td className="px-4 py-3.5">
                    <span style={{ fontFamily: 'Roboto Mono', fontSize: '13px', color: '#60A5FA' }}>{c.id}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span style={{ fontFamily: 'Inter', fontSize: '13px', color: '#94A3B8' }}>{c.name}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span style={{ fontFamily: 'Roboto Mono', fontSize: '14px', fontWeight: 700,
                      color: c.score >= 0.7 ? '#EF4444' : c.score >= 0.5 ? '#F59E0B' : '#10B981' }}>
                      {c.score.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-4 py-3.5"><RiskBadge level={c.level} /></td>
                  <td className="px-4 py-3.5">
                    <span className="px-2 py-1 rounded text-xs" style={{
                      background: c.emiStatus==='Paid'?'rgba(16,185,129,0.12)':c.emiStatus==='Overdue'?'rgba(239,68,68,0.12)':'rgba(245,158,11,0.12)',
                      color: c.emiStatus==='Paid'?'#10B981':c.emiStatus==='Overdue'?'#EF4444':'#F59E0B',
                      fontFamily: 'Inter', fontWeight: 500
                    }}>{c.emiStatus}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span style={{ fontFamily: 'Roboto Mono', fontSize: '13px', color: c.daysUntilDue <= 7 ? '#F59E0B' : '#94A3B8' }}>
                      {c.daysUntilDue}d
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span style={{ fontFamily: 'Inter', fontSize: '12px', color: '#64748B' }}>{c.lastContact}</span>
                  </td>
                  <td className="px-4 py-3.5" onClick={e => e.stopPropagation()}>
                  <div className="flex gap-1">

                    <button
                      onClick={() => handleView(c)}
                      className="p-1.5 rounded-md hover:bg-slate-700"
                    >
                      <Eye
                        size={13}
                        style={{
                          color:'#60A5FA'
                        }}
                      />
                    </button>

                    <button
                      onClick={() => handleCall(c)}
                      className="p-1.5 rounded-md hover:bg-slate-700"
                    >
                      <Phone
                        size={13}
                        style={{
                          color:'#10B981'
                        }}
                      />
                    </button>

                    <button
                      onClick={() => handleFlag(c)}
                      className="p-1.5 rounded-md hover:bg-slate-700"
                    >
                      <Flag
                        size={13}
                        style={{
                          color:
                            flaggedCustomers.includes(c.id)
                            ? '#F59E0B'
                            : '#EF4444'
                        }}
                      />
                    </button>

                    <button
                      onClick={() => handlePredict(c)}
                      className="px-2 py-1 rounded-md hover:bg-slate-700"
                      style={{
                        color:'#8B5CF6',
                        fontSize:'11px',
                        fontWeight:'600'
                      }}
                    >
                      Predict
                    </button>

                  </div>
                  </td>
                </tr>
                {expanded === c.id && <ExpandedRow key={`exp-${c.id}`} customer={c} />}
              </React.Fragment>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="py-16 text-center" style={{ background: '#1E293B' }}>
            <p style={{ fontFamily: 'Inter', color: '#475569', fontSize: '14px' }}>No customers match your filters</p>
            <button onClick={() => { setSearch(''); setRiskFilter('All'); }}
              className="mt-3 px-4 py-2 rounded-lg text-sm transition-colors"
              style={{ background: 'rgba(59,130,246,0.1)', color: '#60A5FA', fontFamily: 'Inter' }}>
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </PageWrapper>
  );
}
