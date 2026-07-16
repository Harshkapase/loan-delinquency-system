import { Eye, Phone } from 'lucide-react';
import RiskBadge from '../risk/RiskBadge';
import { useNavigate } from 'react-router-dom';

export default function AlertCard({ alert }) {
  const navigate = useNavigate();
  const borderColor = alert.risk === 'HIGH' ? '#EF4444' : '#F59E0B';
  return (
    <div className="flex items-center gap-4 p-3 rounded-lg transition-colors hover:bg-slate-800/50"
      style={{ borderLeft: `2px solid ${borderColor}`, paddingLeft: '12px' }}>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span style={{ fontFamily: 'Roboto Mono', fontSize: '12px', color: '#60A5FA', fontWeight: 600 }}>{alert.id}</span>
          <RiskBadge level={alert.risk} pulse={alert.risk === 'HIGH'} />
        </div>
        <p style={{ fontFamily: 'Inter', fontSize: '12px', color: '#94A3B8' }} className="truncate">{alert.reason}</p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span style={{ fontFamily: 'Inter', fontSize: '11px', color: '#475569' }}>{alert.time}</span>
        <button onClick={() => navigate('/customers')}
          className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors"
          style={{ background: 'rgba(59,130,246,0.1)', color: '#60A5FA', border: '1px solid rgba(59,130,246,0.2)', fontFamily: 'Inter' }}>
          <Eye size={11} /> View
        </button>
      </div>
    </div>
  );
}
