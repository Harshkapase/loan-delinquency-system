import { Bell, Search, User } from 'lucide-react';

export default function Navbar({ title = 'Dashboard' }) {
  const now = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  return (
    <header className="h-14 flex items-center justify-between px-6 sticky top-0 z-20"
      style={{ background: 'rgba(15,23,42,0.95)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #1E293B' }}>
      <div>
        <h1 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '16px', color: '#F1F5F9' }}>{title}</h1>
        <p style={{ fontFamily: 'Inter', fontSize: '11px', color: '#475569' }}>{now}</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            placeholder="Search customers..."
            className="pl-8 pr-4 py-1.5 rounded-lg text-sm outline-none"
            style={{ background: '#1E293B', color: '#94A3B8', border: '1px solid #334155', fontFamily: 'Inter', width: '200px' }}
          />
        </div>
        <button className="relative p-2 rounded-lg hover:bg-slate-800 transition-colors">
          <Bell size={16} className="text-slate-400" />
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500"></span>
        </button>
        <div className="flex items-center gap-2 pl-3 border-l border-slate-800">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
            style={{ background: 'linear-gradient(135deg, #3B82F6, #6366F1)', fontFamily: 'Inter', color: 'white' }}>
            RM
          </div>
          <div>
            <p style={{ fontFamily: 'Inter', fontSize: '12px', color: '#F1F5F9', fontWeight: 500 }}>Risk Manager</p>
            <p style={{ fontFamily: 'Inter', fontSize: '10px', color: '#64748B' }}>Senior Analyst</p>
          </div>
        </div>
      </div>
    </header>
  );
}
