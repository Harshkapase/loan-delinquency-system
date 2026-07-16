import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, ShieldAlert, AlertCircle } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [remember, setRemember] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Please fill in all fields.'); return; }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (email === 'admin@bank.com' && password === 'password') {
        navigate('/');
      } else if (email && password) {
        navigate('/');
      } else {
        setError('Invalid credentials. Please try again.');
      }
    }, 1400);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E3A5F 50%, #0F172A 100%)' }}>

      {/* BG grid */}
      <div className="absolute inset-0 opacity-10"
        style={{ backgroundImage: 'linear-gradient(rgba(59,130,246,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.3) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      {/* Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full opacity-10"
        style={{ background: 'radial-gradient(circle, #3B82F6, transparent)', filter: 'blur(60px)' }} />

      {/* Card */}
      <div className="relative w-full max-w-sm mx-4 p-8 rounded-2xl fade-in"
        style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.08)' }}>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #3B82F6, #6366F1)' }}>
            <ShieldAlert size={28} className="text-white" />
          </div>
          <h1 style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: '24px', color: '#F1F5F9' }}>EWS Portal</h1>
          <p style={{ fontFamily: 'Inter', fontSize: '13px', color: '#64748B', marginTop: 4 }}>Early Warning System · Loan Delinquency</p>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg mb-4"
            style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <AlertCircle size={14} style={{ color: '#EF4444' }} />
            <p style={{ fontFamily: 'Inter', fontSize: '13px', color: '#FCA5A5' }}>{error}</p>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label style={{ fontFamily: 'Inter', fontSize: '12px', color: '#94A3B8', display: 'block', marginBottom: 6, fontWeight: 500 }}>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="risk@yourbank.com"
              className="w-full px-4 outline-none transition-all"
              style={{
                height: '48px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)', color: '#F1F5F9',
                fontFamily: 'Inter', fontSize: '14px'
              }}
              onFocus={e => e.target.style.borderColor = '#3B82F6'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
            />
          </div>

          <div>
            <label style={{ fontFamily: 'Inter', fontSize: '12px', color: '#94A3B8', display: 'block', marginBottom: 6, fontWeight: 500 }}>Password</label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 pr-12 outline-none transition-all"
                style={{
                  height: '48px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)', color: '#F1F5F9',
                  fontFamily: 'Inter', fontSize: '14px'
                }}
                onFocus={e => e.target.style.borderColor = '#3B82F6'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
              />
              <button type="button" onClick={() => setShowPw(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1">
                {showPw ? <EyeOff size={16} className="text-slate-400" /> : <Eye size={16} className="text-slate-400" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}
                className="w-4 h-4 rounded" style={{ accentColor: '#3B82F6' }} />
              <span style={{ fontFamily: 'Inter', fontSize: '13px', color: '#94A3B8' }}>Remember me</span>
            </label>
            <button type="button" style={{ fontFamily: 'Inter', fontSize: '13px', color: '#60A5FA' }}>
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full font-semibold transition-all"
            style={{
              height: '48px', borderRadius: '10px',
              background: loading ? '#1D4ED8' : 'linear-gradient(135deg, #3B82F6, #1D4ED8)',
              color: 'white', fontFamily: 'Inter', fontWeight: 600, fontSize: '14px',
              opacity: loading ? 0.8 : 1, cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3"/>
                  <path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round"/>
                </svg>
                Signing in...
              </span>
            ) : 'Sign In'}
          </button>
        </form>

        <div className="flex items-center justify-center gap-2 mt-6">
          <Lock size={12} className="text-slate-500" />
          <p style={{ fontFamily: 'Inter', fontSize: '11px', color: '#475569' }}>Bank-grade 256-bit encryption</p>
        </div>
      </div>
    </div>
  );
}
