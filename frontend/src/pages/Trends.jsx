import React, { useEffect, useState } from 'react'
import { TrendingUp, Calendar } from 'lucide-react'
import { trends } from '../api/client'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'
import { format } from 'date-fns'

const PERIODS = [
  { key: '12h', label: '12 Hours' },
  { key: '1d',  label: '1 Day' },
  { key: '7d',  label: '7 Days' },
  { key: '30d', label: '30 Days' },
  { key: '1y',  label: '1 Year' },
]
const HEADERS = ['HPS', 'MPS', 'LPS', 'T56']
const HDR_COLORS = { HPS: '#ef4444', MPS: '#f97316', LPS: '#22c55e', T56: '#a3e635' }

export default function Trends() {
  const [period, setPeriod] = useState('7d')
  const [steamData, setSteamData] = useState([])
  const [powerData, setPowerData] = useState([])
  const [consData, setConsData] = useState([])
  const [activeTab, setActiveTab] = useState('steam')
  const [param, setParam] = useState('flow_th')

  useEffect(() => {
    trends.getSteam({ period, parameter: param }).then(r => setSteamData(r.data)).catch(() => {})
    trends.getPower({ period }).then(r => setPowerData(r.data)).catch(() => {})
    trends.getConsumption({ period }).then(r => setConsData(r.data)).catch(() => {})
  }, [period, param])

  // Group steam data by header for multi-line chart
  const steamByHeader = HEADERS.reduce((acc, h) => {
    acc[h] = steamData.filter(d => d.steam_header === h)
    return acc
  }, {})

  // Sample down for readability
  const downsample = (arr, maxPoints = 200) => {
    if (arr.length <= maxPoints) return arr
    const step = Math.ceil(arr.length / maxPoints)
    return arr.filter((_, i) => i % step === 0)
  }

  const hpsData = downsample(steamByHeader.HPS)

  const formatTs = (ts) => {
    try {
      const d = new Date(ts)
      if (period === '12h' || period === '1d') return format(d, 'HH:mm')
      return format(d, 'dd MMM')
    } catch { return ts }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Trends & Historical Analysis</h1>
        <p className="text-xs text-slate-400 mt-0.5">Time-series data at 12-hour intervals through daily, monthly, and yearly views</p>
      </div>

      {/* Period selector */}
      <div className="flex gap-2 flex-wrap">
        {PERIODS.map(p => (
          <button
            key={p.key}
            onClick={() => setPeriod(p.key)}
            className={`px-3 py-1.5 text-xs rounded-lg border font-medium transition-all ${
              period === p.key
                ? 'bg-blue-600/20 border-blue-700/60 text-blue-400'
                : 'border-ems-border text-slate-400 hover:text-slate-200'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Tab selector */}
      <div className="flex gap-1 p-1 bg-ems-muted/40 rounded-lg w-fit">
        {[['steam', 'Steam'], ['power', 'Power'], ['consumption', 'Consumption']].map(([k, l]) => (
          <button
            key={k}
            onClick={() => setActiveTab(k)}
            className={`px-4 py-1.5 text-xs rounded-md font-medium transition-all ${
              activeTab === k ? 'bg-ems-card text-slate-100 shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >{l}</button>
        ))}
      </div>

      {activeTab === 'steam' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <label className="text-xs text-slate-400">Parameter:</label>
            {[['flow_th', 'Flow (T/h)'], ['pressure_bar', 'Pressure (bar)'], ['temperature_c', 'Temperature (°C)']].map(([k, l]) => (
              <button
                key={k}
                onClick={() => setParam(k)}
                className={`text-xs px-2 py-1 rounded border ${param === k ? 'border-blue-700/60 text-blue-400 bg-blue-900/20' : 'border-ems-border text-slate-500'}`}
              >{l}</button>
            ))}
          </div>

          <div className="card">
            <h3 className="text-sm font-semibold text-slate-300 mb-3">HPS Steam {param === 'flow_th' ? 'Flow' : param === 'pressure_bar' ? 'Pressure' : 'Temperature'} Trend</h3>
            {hpsData.length === 0 ? (
              <div className="text-center py-10 text-slate-500 text-sm">No data for selected period</div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={hpsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="timestamp" tickFormatter={formatTs} tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: '#111827', border: '1px solid #1f2937', borderRadius: 8, fontSize: 11 }}
                    labelFormatter={formatTs}
                  />
                  <Line type="monotone" dataKey="value" stroke="#ef4444" strokeWidth={1.5} dot={false} name={`HPS ${param}`} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* All headers overlay */}
          <div className="card">
            <h3 className="text-sm font-semibold text-slate-300 mb-3">All Headers — Flow Trend</h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="timestamp" tickFormatter={formatTs} tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#111827', border: '1px solid #1f2937', borderRadius: 8, fontSize: 11 }} labelFormatter={formatTs} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                {HEADERS.map(h => (
                  <Line
                    key={h}
                    data={downsample(steamByHeader[h])}
                    type="monotone"
                    dataKey="value"
                    stroke={HDR_COLORS[h]}
                    strokeWidth={1.5}
                    dot={false}
                    name={h}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 'power' && (
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Power Generation Trend (MW)</h3>
          {powerData.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-sm">No power data for selected period</div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={downsample(powerData)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="timestamp" tickFormatter={formatTs} tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#111827', border: '1px solid #1f2937', borderRadius: 8, fontSize: 11 }} labelFormatter={formatTs} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="power_mw" stroke="#3b82f6" strokeWidth={1.5} dot={false} name="Power (MW)" />
                <Line type="monotone" dataKey="load_pct" stroke="#8b5cf6" strokeWidth={1.5} dot={false} name="Load %" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      )}

      {activeTab === 'consumption' && (
        <div className="card overflow-x-auto">
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Consumption by Asset — {period}</h3>
          <table className="w-full text-xs">
            <thead>
              <tr className="text-slate-500 border-b border-ems-border">
                <th className="text-left pb-2">Asset</th>
                <th className="text-left pb-2">Header</th>
                <th className="text-right pb-2">Total Flow (T/h)</th>
              </tr>
            </thead>
            <tbody>
              {consData.sort((a, b) => b.total_flow_th - a.total_flow_th).map((c, i) => (
                <tr key={i} className="border-b border-ems-border/40 hover:bg-ems-muted/20">
                  <td className="py-1.5 font-mono text-slate-300">{c.asset_id}</td>
                  <td className="py-1.5" style={{ color: HDR_COLORS[c.steam_header] || '#94a3b8' }}>{c.steam_header}</td>
                  <td className="py-1.5 text-right font-mono text-slate-200">{c.total_flow_th}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-slate-600 mt-3">
            Note: Historical trend analysis by month and year available after 30+ days of accumulated data.
          </p>
        </div>
      )}
    </div>
  )
}
