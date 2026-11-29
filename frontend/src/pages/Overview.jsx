import React, { useEffect, useState } from 'react'
import { Flame, Zap, AlertTriangle, Activity, Droplets, TrendingUp, Shield, Gauge } from 'lucide-react'
import KPICard from '../components/KPI/KPICard'
import { dashboard, alarms as alarmsApi, steam } from '../api/client'
import useStore from '../store/useStore'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend
} from 'recharts'

export default function Overview() {
  const [kpi, setKpi] = useState(null)
  const [alarmList, setAlarmList] = useState([])
  const [balance, setBalance] = useState(null)
  const [loading, setLoading] = useState(true)
  const { designation } = useStore()

  useEffect(() => {
    const load = async () => {
      try {
        const [kpiRes, alarmRes, balRes] = await Promise.all([
          dashboard.getKPI(),
          alarmsApi.getAll(true),
          steam.getBalance(),
        ])
        setKpi(kpiRes.data)
        setAlarmList(alarmRes.data.slice(0, 5))
        setBalance(balRes.data)
      } catch (e) {
        // use defaults
        setKpi({
          total_steam_gen_th: 495.0, total_steam_cons_th: 450.0, steam_efficiency_pct: 91.0,
          total_power_mw: 65.0, active_alarms: 3, critical_alarms: 0,
          hps_pressure_bar: 40.5, mps_pressure_bar: 16.5, lps_pressure_bar: 4.2,
          distribution_loss_pct: 1.8, system_health_pct: 85.0,
        })
      }
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-slate-400 text-sm">Loading dashboard...</div>
    </div>
  )

  const headerData = balance ? Object.entries(balance).map(([header, d]) => ({
    name: header, generation: d.generation_th, consumption: d.consumption_th
  })) : []

  const severityColors = { critical: '#dc2626', high: '#ea580c', medium: '#ca8a04', low: '#16a34a' }
  const alarmPieData = alarmList.reduce((acc, a) => {
    const idx = acc.findIndex(x => x.name === a.severity)
    if (idx >= 0) acc[idx].value++
    else acc.push({ name: a.severity, value: 1 })
    return acc
  }, [])

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Executive Overview</h1>
          <p className="text-xs text-slate-400 mt-0.5">Welcome, {designation} · Real-time steam and power analytics</p>
        </div>
        <div className="text-xs text-slate-500 font-mono">
          System Health:{' '}
          <span className={`font-bold ${kpi.system_health_pct > 80 ? 'text-green-400' : kpi.system_health_pct > 60 ? 'text-yellow-400' : 'text-red-400'}`}>
            {kpi.system_health_pct?.toFixed(1)}%
          </span>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        <KPICard title="Steam Generation" value={kpi.total_steam_gen_th?.toFixed(1)} unit="T/h" icon={Flame} color="red" status="normal" />
        <KPICard title="Steam Consumption" value={kpi.total_steam_cons_th?.toFixed(1)} unit="T/h" icon={Droplets} color="orange" status="normal" />
        <KPICard title="Steam Efficiency" value={kpi.steam_efficiency_pct?.toFixed(1)} unit="%" icon={TrendingUp} color="green" status="normal" />
        <KPICard title="Power Generation" value={kpi.total_power_mw?.toFixed(1)} unit="MW" icon={Zap} color="blue" status="normal" />
        <KPICard
          title="Active Alarms"
          value={kpi.active_alarms}
          icon={AlertTriangle}
          color={kpi.critical_alarms > 0 ? 'red' : kpi.active_alarms > 0 ? 'yellow' : 'green'}
          status={kpi.critical_alarms > 0 ? 'critical' : kpi.active_alarms > 0 ? 'warning' : 'normal'}
        />
        <KPICard title="Dist. Loss" value={kpi.distribution_loss_pct?.toFixed(2)} unit="%" icon={Activity} color="purple" status={kpi.distribution_loss_pct > 5 ? 'warning' : 'normal'} />
      </div>

      {/* Pressure row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'HPS Pressure', val: kpi.hps_pressure_bar, min: 38.0, max: 42.0, unit: 'bar', color: 'hps' },
          { label: 'MPS Pressure', val: kpi.mps_pressure_bar, min: 15.0, max: 18.0, unit: 'bar', color: 'mps' },
          { label: 'LPS Pressure', val: kpi.lps_pressure_bar, min: 3.5, max: 5.0, unit: 'bar', color: 'lps' },
        ].map(({ label, val, min, max, unit, color }) => {
          const pct = Math.min(100, Math.max(0, ((val - min) / (max - min)) * 100))
          const ok = val >= min && val <= max
          return (
            <div key={label} className="card">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400">{label}</span>
                <span className={`text-xs font-bold font-mono header-${color}`}>{val?.toFixed(2)} {unit}</span>
              </div>
              <div className="h-2 bg-ems-muted rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all header-${color}`}
                  style={{
                    width: `${pct}%`,
                    backgroundColor: color === 'hps' ? '#ef4444' : color === 'mps' ? '#f97316' : '#22c55e'
                  }}
                />
              </div>
              <div className="flex justify-between mt-1 text-[10px] text-slate-600 font-mono">
                <span>Min {min}</span><span>{ok ? '✓ Normal' : '⚠ Deviation'}</span><span>Max {max}</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Steam balance bar chart */}
        <div className="card lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Steam Balance by Header</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={headerData} barGap={4}>
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#111827', border: '1px solid #1f2937', borderRadius: 8, fontSize: 11 }}
                labelStyle={{ color: '#f1f5f9' }}
              />
              <Bar dataKey="generation" name="Generation T/h" fill="#3b82f6" radius={[3, 3, 0, 0]} />
              <Bar dataKey="consumption" name="Consumption T/h" fill="#f97316" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent alarms */}
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
            <AlertTriangle size={14} className="text-orange-400" />
            Active Alarms
          </h3>
          <div className="space-y-2">
            {alarmList.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">No active alarms</p>
            ) : alarmList.map(a => (
              <div key={a.id} className="p-2 rounded-lg bg-ems-muted/30 border border-ems-border">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs text-slate-300 leading-tight">{a.title}</span>
                  <span className={`badge-${a.severity} flex-shrink-0`}>{a.severity}</span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono">{a.asset_id}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
