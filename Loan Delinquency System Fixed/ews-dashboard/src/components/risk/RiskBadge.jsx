import { AlertTriangle, AlertCircle, ShieldCheck } from 'lucide-react';

const config = {
  HIGH:   { color: '#EF4444', bg: 'rgba(239,68,68,0.12)',   icon: AlertTriangle, label: 'HIGH' },
  MEDIUM: { color: '#F59E0B', bg: 'rgba(245,158,11,0.12)', icon: AlertCircle,   label: 'MEDIUM' },
  LOW:    { color: '#10B981', bg: 'rgba(16,185,129,0.12)', icon: ShieldCheck,   label: 'LOW' },
};

export default function RiskBadge({ level, pulse = false }) {
  const c = config[level] || config.LOW;
  const Icon = c.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${pulse && level === 'HIGH' ? 'pulse-ring' : ''}`}
      style={{ color: c.color, background: c.bg, fontFamily: 'Inter', fontWeight: 600, fontSize: '11px' }}
    >
      <Icon size={11} />
      {c.label}
    </span>
  );
}
