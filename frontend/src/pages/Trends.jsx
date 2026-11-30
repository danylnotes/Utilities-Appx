import React, { useEffect, useState } from 'react'
import { trends } from '../api/client'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'
import { format } from 'date-fns'

const PERIODS = [
  { key: '12h', label: '12h' },
  { key: '1d',  label: '1D' },
  { key: '7d',  label: '7D' },
  { key: '30d', label: '30D' },
  { key: '1y',  label: '1Y' },
]
const HEADERS = ['HPS', 'MPS', 'LPS', 'T56']
const HDR_COLORS = { HPS: '#dc2626', MPS: '#ea580c', LPS: '#16a34a', T56: '#7c3aed' }

function ChartTip({ active, payload, label, fmt }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-card border border-border rounded-xl p-3 shadow-dropdown text-xs">
      <div className="font-semibold text-txt mb-1.5">{fmt ? fmt(label) : label}</div>
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.stroke || p.color }} />
          <span className="text-txt-2">{p.name}:</span>
          <span className="font-semibold text-txt">{typeof p.value === 'number' ? p.value.toFixed(2) : p.value}</span>
        </div>
      ))}
    </div>
  )
}

export default function Trends() {
  const [period, setPeriod] = useState('7d')
  const [steamData, setSteamData] = useState([])
  const [powerData, setPowerData] = useState([])
  const [consData, setConsData] = useState([])
  const [activeTab, setActiveTab] = useState(0)
  const [param, setParam] = useState('flow_th')

  useEffect(() => {
    trends.getSteam({ period, parameter: param }).then(r => setSteamData(r.data)).catch(() => {})
    trends.getPower({ period }).then(r => setPowerData(r.data)).catch(() => {})
    trends.getConsumption({ period }).then(r => setConsData(r.data)).catch(() => {})
  }, [period, param])

  const steamByHeader = HEADERS.reduce((acc, h) => {
    const raw = steamData.filter(d => d.steam_header === h)
    const step = Math.ceil(raw.length / 150)
    acc[h] = raw.filter((_, i) => i % Math.max(1, step) === 0)
    return acc
  }, {})

  const downsample = (arr, n = 150) => {
    const step = Math.ceil(arr.length / n)
    return arr.filter((_, i) => i % Math.max(1, step) === 0)
  }

  const formatTs = ts => {
    try {
      const d = new Date(ts)
      return period === '12h' || period === '1d' ? format(d, 'HH:mm') : format(d, 'dd MMM')
    } catch { return ts }
  }

  const tabLabels = ['Steam', 'Power', 'Consumption']
  const paramLabels = { flow_th: 'Flow (T/h)', pressure_bar: 'Pressure (bar)', temperature_c: 'Temperature (°C)' }

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <div className="text-xs text-txt-3 mb-0.5">Historical time-series</div>
          <h1 className="text-2xl font-bold text-txt">Trends & Analysis</h1>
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

      {/* Tab switcher */}
      <div className="flex gap-1 p-1 bg-card border border-border rounded-full w-fit">
        {tabLabels.map((l, i) => (
          <button
            key={l}
            onClick={() => setActiveTab(i)}
            className={`px-5 py-1.5 rounded-full text-sm font-medium transition-colors ${activeTab === i ? 'bg-txt text-white' : 'text-txt-2 hover:text-txt'}`}
          >{l}</button>
        ))}
      </div>

      {activeTab === 0 && (
        <div className="space-y-4">
          {/* Param selector */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-txt-3">Parameter:</span>
            {Object.entries(paramLabels).map(([k, l]) => (
              <button
                key={k}
                onClick={() => setParam(k)}
                className={`text-xs px-3 py-1 rounded-full border font-medium transition-colors ${param === k ? 'bg-accent text-white border-accent' : 'border-border text-txt-2 hover:border-border-strong bg-card'}`}
              >{l}</button>
            ))}
          </div>

          {/* HPS chart */}
          <div className="card">
            <div className="mb-4">
              <div className="text-xs text-txt-3 mb-0.5">High pressure steam header</div>
              <div className="text-sm font-semibold text-txt">HPS — {paramLabels[param]}</div>
            </div>
            {steamByHeader.HPS.length === 0 ? (
              <div className="text-center py-10 text-txt-3 text-sm">No data for selected period</div>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={steamByHeader.HPS}>
                  <CartesianGrid vertical={false} stroke="#f0ede8" />
                  <XAxis dataKey="timestamp" tickFormatter={formatTs} tick={{ fontSize: 10, fill: '#9b9b9b' }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                  <YAxis tick={{ fontSize: 10, fill: '#9b9b9b' }} axisLine={false} tickLine={false} width={40} />
                  <Tooltip content={<ChartTip fmt={formatTs} />} />
                  <Line type="monotone" dataKey="value" stroke={HDR_COLORS.HPS} strokeWidth={1.5} dot={false} name="HPS" />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* All headers */}
          <div className="card">
            <div className="mb-4">
              <div className="text-xs text-txt-3 mb-0.5">Comparative view</div>
              <div className="text-sm font-semibold text-txt">All Headers — Flow Trend</div>
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart>
                <CartesianGrid vertical={false} stroke="#f0ede8" />
                <XAxis dataKey="timestamp" tickFormatter={formatTs} tick={{ fontSize: 10, fill: '#9b9b9b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#9b9b9b' }} axisLine={false} tickLine={false} width={40} />
                <Tooltip content={<ChartTip fmt={formatTs} />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#6b6b6b' }} />
                {HEADERS.map(h => (
                  <Line key={h} data={steamByHeader[h]} type="monotone" dataKey="value" stroke={HDR_COLORS[h]} strokeWidth={1.5} dot={false} name={h} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 1 && (
        <div className="card">
          <div className="mb-4">
            <div className="text-xs text-txt-3 mb-0.5">Generation over time</div>
            <div className="text-sm font-semibold text-txt">Power Trend</div>
          </div>
          {powerData.length === 0 ? (
            <div className="text-center py-10 text-txt-3 text-sm">No power data for selected period</div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={downsample(powerData)}>
                <CartesianGrid vertical={false} stroke="#f0ede8" />
                <XAxis dataKey="timestamp" tickFormatter={formatTs} tick={{ fontSize: 10, fill: '#9b9b9b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#9b9b9b' }} axisLine={false} tickLine={false} width={40} />
                <Tooltip content={<ChartTip fmt={formatTs} />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#6b6b6b' }} />
                <Line type="monotone" dataKey="power_mw" stroke="#2563eb" strokeWidth={1.5} dot={false} name="Power (MW)" />
                <Line type="monotone" dataKey="load_pct" stroke="#7c3aed" strokeWidth={1.5} dot={false} name="Load %" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      )}

      {activeTab === 2 && (
        <div className="card overflow-hidden p-0">
          <div className="px-5 py-4 border-b border-border">
            <div className="text-xs text-txt-3 mb-0.5">By asset</div>
            <div className="text-sm font-semibold text-txt">Consumption — {period}</div>
          </div>
          <div className="overflow-auto max-h-[400px]">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-card border-b border-border">
                <tr className="text-txt-3">
                  <th className="text-left px-5 py-2.5 font-medium">Asset</th>
                  <th className="text-left px-5 py-2.5 font-medium">Header</th>
                  <th className="text-right px-5 py-2.5 font-medium">Total Flow (T/h)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {consData.sort((a, b) => b.total_flow_th - a.total_flow_th).map((c, i) => (
                  <tr key={i} className="hover:bg-surface transition-colors">
                    <td className="px-5 py-2.5 font-mono font-semibold text-txt">{c.asset_id}</td>
                    <td className="px-5 py-2.5">
                      <span className="text-xs px-2 py-0.5 rounded-full border font-semibold" style={{ color: HDR_COLORS[c.steam_header], borderColor: HDR_COLORS[c.steam_header] + '40', background: HDR_COLORS[c.steam_header] + '10' }}>
                        {c.steam_header}
                      </span>
                    </td>
                    <td className="px-5 py-2.5 text-right font-mono text-txt">{c.total_flow_th}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
