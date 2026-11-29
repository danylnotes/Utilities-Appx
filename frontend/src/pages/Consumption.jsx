import React, { useEffect, useState } from 'react'
import { BarChart2 } from 'lucide-react'
import { trends, steam } from '../api/client'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts'

const HDR_COLORS = { HPS: '#ef4444', MPS: '#f97316', LPS: '#22c55e', T56: '#a3e635' }
const PERIODS = [{ key: '12h', label: '12h' }, { key: '1d', label: '1D' }, { key: '7d', label: '7D' }, { key: '30d', label: '30D' }]

export default function Consumption() {
  const [period, setPeriod] = useState('7d')
  const [data, setData] = useState([])
  const [balance, setBalance] = useState({})

  useEffect(() => {
    trends.getConsumption({ period }).then(r => setData(r.data)).catch(() => {})
    steam.getBalance().then(r => setBalance(r.data)).catch(() => {})
  }, [period])

  const byHeader = {}
  data.forEach(d => {
    if (!byHeader[d.steam_header]) byHeader[d.steam_header] = []
    byHeader[d.steam_header].push(d)
  })

  const pieData = Object.entries(byHeader).map(([header, items]) => ({
    name: header,
    value: items.reduce((s, i) => s + i.total_flow_th, 0),
  }))

  const topConsumers = [...data].sort((a, b) => b.total_flow_th - a.total_flow_th).slice(0, 15)

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Consumption Tracking</h1>
        <p className="text-xs text-slate-400 mt-0.5">Steam consumption by plant, unit, and steam header</p>
      </div>

      <div className="flex gap-2">
        {PERIODS.map(p => (
          <button
            key={p.key}
            onClick={() => setPeriod(p.key)}
            className={`px-3 py-1.5 text-xs rounded-lg border font-medium transition-all ${
              period === p.key ? 'bg-blue-600/20 border-blue-700/60 text-blue-400' : 'border-ems-border text-slate-400 hover:text-slate-200'
            }`}
          >{p.label}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {Object.entries(balance).map(([header, d]) => (
          <div key={header} className="card">
            <div className="text-xs font-bold mb-1" style={{ color: HDR_COLORS[header] }}>{header}</div>
            <div className="text-xl font-bold font-mono text-slate-100">{d.consumption_th.toFixed(1)}</div>
            <div className="text-xs text-slate-500">T/h consumed</div>
            <div className="text-xs text-slate-500 mt-1">Gen: {d.generation_th.toFixed(1)} T/h</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Top 15 Consumers by Flow</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topConsumers} layout="vertical" margin={{ left: 10 }}>
              <XAxis type="number" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis dataKey="asset_id" type="category" tick={{ fontSize: 9, fill: '#94a3b8' }} width={65} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#111827', border: '1px solid #1f2937', borderRadius: 8, fontSize: 11 }}
                formatter={(v) => [`${v} T/h`, 'Flow']}
              />
              <Bar dataKey="total_flow_th" radius={[0, 4, 4, 0]}>
                {topConsumers.map((c, i) => (
                  <Cell key={i} fill={HDR_COLORS[c.steam_header] || '#94a3b8'} fillOpacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Consumption by Steam Level</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {pieData.map((p, i) => (
                  <Cell key={i} fill={HDR_COLORS[p.name] || '#94a3b8'} />
                ))}
              </Pie>
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid #1f2937', borderRadius: 8, fontSize: 11 }} formatter={(v) => [`${v.toFixed(1)} T/h`]} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detail table */}
      <div className="card overflow-x-auto">
        <h3 className="text-sm font-semibold text-slate-300 mb-3">All Consumer Detail</h3>
        <table className="w-full text-xs">
          <thead>
            <tr className="text-slate-500 border-b border-ems-border">
              <th className="text-left pb-2">Asset ID</th>
              <th className="text-left pb-2">Header</th>
              <th className="text-right pb-2">Flow (T/h)</th>
              <th className="text-right pb-2">Share of Header</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(byHeader).flatMap(([header, items]) => {
              const total = items.reduce((s, i) => s + i.total_flow_th, 0)
              return items.sort((a, b) => b.total_flow_th - a.total_flow_th).map(c => (
                <tr key={`${header}-${c.asset_id}`} className="border-b border-ems-border/40 hover:bg-ems-muted/20">
                  <td className="py-1.5 font-mono text-slate-300">{c.asset_id}</td>
                  <td className="py-1.5" style={{ color: HDR_COLORS[c.steam_header] }}>{c.steam_header}</td>
                  <td className="py-1.5 text-right font-mono text-slate-200">{c.total_flow_th.toFixed(1)}</td>
                  <td className="py-1.5 text-right font-mono text-slate-500">
                    {total > 0 ? ((c.total_flow_th / total) * 100).toFixed(1) : '0.0'}%
                  </td>
                </tr>
              ))
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
