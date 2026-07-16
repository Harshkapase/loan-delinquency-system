import PageWrapper from '../components/layout/PageWrapper';
import { Settings, Bell, Shield, Database, User } from 'lucide-react';

const Toggle = ({ value, onChange }) => (
  <button onClick={() => onChange(!value)}
    className="relative w-10 h-5 rounded-full transition-colors"
    style={{ background: value ? '#3B82F6' : '#334155' }}>
    <span className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform"
      style={{ transform: value ? 'translateX(22px)' : 'translateX(2px)' }}></span>
  </button>
);

import { useState } from 'react';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    emailAlerts: true, smsAlerts: false, highRiskOnly: false,
    twoFactor: true, auditLog: true,
    highRiskThreshold: 500, delinquencyAlert: 5.0,
  });
  const set = (k) => (v) => setSettings(s => ({ ...s, [k]: v }));

  const sections = [
    {
      icon: Bell, title: 'Notifications', items: [
        { label: 'Email Alerts', desc: 'Receive risk alerts via email', key: 'emailAlerts', type: 'toggle' },
        { label: 'SMS Alerts', desc: 'Critical alerts via SMS', key: 'smsAlerts', type: 'toggle' },
        { label: 'High Risk Only', desc: 'Only alert for HIGH risk events', key: 'highRiskOnly', type: 'toggle' },
      ]
    },
    {
      icon: Shield, title: 'Security', items: [
        { label: 'Two-Factor Authentication', desc: 'Enable 2FA for all logins', key: 'twoFactor', type: 'toggle' },
        { label: 'Audit Logging', desc: 'Log all user actions for compliance', key: 'auditLog', type: 'toggle' },
      ]
    },
    {
      icon: Database, title: 'Alert Thresholds', items: [
        { label: 'High Risk Count Alert', desc: 'Alert when high risk customers exceed this number', key: 'highRiskThreshold', type: 'number', suffix: 'customers' },
        { label: 'Delinquency Rate Alert', desc: 'Alert when portfolio delinquency exceeds', key: 'delinquencyAlert', type: 'number', suffix: '%' },
      ]
    },
  ];

  return (
    <PageWrapper title="Settings">
      <div className="max-w-2xl space-y-4">
        {/* Profile */}
        <div className="rounded-xl p-5" style={{ background: '#1E293B', border: '1px solid #334155' }}>
          <div className="flex items-center gap-2 mb-4">
            <User size={15} style={{ color: '#3B82F6' }} />
            <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '14px', color: '#F1F5F9' }}>Profile</h3>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center text-lg font-bold"
              style={{ background: 'linear-gradient(135deg, #3B82F6, #6366F1)', fontFamily: 'Poppins', color: 'white' }}>
              RM
            </div>
            <div>
              <p style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '15px', color: '#F1F5F9' }}>Risk Manager</p>
              <p style={{ fontFamily: 'Inter', fontSize: '13px', color: '#64748B' }}>risk.manager@yourbank.com</p>
              <span className="px-2 py-0.5 rounded text-xs mt-1 inline-block" style={{ background: 'rgba(59,130,246,0.1)', color: '#60A5FA', fontFamily: 'Inter' }}>Senior Analyst</span>
            </div>
          </div>
        </div>

        {sections.map(({ icon: Icon, title, items }) => (
          <div key={title} className="rounded-xl p-5" style={{ background: '#1E293B', border: '1px solid #334155' }}>
            <div className="flex items-center gap-2 mb-4">
              <Icon size={15} style={{ color: '#3B82F6' }} />
              <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '14px', color: '#F1F5F9' }}>{title}</h3>
            </div>
            <div className="space-y-4">
              {items.map(item => (
                <div key={item.key} className="flex items-center justify-between">
                  <div>
                    <p style={{ fontFamily: 'Inter', fontSize: '13px', color: '#F1F5F9', fontWeight: 500 }}>{item.label}</p>
                    <p style={{ fontFamily: 'Inter', fontSize: '12px', color: '#64748B' }}>{item.desc}</p>
                  </div>
                  {item.type === 'toggle' ? (
                    <Toggle value={settings[item.key]} onChange={set(item.key)} />
                  ) : (
                    <div className="flex items-center gap-2">
                      <input type="number" value={settings[item.key]} onChange={e => set(item.key)(parseFloat(e.target.value))}
                        className="w-24 px-3 py-1.5 rounded-lg text-sm outline-none text-right"
                        style={{ background: '#0F172A', border: '1px solid #334155', color: '#F1F5F9', fontFamily: 'Roboto Mono' }} />
                      <span style={{ fontFamily: 'Inter', fontSize: '12px', color: '#64748B' }}>{item.suffix}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        <button className="px-5 py-2.5 rounded-lg text-sm font-medium"
          style={{ background: 'linear-gradient(135deg, #3B82F6, #1D4ED8)', color: 'white', fontFamily: 'Inter' }}>
          Save Settings
        </button>
      </div>
    </PageWrapper>
  );
}
