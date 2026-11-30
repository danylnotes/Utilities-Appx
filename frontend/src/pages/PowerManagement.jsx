import React, { useEffect, useState } from 'react'
import { Zap, Fuel, Activity, Gauge } from 'lucide-react'
import { power } from '../api/client'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts'
import KPICard from '../components/KPI/KPICard'

const GEN_COLORS = ['#2563eb', '#7c3aed', '#0d9488', '#d97706']

function ChartTip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-card border border-border rounded-xl p-3 shadow-dropdown text-xs">
      <div className="font-semibold text-txt mb-1">{label}</div>
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.fill }} />
          <span className="text-txt-2">{p.value?.toFixed(1)} {p.name}</span>
        </div>
      ))}
    </div>
  )
}

export default function PowerManagement() {
  const [summary, setSummary] = useState(null)
  const [generators, setGenerators] = useState([])

  useEffect(() => {
    power.getSummary().then(r => setSummary(r.data)).catch(() => {})
    power.getGenerators().then(r => setGenerators(r.data)).catch(() => {})
  }, [])

  if (!summary) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-7 h-7 border-2 border-accent border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-5 max-w-7xl">
      <div>
        <div className="text-xs text-txt-3 mb-0.5">Generator output, load, efficiency, and fuel</div>
        <h1 className="text-2xl font-bold text-txt">Power Management</h1>
      </div>

      {/* KPI tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <KPICard title="Total Generation" value={summary.total_power_mw?.toFixed(1)} unit="MW" icon={Zap} color="blue" trend={2.1} spark={[62,65,64,66,65,67,65]} />
        <KPICard title="Avg Load" value={summary.avg_load_pct?.toFixed(1)} unit="%" icon={Activity} color="purple" status={summary.avg_load_pct > 90 ? 'warning' : 'normal'} />
        <KPICard title="Avg Efficiency" value={summary.avg_efficiency_pct?.toFixed(1)} unit="%" icon={Gauge} color="green" trend={0.3} />
        <KPICard title="Fuel Use" value={summary.total_fuel_mmscfd?.toFixed(2)} unit="MMSCFD" icon={Fuel} color="amber" />
        <KPICard title="Online" value={summary.generators_online} unit={`/ ${summary.generators_total}`} icon={Zap} color="green" status="normal" />
        <KPICard title="Offline" value={summary.generators_total - summary.generators_online} icon={Zap} color={summary.generators_total - summary.generators_online > 0 ? 'red' : 'green'} status={summary.generators_total - summary.generators_online > 0 ? 'warning' : 'normal'} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Bar chart */}
        <div className="card">
          <div className="mb-4">
            <div className="text-xs text-txt-3 mb-0.5">By unit</div>
            <div className="text-sm font-semibold text-txt">Generator Output (MW)</div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={generators} barCategoryGap="40%">
              <CartesianGrid vertical={false} stroke="#f0ede8" />
              <XAxis dataKey="asset_id" tick={{ fontSize: 10, fill: '#9b9b9b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#9b9b9b' }} axisLine={false} tickLine={false} width={36} />
              <Tooltip content={<ChartTip />} />
              <Bar dataKey="avg_power_mw" name="MW" radius={[4, 4, 0, 0]}>
                {generators.map((_, i) => <Cell key={i} fill={GEN_COLORS[i % GEN_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Generator detail */}
        <div className="card">
          <div className="mb-4">
            <div className="text-xs text-txt-3 mb-0.5">Load distribution</div>
            <div className="text-sm font-semibold text-txt">Generator Detail</div>
          </div>
          <div className="space-y-4">
            {generators.map((g, i) => {
              const c = GEN_COLORS[i % GEN_COLORS.length]
              return (
                <div key={g.asset_id}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: c }} />
                      <span className="text-sm font-mono font-semibold text-txt">{g.asset_id}</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-txt-3">
                      <span><span className="text-txt font-semibold">{g.avg_power_mw}</span> MW</span>
                      <span><span className="text-txt font-semibold">{g.avg_load_pct?.toFixed(1) ?? '—'}</span>% load</span>
                      <span><span className="text-txt font-semibold">{g.avg_efficiency_pct?.toFixed(1) ?? '—'}</span>% eff</span>
                    </div>
                  </div>
                  <div className="h-1.5 bg-surface rounded-full overflow-hidden border border-border">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${g.avg_load_pct ?? 0}%`, background: c }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          {/* Summary table */}
          <table className="w-full text-xs mt-5 border-t border-border pt-4">
            <thead>
              <tr className="text-txt-3">
                <th className="text-left pb-2 pt-3 font-medium">Unit</th>
                <th className="text-right pb-2 pt-3 font-medium">Efficiency</th>
                <th className="text-right pb-2 pt-3 font-medium">Fuel MMSCFD</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {generators.map((g, i) => (
                <tr key={g.asset_id} className="hover:bg-surface transition-colors">
                  <td className="py-2 font-mono font-semibold" style={{ color: GEN_COLORS[i % GEN_COLORS.length] }}>{g.asset_id}</td>
                  <td className="py-2 text-right text-green-600 font-semibold">{g.avg_efficiency_pct?.toFixed(1) ?? '—'}%</td>
                  <td className="py-2 text-right text-txt font-mono">{g.fuel_mmscfd?.toFixed(3) ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
