import React, { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Search, Bell, Plus, RefreshCw } from 'lucide-react'
import { format } from 'date-fns'
import useStore from '../../store/useStore'
import { alarms as alarmsApi, dashboard } from '../../api/client'

const PAGE_META = {
  '/':           { title: 'Overview',         tabs: ['Overview', 'Activity', 'Alerts'] },
  '/steam':      { title: 'Steam Management', tabs: ['Balance', 'Generators', 'Consumers'] },
  '/power':      { title: 'Power Management', tabs: ['Overview', 'Generators'] },
  '/network':    { title: 'Network',          tabs: ['Diagram', 'Assets'] },
  '/consumption':{ title: 'Consumption',      tabs: ['By Header', 'By Unit'] },
  '/trends':     { title: 'Trends',           tabs: ['Steam', 'Power', 'Consumption'] },
  '/alarms':     { title: 'Alarms',           tabs: ['Active', 'All', 'Settings'] },
  '/simulation': { title: 'Simulation',       tabs: ['Run', 'History'] },
  '/data':       { title: 'Data Management',  tabs: ['Upload', 'Audit Trail'] },
}

export default function Header({ activeTab, onTabChange }) {
  const { designation, alarmCount, criticalCount, setAlarmCounts, setKPI } = useStore()
  const location = useLocation()
  const [now, setNow] = useState(new Date())
  const [refreshing, setRefreshing] = useState(false)

  const meta = PAGE_META[location.pathname] || PAGE_META['/']
  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  })()

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(t)
  }, [])

  const refresh = async () => {
    setRefreshing(true)
    try {
      const [alarmSumRes, kpiRes] = await Promise.all([alarmsApi.getSummary(), dashboard.getKPI()])
      setAlarmCounts(alarmSumRes.data.total, alarmSumRes.data.critical)
      setKPI(kpiRes.data)
    } catch {}
    setTimeout(() => setRefreshing(false), 600)
  }

  useEffect(() => {
    refresh()
    const iv = setInterval(refresh, 30000)
    return () => clearInterval(iv)
  }, [])

  return (
    <header className="h-14 bg-card border-b border-border flex items-center px-5 gap-4 flex-shrink-0">
      {/* Page title */}
      <div className="flex items-center gap-1 min-w-[140px]">
        <span className="text-sm font-semibold text-txt">{meta.title}</span>
      </div>

      {/* Pill tabs */}
      <div className="flex items-center gap-1 bg-surface rounded-full px-1 py-1 border border-border">
        {meta.tabs.map((tab, i) => (
          <button
            key={tab}
            onClick={() => onTabChange?.(i)}
            className={`pill-tab ${activeTab === i ? 'pill-tab-active' : 'pill-tab-inactive'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1" />

      {/* Search */}
      <div className="relative hidden md:block">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-txt-3" />
        <input
          className="bg-surface border border-border rounded-full pl-8 pr-4 py-1.5 text-sm text-txt placeholder-txt-3 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent/40 w-44 transition-all focus:w-56"
          placeholder="Search…"
        />
      </div>

      {/* Refresh */}
      <button
        onClick={refresh}
        className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface border border-transparent hover:border-border transition-colors text-txt-2"
      >
        <RefreshCw size={14} className={refreshing ? 'animate-spin text-accent' : ''} />
      </button>

      {/* Bell */}
      <button className="relative w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface border border-transparent hover:border-border transition-colors text-txt-2">
        <Bell size={15} />
        {alarmCount > 0 && (
          <span className={`absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full text-[9px] font-bold flex items-center justify-center text-white ${criticalCount > 0 ? 'bg-red-500 pulse-alarm' : 'bg-orange-400'}`}>
            {alarmCount > 9 ? '9+' : alarmCount}
          </span>
        )}
      </button>

      {/* New button */}
      <button className="btn-primary flex items-center gap-1.5 h-8 px-3">
        <Plus size={14} />
        <span className="hidden sm:inline">New</span>
      </button>

      {/* Divider */}
      <div className="h-6 w-px bg-border" />

      {/* Greeting + avatar */}
      <div className="flex items-center gap-2">
        <div className="text-right hidden lg:block">
          <div className="text-xs text-txt-3">{greeting}</div>
          <div className="text-xs font-medium text-txt leading-tight">{designation}</div>
        </div>
        <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
          {designation?.[0] ?? 'U'}
        </div>
      </div>
    </header>
  )
}
