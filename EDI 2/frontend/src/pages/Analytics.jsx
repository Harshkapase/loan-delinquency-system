import PageWrapper from '../components/layout/PageWrapper';
import { trendData } from '../data/mockData';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, AreaChart, Area } from 'recharts';

const loanMix = [
  { name: 'Home Loan', value: 4660, color: '#3B82F6' },
  { name: 'Personal', value: 3578, color: '#6366F1' },
  { name: 'Auto', value: 2762, color: '#8B5CF6' },
  { name: 'Business', value: 1450, color: '#A78BFA' },
];

const monthlyMetrics = trendData.map(d => ({
  ...d,
  delinquencyRate: ((d.high / (d.high + d.medium + d.low)) * 100).toFixed(2),
}));

export default function Analytics() {
  return (
    <PageWrapper title="Portfolio Analytics">
      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* Monthly risk distribution */}
        <div className="rounded-xl p-5" style={{ background: '#1E293B', border: '1px solid #334155' }}>
          <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '14px', color: '#F1F5F9', marginBottom: 16 }}>Monthly Risk Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={trendData} margin={{ left: -20 }}>
              <XAxis dataKey="month" tick={{ fill: '#475569', fontSize: 11, fontFamily: 'Inter' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#475569', fontSize: 10, fontFamily: 'Roboto Mono' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid #334155', fontFamily: 'Inter', fontSize: 12 }} />
              <Bar dataKey="high" name="High" stackId="a" fill="#EF4444" />
              <Bar dataKey="medium" name="Medium" stackId="a" fill="#F59E0B" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Loan Mix Pie */}
        <div className="rounded-xl p-5" style={{ background: '#1E293B', border: '1px solid #334155' }}>
          <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '14px', color: '#F1F5F9', marginBottom: 16 }}>Portfolio Loan Mix</h3>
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
        </div>
      </div>

      {/* Delinquency Rate Trend */}
      <div className="rounded-xl p-5" style={{ background: '#1E293B', border: '1px solid #334155' }}>
        <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '14px', color: '#F1F5F9', marginBottom: 16 }}>Delinquency Rate Trend (%)</h3>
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
      </div>
    </PageWrapper>
  );
}
