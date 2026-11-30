import React, { useEffect, useState } from 'react'
import { Flame, MoreHorizontal, ArrowUpRight } from 'lucide-react'
import { steam } from '../api/client'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts'

const HEADER_COLORS = { HPS: '#dc2626', MPS: '#ea580c', LPS: '#16a34a', T56: '#7c3aed' }
const HEADER_LIMITS = { HPS: { min: 38.0, max: 42.0 }, MPS: { min: 15.0, max: 18.0 }, LPS: { min: 3.5, max: 5.0 }, T56: { min: 1.5, max: 2.5 } }

function ChartTip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-card border border-border rounded-xl p-3 shadow-dropdown text-xs">
      <div className="font-semibold text-txt mb-1">{label}</div>
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.fill }} />
          <span className="text-txt-2">{p.value?.toFixed(1)} T/h</span>
        </div>
      ))}
    </div>
  )
}

export default function SteamManagement() {
  const [balance, setBalance] = useState({})
  const [consumers, setConsumers] = useState([])
  const [generators, setGenerators] = useState([])
  const [activeHeader, setActiveHeader] = useState('HPS')

  useEffect(() => {
    steam.getBalance().then(r => setBalance(r.data)).catch(() => {})
    steam.getGenerators().then(r => setGenerators(r.data)).catch(() => {})
  }, [])

  useEffect(() => {
    steam.getConsumers(activeHeader).then(r => setConsumers(r.data)).catch(() => {})
  }, [activeHeader])

  const headers = Object.entries(balance)
  const filteredConsumers = consumers.filter(c => c.steam_header === activeHeader).sort((a, b) => b.total_flow_th - a.total_flow_th).slice(0, 12)
  const totalConsFlow = filteredConsumers.reduce((s, c) => s + c.total_flow_th, 0)
  const color = HEADER_COLORS[activeHeader]

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs text-txt-3 mb-0.5">Generation, distribution, and consumption</div>
          <h1 className="text-2xl font-bold text-txt">Steam Management</h1>
        </div>
      </div>

      {/* Header selector tabs */}
      <div className="flex gap-2">
        {['HPS', 'MPS', 'LPS', 'T56'].map(h => (
          <button
            key={h}
            onClick={() => setActiveHeader(h)}
            className={`px-5 py-2 rounded-full text-sm font-semibold border transition-all ${
              activeHeader === h ? 'text-white border-transparent' : 'border-border text-txt-2 bg-card hover:border-border-strong'
            }`}
            style={activeHeader === h ? { background: HEADER_COLORS[h] } : {}}
          >
            {h}
          </button>
        ))}
      </div>

      {/* Header summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {headers.map(([header, data]) => {
          const c = HEADER_COLORS[header]
          const limits = HEADER_LIMITS[header]
          const pressOk = data.avg_pressure_bar == null || (data.avg_pressure_bar >= limits.min && data.avg_pressure_bar <= limits.max)
          const isActive = header === activeHeader
          return (
            <button
              key={header}
              onClick={() => setActiveHeader(header)}
              className={`card text-left hover:shadow-card-hover transition-all ${isActive ? 'ring-2' : ''}`}
              style={isActive ? { ringColor: c } : {}}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
                  <span className="text-sm font-bold text-txt">{header}</span>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${pressOk ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                  {pressOk ? 'Normal' : 'Alert'}
                </span>
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-txt-3">Generation</span>
                  <span className="font-mono font-semibold text-txt">{data.generation_th} T/h</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-txt-3">Consumption</span>
                  <span className="font-mono font-semibold text-txt">{data.consumption_th} T/h</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-border">
                  <span className="text-txt-3">Balance</span>
                  <span className={`font-mono font-bold ${data.balance_th >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {data.balance_th >= 0 ? '+' : ''}{data.balance_th} T/h
                  </span>
                </div>
                {data.avg_pressure_bar && (
                  <div className="flex justify-between">
                    <span className="text-txt-3">Pressure</span>
                    <span className={`font-mono ${pressOk ? 'text-green-600' : 'text-red-600'}`}>{data.avg_pressure_bar} bar</span>
                  </div>
                )}
              </div>
            </button>
          )
        })}
      </div>

      {/* Generators */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-xs text-txt-3 mb-0.5">Active sources</div>
            <div className="text-sm font-semibold text-txt">Steam Generators</div>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          {generators.map(g => (
            <div key={g.asset_id} className="flex items-center gap-3 bg-surface border border-border rounded-xl px-4 py-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#fef2f2' }}>
                <Flame size={15} className="text-red-500" />
              </div>
              <div>
                <div className="text-xs font-bold text-txt font-mono">{g.asset_id}</div>
                <div className="text-xs text-red-600 font-semibold">{g.total_flow_th} T/h</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Consumer chart + table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-xs text-txt-3 mb-0.5">By asset</div>
              <div className="text-sm font-semibold text-txt">{activeHeader} Consumers — {totalConsFlow.toFixed(1)} T/h total</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={filteredConsumers} layout="vertical" margin={{ left: 10, right: 10 }}>
              <CartesianGrid horizontal={false} stroke="#f0ede8" />
              <XAxis type="number" tick={{ fontSize: 10, fill: '#9b9b9b' }} axisLine={false} tickLine={false} />
              <YAxis dataKey="asset_id" type="category" tick={{ fontSize: 10, fill: '#6b6b6b', fontFamily: 'monospace' }} width={68} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTip />} />
              <Bar dataKey="total_flow_th" radius={[0, 4, 4, 0]}>
                {filteredConsumers.map((_, i) => (
                  <Cell key={i} fill={color} fillOpacity={0.85 - i * 0.03} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card overflow-hidden p-0">
          <div className="px-5 py-4 border-b border-border">
            <div className="text-xs text-txt-3 mb-0.5">Detailed view</div>
            <div className="text-sm font-semibold text-txt">{activeHeader} Consumer Detail</div>
          </div>
          <div className="overflow-auto max-h-[320px]">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-card border-b border-border">
                <tr className="text-txt-3">
                  <th className="text-left px-5 py-2.5 font-medium">Asset</th>
                  <th className="text-right px-5 py-2.5 font-medium">Flow T/h</th>
                  <th className="text-right px-5 py-2.5 font-medium">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredConsumers.map(c => (
                  <tr key={c.asset_id} className="hover:bg-surface transition-colors">
                    <td className="px-5 py-2.5 font-mono font-semibold text-txt">{c.asset_id}</td>
                    <td className="px-5 py-2.5 text-right font-mono" style={{ color }}>{c.total_flow_th}</td>
                    <td className="px-5 py-2.5 text-right text-txt-3">
                      {totalConsFlow > 0 ? ((c.total_flow_th / totalConsFlow) * 100).toFixed(1) : '0'}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
