import { Users, AlertTriangle, AlertCircle, ShieldCheck, TrendingDown, Brain } from 'lucide-react';
import { useEffect, useState } from 'react';

const iconMap = { Users, AlertTriangle, AlertCircle, ShieldCheck, TrendingDown, Brain };

function useCounter(target, duration = 1200) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setValue(target); clearInterval(timer); }
      else setValue(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return value;
}

export default function KpiCard({ label, value, icon, color, borderColor, suffix = '' }) {
  const Icon = iconMap[icon] || Brain;
  const animated = useCounter(value);
  const display = suffix === '%' ? animated.toFixed(1) : animated.toLocaleString();

  return (
    <div className="rounded-xl p-5 relative overflow-hidden transition-transform hover:scale-[1.02]"
      style={{ background: '#1E293B', borderLeft: `3px solid ${borderColor}`, border: `1px solid #334155`, borderLeftWidth: '3px', borderLeftColor: borderColor }}>
      <div className="flex items-start justify-between mb-3">
        <p style={{ fontFamily: 'Inter', fontSize: '12px', color: '#64748B', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
        <div className="p-2 rounded-lg" style={{ background: `${color}18` }}>
          <Icon size={16} style={{ color }} />
        </div>
      </div>
      <p style={{ fontFamily: 'Roboto Mono', fontWeight: 700, fontSize: '28px', color: suffix ? color : '#F1F5F9' }}>
        {display}{suffix}
      </p>
    </div>
  );
}
