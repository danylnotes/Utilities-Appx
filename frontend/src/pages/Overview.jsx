import React, { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Flame, Zap, AlertTriangle, Activity, Droplets, TrendingUp, ArrowUpRight, MoreHorizontal, Wind, Gauge } from 'lucide-react'
import KPICard from '../components/KPI/KPICard'
import { dashboard, alarms as alarmsApi, steam } from '../api/client'
import useStore from '../store/useStore'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid,
} from 'recharts'

const SEVERITY_COLORS = { critical: '#dc2626', high: '#ea580c', medium: '#d97706', low: '#16a34a' }
const SEVERITY_BG = { critical: 'bg-red-50 text-red-700 border-red-200', high: 'bg-orange-50 text-orange-700 border-orange-200', medium: 'bg-amber-50 text-amber-700 border-amber-200', low: 'bg-green-50 text-green-700 border-green-200' }

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-card border border-border rounded-xl p-3 shadow-dropdown text-xs">
      <div className="font-semibold text-txt mb-1.5">{label}</div>
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-txt-2">{p.name}:</span>
          <span className="text-txt font-medium">{typeof p.value === 'number' ? p.value.toFixed(1) : p.value}</span>
        </div>
      ))}
    </div>
  )
}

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
          dashboard.getKPI(), alarmsApi.getAll(true), steam.getBalance(),
        ])
        setKpi(kpiRes.data)
        setAlarmList(alarmRes.data.slice(0, 6))
        setBalance(balRes.data)
      } catch {
        setKpi({ total_steam_gen_th: 495.0, total_steam_cons_th: 450.0, steam_efficiency_pct: 91.0, total_power_mw: 65.0, active_alarms: 3, critical_alarms: 0, hps_pressure_bar: 40.5, mps_pressure_bar: 16.5, lps_pressure_bar: 4.2, distribution_loss_pct: 1.8, system_health_pct: 85.0 })
      }
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-7 h-7 border-2 border-accent border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const headerData = balance
    ? Object.entries(balance).map(([header, d]) => ({ name: header, 'Generation': d.generation_th, 'Consumption': d.consumption_th }))
    : []

  const pressureData = [
    { name: 'HPS', value: kpi.hps_pressure_bar, min: 38, max: 42, color: '#dc2626' },
    { name: 'MPS', value: kpi.mps_pressure_bar, min: 15, max: 18, color: '#ea580c' },
    { name: 'LPS', value: kpi.lps_pressure_bar, min: 3.5, max: 5,  color: '#16a34a' },
  ]

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs text-txt-3 mb-1">Here's what's happening in the plant today</div>
          <h1 className="text-2xl font-bold text-txt">Welcome back, {designation?.split(' ')[0]}!</h1>
        </div>
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${
          kpi.system_health_pct > 80 ? 'bg-green-50 border-green-200 text-green-700'
          : kpi.system_health_pct > 60 ? 'bg-amber-50 border-amber-200 text-amber-700'
          : 'bg-red-50 border-red-200 text-red-700'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${kpi.system_health_pct > 80 ? 'bg-green-500' : kpi.system_health_pct > 60 ? 'bg-amber-500' : 'bg-red-500'}`} />
          System Health {kpi.system_health_pct?.toFixed(0)}%
        </div>
      </div>

      {/* KPI tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <KPICard title="Steam Generation" value={kpi.total_steam_gen_th?.toFixed(1)} unit="T/h" icon={Flame} color="red" trend={1.2} trendLabel="vs yesterday" spark={[185,190,188,195,192,197,196]} />
        <KPICard title="Consumption" value={kpi.total_steam_cons_th?.toFixed(1)} unit="T/h" icon={Droplets} color="orange" trend={-0.8} trendLabel="vs yesterday" spark={[160,162,158,165,161,163,162]} />
        <KPICard title="Efficiency" value={kpi.steam_efficiency_pct?.toFixed(1)} unit="%" icon={TrendingUp} color="green" trend={0.4} spark={[89,90,91,90.5,91,91.2,91]} />
        <KPICard title="Power Output" value={kpi.total_power_mw?.toFixed(1)} unit="MW" icon={Zap} color="blue" trend={2.1} spark={[62,65,64,66,65,67,65]} />
        <KPICard title="Active Alarms" value={kpi.active_alarms} icon={AlertTriangle} color={kpi.critical_alarms > 0 ? 'red' : kpi.active_alarms > 0 ? 'amber' : 'green'} status={kpi.critical_alarms > 0 ? 'critical' : kpi.active_alarms > 0 ? 'warning' : 'normal'} />
        <KPICard title="Dist. Loss" value={kpi.distribution_loss_pct?.toFixed(2)} unit="%" icon={Activity} color="purple" status={kpi.distribution_loss_pct > 5 ? 'warning' : 'normal'} />
      </div>

      {/* Charts + alarms row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Steam balance chart */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-xs text-txt-3 mb-0.5">Steam balance by header</div>
              <div className="font-semibold text-txt text-sm">Generation vs Consumption</div>
            </div>
            <div className="flex items-center gap-3 text-xs text-txt-3">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-blue-500 inline-block" />Generation</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-orange-400 inline-block" />Consumption</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={headerData} barGap={6} barCategoryGap="30%">
              <CartesianGrid vertical={false} stroke="#f0ede8" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9b9b9b', fontFamily: 'Inter' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#9b9b9b', fontFamily: 'Inter' }} axisLine={false} tickLine={false} width={40} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="Generation" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Consumption" fill="#fb923c" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Active alarms */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-xs text-txt-3 mb-0.5">Live alerts</div>
              <div className="font-semibold text-txt text-sm">Active Alarms</div>
            </div>
            <button className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-surface border border-transparent hover:border-border transition-colors text-txt-3">
              <MoreHorizontal size={14} />
            </button>
          </div>
          {alarmList.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center mb-2">
                <Activity size={18} className="text-green-500" />
              </div>
              <div className="text-sm font-medium text-txt">All clear</div>
              <div className="text-xs text-txt-3 mt-0.5">No active alarms</div>
            </div>
          ) : (
            <div className="space-y-2">
              {alarmList.map(a => (
                <div key={a.id} className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-surface transition-colors group">
                  <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: SEVERITY_COLORS[a.severity] }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium text-txt leading-tight truncate">{a.title}</div>
                    <div className="text-[11px] text-txt-3 mt-0.5">{a.asset_id}</div>
                  </div>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-md border font-medium flex-shrink-0 ${SEVERITY_BG[a.severity]}`}>
                    {a.severity}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Pressure gauges */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {pressureData.map(({ name, value, min, max, color }) => {
          const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))
          const ok = value >= min && value <= max
          return (
            <div key={name} className="card">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
                  <span className="text-sm font-semibold text-txt">{name} Header</span>
                </div>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${ok ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                  {ok ? 'Normal' : 'Deviation'}
                </span>
              </div>
              <div className="flex items-baseline gap-1.5 mb-3">
                <span className="text-2xl font-bold text-txt">{value?.toFixed(2)}</span>
                <span className="text-xs text-txt-3">bar</span>
              </div>
              <div className="h-1.5 bg-surface rounded-full overflow-hidden border border-border">
                <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
              </div>
              <div className="flex justify-between mt-1.5 text-[10px] text-txt-3 font-mono">
                <span>Min {min}</span>
                <span>Max {max}</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Other Utilities summary */}
      <div>
        <div className="text-xs text-txt-3 mb-0.5">Live snapshot</div>
        <div className="text-sm font-semibold text-txt mb-3">Other Utilities</div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Nitrogen',      icon: Wind,     color: '#2563eb', value: '4 820', unit: 'Nm³/h',  sub: 'Supply · 6.8 bar',   ok: true  },
            { label: 'Fuel Gas',      icon: Flame,    color: '#ea580c', value: '1.84',  unit: 'MMSCFD', sub: 'Supply · 3.5 bar',   ok: true  },
            { label: 'Fuel Oil',      icon: Droplets, color: '#7c3aed', value: '12.4',  unit: 'T/h',    sub: 'Tank level 74%',     ok: true  },
            { label: 'Instr. Air',    icon: Gauge,    color: '#0d9488', value: '12 400',unit: 'Nm³/h',  sub: 'Dew pt −40 °C',     ok: true  },
          ].map(({ label, icon: Icon, color, value, unit, sub, ok }) => (
            <div key={label} className="card flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: color + '18' }}>
                <Icon size={18} style={{ color }} />
              </div>
              <div className="min-w-0">
                <div className="text-xs text-txt-3 mb-0.5">{label}</div>
                <div className="flex items-baseline gap-1">
                  <span className="text-lg font-bold text-txt font-mono">{value}</span>
                  <span className="text-xs text-txt-3">{unit}</span>
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${ok ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span className="text-[10px] text-txt-3">{sub}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
