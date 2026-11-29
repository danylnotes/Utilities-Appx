import React, { useEffect, useState } from 'react'
import { Flame, ArrowDown } from 'lucide-react'
import { steam } from '../api/client'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const HEADER_COLORS = { HPS: '#ef4444', MPS: '#f97316', LPS: '#22c55e', T56: '#a3e635' }
const HEADER_LIMITS = {
  HPS: { min: 38.0, max: 42.0 },
  MPS: { min: 15.0, max: 18.0 },
  LPS: { min: 3.5, max: 5.0 },
  T56: { min: 1.5, max: 2.5 },
}

export default function SteamManagement() {
  const [balance, setBalance] = useState({})
  const [consumers, setConsumers] = useState([])
  const [generators, setGenerators] = useState([])
  const [activeHeader, setActiveHeader] = useState('HPS')

  useEffect(() => {
    steam.getBalance().then(r => setBalance(r.data)).catch(() => {})
    steam.getConsumers(activeHeader).then(r => setConsumers(r.data)).catch(() => {})
    steam.getGenerators().then(r => setGenerators(r.data)).catch(() => {})
  }, [activeHeader])

  const headers = Object.entries(balance)
  const filteredConsumers = consumers.filter(c => c.steam_header === activeHeader).sort((a, b) => b.total_flow_th - a.total_flow_th)
  const totalConsFlow = filteredConsumers.reduce((s, c) => s + c.total_flow_th, 0)

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Steam Management</h1>
        <p className="text-xs text-slate-400 mt-0.5">Generation, distribution, and consumption across all steam headers</p>
      </div>

      {/* Header selector */}
      <div className="flex gap-2">
        {['HPS', 'MPS', 'LPS', 'T56'].map(h => (
          <button
            key={h}
            onClick={() => setActiveHeader(h)}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
              activeHeader === h
                ? 'border-opacity-100 text-white'
                : 'border-ems-border text-slate-400 hover:text-slate-200'
            }`}
            style={activeHeader === h ? { borderColor: HEADER_COLORS[h], background: HEADER_COLORS[h] + '20', color: HEADER_COLORS[h] } : {}}
          >
            {h}
          </button>
        ))}
      </div>

      {/* Header balance cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {headers.map(([header, data]) => {
          const color = HEADER_COLORS[header]
          const limits = HEADER_LIMITS[header]
          const pressOk = data.avg_pressure_bar == null || (data.avg_pressure_bar >= limits.min && data.avg_pressure_bar <= limits.max)
          return (
            <div
              key={header}
              className="card cursor-pointer border transition-all"
              style={{ borderColor: activeHeader === header ? color : '#1f2937' }}
              onClick={() => setActiveHeader(header)}
            >
              <div className="text-xs font-bold mb-2" style={{ color }}>{header} Header</div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Generation</span>
                  <span className="font-mono text-slate-200">{data.generation_th} T/h</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Consumption</span>
                  <span className="font-mono text-slate-200">{data.consumption_th} T/h</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Balance</span>
                  <span className={`font-mono font-bold ${data.balance_th >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {data.balance_th > 0 ? '+' : ''}{data.balance_th} T/h
                  </span>
                </div>
                {data.avg_pressure_bar && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Pressure</span>
                    <span className={`font-mono ${pressOk ? 'text-green-400' : 'text-red-400'}`}>
                      {data.avg_pressure_bar} bar
                    </span>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Generators */}
      <div className="card">
        <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
          <Flame size={14} className="text-red-400" /> Steam Generators
        </h3>
        <div className="flex flex-wrap gap-3">
          {generators.map(g => (
            <div key={g.asset_id} className="bg-ems-muted/30 border border-ems-border rounded-lg px-4 py-2 text-xs">
              <div className="font-bold text-slate-200 font-mono">{g.asset_id}</div>
              <div className="text-red-400 font-mono">{g.total_flow_th} T/h</div>
            </div>
          ))}
        </div>
      </div>

      {/* Consumer chart */}
      <div className="card">
        <h3 className="text-sm font-semibold text-slate-300 mb-3">
          {activeHeader} Consumers — Total: {totalConsFlow.toFixed(1)} T/h
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={filteredConsumers} layout="vertical" margin={{ left: 20 }}>
            <XAxis type="number" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis dataKey="asset_id" type="category" tick={{ fontSize: 10, fill: '#94a3b8' }} width={70} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: '#111827', border: '1px solid #1f2937', borderRadius: 8, fontSize: 11 }}
              formatter={(v) => [`${v} T/h`, 'Flow']}
            />
            <Bar dataKey="total_flow_th" radius={[0, 4, 4, 0]}>
              {filteredConsumers.map((_, i) => (
                <Cell key={i} fill={HEADER_COLORS[activeHeader]} fillOpacity={0.7 - i * 0.02} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Consumer table */}
      <div className="card overflow-x-auto">
        <h3 className="text-sm font-semibold text-slate-300 mb-3">Consumer Detail — {activeHeader}</h3>
        <table className="w-full text-xs">
          <thead>
            <tr className="text-slate-500 border-b border-ems-border">
              <th className="text-left pb-2 font-medium">Asset</th>
              <th className="text-right pb-2 font-medium">Flow (T/h)</th>
              <th className="text-right pb-2 font-medium">Pressure (bar)</th>
              <th className="text-right pb-2 font-medium">Share %</th>
            </tr>
          </thead>
          <tbody>
            {filteredConsumers.map(c => (
              <tr key={c.asset_id} className="border-b border-ems-border/50 hover:bg-ems-muted/20">
                <td className="py-2 font-mono text-slate-300">{c.asset_id}</td>
                <td className="py-2 text-right font-mono" style={{ color: HEADER_COLORS[activeHeader] }}>{c.total_flow_th}</td>
                <td className="py-2 text-right font-mono text-slate-400">{c.avg_pressure_bar ?? '—'}</td>
                <td className="py-2 text-right font-mono text-slate-500">
                  {totalConsFlow > 0 ? ((c.total_flow_th / totalConsFlow) * 100).toFixed(1) : '0.0'}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
