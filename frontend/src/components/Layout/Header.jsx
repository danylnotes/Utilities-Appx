import React, { useEffect, useState } from 'react'
import { Menu, Bell, RefreshCw, Clock } from 'lucide-react'
import { format } from 'date-fns'
import useStore from '../../store/useStore'
import { alarms as alarmsApi, dashboard } from '../../api/client'

export default function Header({ onToggleSidebar }) {
  const { alarmCount, criticalCount, setAlarmCounts, setKPI, lastDataTimestamp } = useStore()
  const [now, setNow] = useState(new Date())
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const refresh = async () => {
    setRefreshing(true)
    try {
      const [alarmSumRes, kpiRes] = await Promise.all([
        alarmsApi.getSummary(),
        dashboard.getKPI(),
      ])
      setAlarmCounts(alarmSumRes.data.total, alarmSumRes.data.critical)
      setKPI(kpiRes.data)
    } catch (e) {
      // silent
    }
    setRefreshing(false)
  }

  useEffect(() => {
    refresh()
    const interval = setInterval(refresh, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <header className="bg-ems-card border-b border-ems-border h-14 flex items-center px-4 gap-4 flex-shrink-0">
      <button
        onClick={onToggleSidebar}
        className="text-slate-400 hover:text-slate-100 transition-colors p-1 rounded"
      >
        <Menu size={20} />
      </button>

      <div className="flex-1 flex items-center gap-2">
        <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
          <Clock size={12} />
          {format(now, 'dd MMM yyyy HH:mm:ss')} UTC
        </span>
        {lastDataTimestamp && (
          <span className="text-xs text-blue-400/70 font-mono">
            | Data: {format(new Date(lastDataTimestamp), 'dd MMM yyyy HH:mm')}
          </span>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={refresh}
          className={`text-slate-400 hover:text-slate-100 transition-colors p-1 rounded ${refreshing ? 'animate-spin' : ''}`}
        >
          <RefreshCw size={16} />
        </button>

        {alarmCount > 0 && (
          <div className="relative">
            <Bell size={18} className={`${criticalCount > 0 ? 'text-red-400 pulse-alarm' : 'text-orange-400'}`} />
            <span className="absolute -top-1.5 -right-1.5 text-[10px] font-bold bg-red-600 text-white w-4 h-4 rounded-full flex items-center justify-center">
              {alarmCount > 9 ? '9+' : alarmCount}
            </span>
          </div>
        )}

        <div className="h-5 w-px bg-ems-border" />
        <div className="text-xs text-green-400 font-mono flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
          LIVE
        </div>
      </div>
    </header>
  )
}
