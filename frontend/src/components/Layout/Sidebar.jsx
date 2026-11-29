import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Flame, Zap, Share2, BarChart2,
  TrendingUp, AlertTriangle, FlaskConical, Upload, LogOut,
} from 'lucide-react'
import useStore from '../../store/useStore'

const NAV = [
  { to: '/',           icon: LayoutDashboard, label: 'Overview' },
  { to: '/steam',      icon: Flame,           label: 'Steam' },
  { to: '/power',      icon: Zap,             label: 'Power' },
  { to: '/network',    icon: Share2,          label: 'Network' },
  { to: '/consumption',icon: BarChart2,       label: 'Consumption' },
  { to: '/trends',     icon: TrendingUp,      label: 'Trends' },
  { to: '/alarms',     icon: AlertTriangle,   label: 'Alarms' },
  { to: '/simulation', icon: FlaskConical,    label: 'Simulation' },
  { to: '/data',       icon: Upload,          label: 'Data Mgmt' },
]

export default function Sidebar({ collapsed }) {
  const { designation, alarmCount, criticalCount, clearSession } = useStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    clearSession()
    navigate('/login')
  }

  return (
    <aside
      className={`flex flex-col bg-ems-card border-r border-ems-border transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-56'
      } min-h-screen`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-ems-border">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <Flame size={16} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <div className="text-sm font-bold text-white leading-tight">Utilities</div>
            <div className="text-xs text-blue-400 font-mono">_Appx EMS</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 space-y-1 px-2">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium group ${
                isActive
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-700/40'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-ems-muted/50'
              }`
            }
          >
            <Icon size={18} className="flex-shrink-0" />
            {!collapsed && <span>{label}</span>}
            {!collapsed && label === 'Alarms' && alarmCount > 0 && (
              <span className={`ml-auto text-xs px-1.5 py-0.5 rounded-full font-bold ${
                criticalCount > 0 ? 'bg-red-700 text-red-100 pulse-alarm' : 'bg-orange-700 text-orange-100'
              }`}>
                {alarmCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User info */}
      <div className="border-t border-ems-border p-3">
        {!collapsed && (
          <div className="mb-2">
            <div className="text-xs text-slate-500">Logged in as</div>
            <div className="text-xs font-medium text-slate-300 truncate">{designation}</div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-slate-500 hover:text-red-400 text-xs transition-colors w-full"
        >
          <LogOut size={14} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  )
}
