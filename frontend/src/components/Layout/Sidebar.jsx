import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Flame, Zap, Share2, BarChart2,
  TrendingUp, AlertTriangle, FlaskConical, Upload, LogOut, Wind,
} from 'lucide-react'
import useStore from '../../store/useStore'

const NAV = [
  { to: '/',            icon: LayoutDashboard, label: 'Overview' },
  { to: '/steam',       icon: Flame,           label: 'Steam' },
  { to: '/power',       icon: Zap,             label: 'Power' },
  { to: '/network',     icon: Share2,          label: 'Network' },
  { to: '/consumption', icon: BarChart2,       label: 'Consumption' },
  { to: '/trends',      icon: TrendingUp,      label: 'Trends' },
  { to: '/alarms',      icon: AlertTriangle,   label: 'Alarms' },
  { to: '/simulation',  icon: FlaskConical,    label: 'Simulation' },
  { to: '/data',        icon: Upload,          label: 'Data' },
  { to: '/utilities',   icon: Wind,            label: 'Utilities' },
]

export default function Sidebar() {
  const { designation, alarmCount, criticalCount, clearSession } = useStore()
  const navigate = useNavigate()
  const initials = designation ? designation.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : 'U'

  return (
    <aside className="flex flex-col items-center w-[60px] min-h-screen bg-sidebar flex-shrink-0 py-3 gap-1">
      {/* Logo */}
      <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center mb-4 flex-shrink-0">
        <Flame size={18} className="text-white" />
      </div>

      {/* Nav icons */}
      <nav className="flex flex-col items-center gap-1 flex-1">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            title={label}
            className={({ isActive }) =>
              `relative w-10 h-10 rounded-xl flex items-center justify-center transition-colors group ${
                isActive
                  ? 'bg-accent text-white'
                  : 'text-[#888] hover:text-white hover:bg-sidebar-hover'
              }`
            }
          >
            <Icon size={18} />
            {label === 'Alarms' && alarmCount > 0 && (
              <span className={`absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full text-[9px] font-bold flex items-center justify-center ${
                criticalCount > 0 ? 'bg-red-500 pulse-alarm' : 'bg-orange-400'
              } text-white`}>
                {alarmCount > 9 ? '9' : alarmCount}
              </span>
            )}
            {/* Tooltip */}
            <span className="absolute left-full ml-2 px-2 py-1 bg-txt text-white text-xs rounded-md opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity">
              {label}
            </span>
          </NavLink>
        ))}
      </nav>

      {/* User avatar + logout */}
      <div className="flex flex-col items-center gap-2">
        <button
          onClick={() => { clearSession(); navigate('/login') }}
          title="Logout"
          className="w-10 h-10 rounded-xl flex items-center justify-center text-[#888] hover:text-red-400 hover:bg-sidebar-hover transition-colors group"
        >
          <LogOut size={16} />
          <span className="absolute left-full ml-2 px-2 py-1 bg-txt text-white text-xs rounded-md opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity">
            Logout
          </span>
        </button>
        <div
          title={designation}
          className="w-9 h-9 rounded-full bg-accent/20 border-2 border-accent/40 flex items-center justify-center text-xs font-bold text-accent flex-shrink-0"
        >
          {initials}
        </div>
      </div>
    </aside>
  )
}
