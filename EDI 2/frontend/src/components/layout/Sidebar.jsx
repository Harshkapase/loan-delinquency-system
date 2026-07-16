import { NavLink } from 'react-router-dom';

import {
  LayoutDashboard,
  Users,
  Brain,
  BarChart2,
  Lightbulb,
  FileText,
  Settings,
  LogOut,
  ShieldAlert
} from 'lucide-react';

const navItems = [

  {
    to: '/',
    icon: LayoutDashboard,
    label: 'Dashboard'
  },

  {
    to: '/customers',
    icon: Users,
    label: 'Customers'
  },

  {
    to: '/predict',
    icon: Brain,
    label: 'Predictions'
  },

  {
    to: '/analytics',
    icon: BarChart2,
    label: 'Analytics'
  },

  {
    to: '/shap-insights',
    icon: Lightbulb,
    label: 'SHAP Insights'
  },

  {
    to: '/risk-monitoring',
    icon: ShieldAlert,
    label: 'Risk Monitor'
  },

  {
    to: '/reports',
    icon: FileText,
    label: 'Reports'
  }

];

export default function Sidebar() {

  return (

    <aside
      className="fixed left-0 top-0 h-full w-60 flex flex-col z-30"
      style={{
        background: '#0A1628',
        borderRight: '1px solid #1E293B'
      }}
    >

      {/* LOGO */}

      <div className="px-6 py-5 border-b border-slate-800">

        <div className="flex items-center gap-3">

          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{
              background:
                'linear-gradient(135deg, #3B82F6, #6366F1)'
            }}
          >

            <ShieldAlert
              size={16}
              className="text-white"
            />

          </div>

          <div>

            <div
              className="font-display font-700 text-white text-sm leading-tight"
              style={{
                fontFamily: 'Poppins',
                fontWeight: 700
              }}
            >
              EWS
            </div>

            <div
              className="text-xs"
              style={{
                color: '#64748B',
                fontFamily: 'Inter'
              }}
            >
              Loan Delinquency
            </div>

          </div>

        </div>

      </div>

      {/* NAVIGATION */}

      <nav
        className="flex-1 px-3 py-4 space-y-1 overflow-y-auto"
      >

        {navItems.map(({ to, icon: Icon, label }) => (

          <NavLink
            key={to}
            to={to}
            end={to === '/'}

            className={({ isActive }) =>

              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 group ${
                isActive
                  ? 'text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`
            }

            style={({ isActive }) =>

              isActive
                ? {
                    background:
                      'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(99,102,241,0.1))',

                    color: '#93C5FD',

                    borderLeft:
                      '2px solid #3B82F6',

                    paddingLeft: '10px'
                  }

                : {}
            }
          >

            <Icon size={16} />

            <span
              style={{
                fontFamily: 'Inter',
                fontWeight: 500
              }}
            >
              {label}
            </span>

          </NavLink>

        ))}

      </nav>

      {/* BOTTOM */}

      <div
        className="px-3 py-4 border-t border-slate-800 space-y-1"
      >

        <NavLink
          to="/settings"

          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
        >

          <Settings size={16} />

          <span
            style={{
              fontFamily: 'Inter'
            }}
          >
            Settings
          </span>

        </NavLink>

        <button
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-400 hover:text-red-400 hover:bg-red-950/30 transition-all"
        >

          <LogOut size={16} />

          <span
            style={{
              fontFamily: 'Inter'
            }}
          >
            Logout
          </span>

        </button>

      </div>

    </aside>

  );
}