import React, { useEffect, useState } from 'react'
import { trends, steam } from '../api/client'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid, PieChart, Pie, Legend } from 'recharts'

const HDR_COLORS = { HPS: '#dc2626', MPS: '#ea580c', LPS: '#16a34a', T56: '#7c3aed' }
const PERIODS = [{ key: '12h', label: '12h' }, { key: '1d', label: '1D' }, { key: '7d', label: '7D' }, { key: '30d', label: '30D' }]

function ChartTip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-card border border-border rounded-xl p-3 shadow-dropdown text-xs">
      <div className="font-semibold text-txt mb-1.5">{label}</div>
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.fill || p.color }} />
          <span className="text-txt-2">{typeof p.value === 'number' ? p.value.toFixed(1) : p.value} T/h</span>
        </div>
      ))}
    </div>
  )
}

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
    value: parseFloat(items.reduce((s, i) => s + i.total_flow_th, 0).toFixed(1)),
  }))

  const topConsumers = [...data].sort((a, b) => b.total_flow_th - a.total_flow_th).slice(0, 15)

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <div className="text-xs text-txt-3 mb-0.5">By plant, unit, and steam header</div>
          <h1 className="text-2xl font-bold text-txt">Consumption Tracking</h1>
        </div>
        <div className="flex items-center gap-1 bg-card border border-border rounded-full px-1 py-1">
          {PERIODS.map(p => (
            <button
              key={p.key}
              onClick={() => setPeriod(p.key)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${period === p.key ? 'bg-txt text-white' : 'text-txt-2 hover:text-txt hover:bg-surface'}`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Header summary tiles */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Object.entries(balance).map(([header, d]) => {
          const c = HDR_COLORS[header]
          const bal = d.balance_th
          return (
            <div key={header} className="card">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
                <span className="text-sm font-bold text-txt">{header}</span>
              </div>
              <div className="text-2xl font-bold font-mono text-txt">{d.consumption_th.toFixed(1)}</div>
              <div className="text-xs text-txt-3 mb-2">T/h consumed</div>
              <div className="flex justify-between text-xs border-t border-border pt-2 mt-auto">
                <span className="text-txt-3">Gen</span>
                <span className="font-mono font-semibold text-txt">{d.generation_th.toFixed(1)} T/h</span>
              </div>
              <div className="flex justify-between text-xs mt-1">
                <span className="text-txt-3">Balance</span>
                <span className={`font-mono font-bold ${bal >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {bal >= 0 ? '+' : ''}{bal.toFixed(1)} T/h
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <div className="mb-4">
            <div className="text-xs text-txt-3 mb-0.5">By asset</div>
            <div className="text-sm font-semibold text-txt">Top 15 Consumers by Flow</div>
          </div>
          {topConsumers.length === 0 ? (
            <div className="text-center py-10 text-txt-3 text-sm">No data</div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topConsumers} layout="vertical" margin={{ left: 10, right: 10 }}>
                <CartesianGrid horizontal={false} stroke="#f0ede8" />
                <XAxis type="number" tick={{ fontSize: 10, fill: '#9b9b9b' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="asset_id" type="category" tick={{ fontSize: 9, fill: '#6b6b6b', fontFamily: 'monospace' }} width={68} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTip />} />
                <Bar dataKey="total_flow_th" name="T/h" radius={[0, 4, 4, 0]}>
                  {topConsumers.map((c, i) => (
                    <Cell key={i} fill={HDR_COLORS[c.steam_header] || '#9b9b9b'} fillOpacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <div className="mb-4">
            <div className="text-xs text-txt-3 mb-0.5">Share</div>
            <div className="text-sm font-semibold text-txt">Consumption by Steam Level</div>
          </div>
          {pieData.length === 0 ? (
            <div className="text-center py-10 text-txt-3 text-sm">No data</div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={pieData} dataKey="value" nameKey="name"
                  cx="50%" cy="50%" outerRadius={90}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={{ stroke: '#d1cfc9' }}
                >
                  {pieData.map((p, i) => (
                    <Cell key={i} fill={HDR_COLORS[p.name] || '#9b9b9b'} />
                  ))}
                </Pie>
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#6b6b6b' }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null
                    const p = payload[0]
                    return (
                      <div className="bg-card border border-border rounded-xl p-3 shadow-dropdown text-xs">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full" style={{ background: HDR_COLORS[p.name] }} />
                          <span className="font-semibold text-txt">{p.name}:</span>
                          <span className="text-txt-2 font-mono">{p.value.toFixed(1)} T/h</span>
                        </div>
                      </div>
                    )
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Detail table */}
      <div className="card overflow-hidden p-0">
        <div className="px-5 py-4 border-b border-border">
          <div className="text-xs text-txt-3 mb-0.5">Complete breakdown</div>
          <div className="text-sm font-semibold text-txt">All Consumer Detail — {period}</div>
        </div>
        <div className="overflow-auto max-h-[400px]">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-card border-b border-border">
              <tr className="text-txt-3">
                <th className="text-left px-5 py-2.5 font-medium">Asset</th>
                <th className="text-left px-5 py-2.5 font-medium">Header</th>
                <th className="text-right px-5 py-2.5 font-medium">Flow (T/h)</th>
                <th className="text-right px-5 py-2.5 font-medium">Share of Header</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {Object.entries(byHeader).flatMap(([header, items]) => {
                const total = items.reduce((s, i) => s + i.total_flow_th, 0)
                const c = HDR_COLORS[header]
                return items.sort((a, b) => b.total_flow_th - a.total_flow_th).map(item => (
                  <tr key={`${header}-${item.asset_id}`} className="hover:bg-surface transition-colors">
                    <td className="px-5 py-2.5 font-mono font-semibold text-txt">{item.asset_id}</td>
                    <td className="px-5 py-2.5">
                      <span className="text-xs px-2 py-0.5 rounded-full border font-semibold" style={{ color: c, borderColor: c + '40', background: c + '10' }}>
                        {item.steam_header}
                      </span>
                    </td>
                    <td className="px-5 py-2.5 text-right font-mono font-semibold text-txt">{item.total_flow_th.toFixed(1)}</td>
                    <td className="px-5 py-2.5 text-right text-txt-3 font-mono">
                      {total > 0 ? ((item.total_flow_th / total) * 100).toFixed(1) : '0.0'}%
                    </td>
                  </tr>
                ))
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
