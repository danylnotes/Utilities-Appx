import React, { useEffect, useState } from 'react'
import { Zap, Fuel, Activity, Gauge } from 'lucide-react'
import { power } from '../api/client'
import { RadialBarChart, RadialBar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts'
import KPICard from '../components/KPI/KPICard'

export default function PowerManagement() {
  const [summary, setSummary] = useState(null)
  const [generators, setGenerators] = useState([])

  useEffect(() => {
    power.getSummary().then(r => setSummary(r.data)).catch(() => {})
    power.getGenerators().then(r => setGenerators(r.data)).catch(() => {})
  }, [])

  if (!summary) return <div className="text-slate-400 text-sm text-center py-20">Loading power data...</div>

  const genColors = ['#3b82f6', '#6366f1', '#8b5cf6', '#06b6d4']

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Power Management</h1>
        <p className="text-xs text-slate-400 mt-0.5">Generator output, load, efficiency, and fuel consumption</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <KPICard title="Total Generation" value={summary.total_power_mw?.toFixed(1)} unit="MW" icon={Zap} color="blue" status="normal" />
        <KPICard title="Avg Load" value={summary.avg_load_pct?.toFixed(1)} unit="%" icon={Activity} color="purple" status={summary.avg_load_pct > 90 ? 'warning' : 'normal'} />
        <KPICard title="Avg Efficiency" value={summary.avg_efficiency_pct?.toFixed(1)} unit="%" icon={Gauge} color="green" status="normal" />
        <KPICard title="Fuel Consumption" value={summary.total_fuel_mmscfd?.toFixed(2)} unit="MMSCFD" icon={Fuel} color="orange" status="normal" />
        <KPICard title="Online" value={summary.generators_online} unit={`/ ${summary.generators_total}`} icon={Zap} color="blue" status="normal" />
        <KPICard title="Offline" value={summary.generators_total - summary.generators_online} icon={Zap} color="red" status={summary.generators_total - summary.generators_online > 0 ? 'warning' : 'normal'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Generator bar chart */}
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Generator Output (MW)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={generators}>
              <XAxis dataKey="asset_id" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid #1f2937', borderRadius: 8, fontSize: 11 }} />
              <Bar dataKey="avg_power_mw" name="Power (MW)" radius={[4, 4, 0, 0]}>
                {generators.map((_, i) => <Cell key={i} fill={genColors[i % genColors.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Generator detail table */}
        <div className="card overflow-x-auto">
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Generator Detail</h3>
          <table className="w-full text-xs">
            <thead>
              <tr className="text-slate-500 border-b border-ems-border">
                <th className="text-left pb-2">Unit</th>
                <th className="text-right pb-2">MW</th>
                <th className="text-right pb-2">Load %</th>
                <th className="text-right pb-2">Eff %</th>
                <th className="text-right pb-2">Fuel MMSCFD</th>
              </tr>
            </thead>
            <tbody>
              {generators.map((g, i) => (
                <tr key={g.asset_id} className="border-b border-ems-border/50 hover:bg-ems-muted/20">
                  <td className="py-2 font-mono text-slate-200" style={{ color: genColors[i % genColors.length] }}>{g.asset_id}</td>
                  <td className="py-2 text-right font-mono text-blue-400">{g.avg_power_mw}</td>
                  <td className="py-2 text-right font-mono text-slate-300">{g.avg_load_pct ?? '—'}</td>
                  <td className="py-2 text-right font-mono text-green-400">{g.avg_efficiency_pct ?? '—'}</td>
                  <td className="py-2 text-right font-mono text-orange-400">{g.fuel_mmscfd ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Load gauge bars */}
          <div className="mt-4 space-y-2">
            {generators.map((g, i) => (
              <div key={g.asset_id}>
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span className="font-mono">{g.asset_id}</span>
                  <span className="font-mono">{g.avg_load_pct?.toFixed(1) ?? 0}%</span>
                </div>
                <div className="h-1.5 bg-ems-muted rounded-full">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${g.avg_load_pct ?? 0}%`, backgroundColor: genColors[i % genColors.length] }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
