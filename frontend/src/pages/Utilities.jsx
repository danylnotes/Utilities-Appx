import React, { useState } from 'react'
import { Wind, Flame, Droplets, Gauge } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid, LineChart, Line } from 'recharts'

const TABS = [
  { key: 'nitrogen',  label: 'Nitrogen',   icon: Wind,     color: '#2563eb', unit: 'Nm³/h' },
  { key: 'fuel_gas',  label: 'Fuel Gas',   icon: Flame,    color: '#ea580c', unit: 'MMSCFD' },
  { key: 'fuel_oil',  label: 'Fuel Oil',   icon: Droplets, color: '#7c3aed', unit: 'T/h' },
  { key: 'air',       label: 'Instr. Air', icon: Gauge,    color: '#0d9488', unit: 'Nm³/h' },
]

// Demo data for each utility
const DEMO = {
  nitrogen: {
    kpis: [
      { label: 'Total Supply',    value: '4 820', unit: 'Nm³/h' },
      { label: 'Total Demand',    value: '4 610', unit: 'Nm³/h' },
      { label: 'Balance',         value: '+210',  unit: 'Nm³/h', pos: true },
      { label: 'Header Pressure', value: '6.8',   unit: 'bar' },
    ],
    consumers: [
      { name: '01-CDU',  value: 820 },
      { name: '04-CCR',  value: 740 },
      { name: '33-CW',   value: 610 },
      { name: '41-IPA',  value: 580 },
      { name: '06-DHT',  value: 490 },
      { name: '02-NHT',  value: 440 },
      { name: '16-ARU',  value: 380 },
      { name: '36-SGU',  value: 310 },
      { name: 'SRU',     value: 240 },
    ],
    trend: [
      { t: '00:00', v: 4700 }, { t: '04:00', v: 4750 }, { t: '08:00', v: 4820 },
      { t: '12:00', v: 4800 }, { t: '16:00', v: 4780 }, { t: '20:00', v: 4760 },
    ],
    sources: [
      { name: 'N2 Generator A', capacity: 2500, actual: 2410, status: 'Running' },
      { name: 'N2 Generator B', capacity: 2500, actual: 2410, status: 'Running' },
      { name: 'N2 Backup Cylinder', capacity: 500, actual: 0, status: 'Standby' },
    ],
  },
  fuel_gas: {
    kpis: [
      { label: 'Total Supply',    value: '1.84',  unit: 'MMSCFD' },
      { label: 'Total Demand',    value: '1.79',  unit: 'MMSCFD' },
      { label: 'Balance',         value: '+0.05', unit: 'MMSCFD', pos: true },
      { label: 'Header Pressure', value: '3.5',   unit: 'bar' },
    ],
    consumers: [
      { name: 'Boiler A',  value: 0.42 },
      { name: 'Boiler B',  value: 0.42 },
      { name: 'Boiler C',  value: 0.40 },
      { name: 'HRSG',      value: 0.38 },
      { name: 'GT-01',     value: 0.17 },
    ],
    trend: [
      { t: '00:00', v: 1.80 }, { t: '04:00', v: 1.82 }, { t: '08:00', v: 1.84 },
      { t: '12:00', v: 1.85 }, { t: '16:00', v: 1.83 }, { t: '20:00', v: 1.81 },
    ],
    sources: [
      { name: 'Refinery Off-Gas',  capacity: 1.2,  actual: 1.1,  status: 'Running' },
      { name: 'Pipeline Gas',      capacity: 1.0,  actual: 0.74, status: 'Running' },
    ],
  },
  fuel_oil: {
    kpis: [
      { label: 'Total Supply',  value: '12.4', unit: 'T/h' },
      { label: 'Total Demand',  value: '11.8', unit: 'T/h' },
      { label: 'Balance',       value: '+0.6', unit: 'T/h', pos: true },
      { label: 'Tank Level',    value: '74',   unit: '%' },
    ],
    consumers: [
      { name: 'Boiler A',  value: 3.8 },
      { name: 'Boiler B',  value: 3.8 },
      { name: 'Boiler C',  value: 4.2 },
    ],
    trend: [
      { t: '00:00', v: 11.6 }, { t: '04:00', v: 11.8 }, { t: '08:00', v: 12.0 },
      { t: '12:00', v: 12.4 }, { t: '16:00', v: 12.2 }, { t: '20:00', v: 11.9 },
    ],
    sources: [
      { name: 'HFO Tank T-61A', capacity: 5000, actual: 3700, status: 'In Service', unit: 'm³' },
      { name: 'HFO Tank T-61B', capacity: 5000, actual: 3800, status: 'In Service', unit: 'm³' },
      { name: 'Diesel Tank',    capacity: 500,  actual: 320,  status: 'Standby',    unit: 'm³' },
    ],
  },
  air: {
    kpis: [
      { label: 'IA Supply',       value: '12 400', unit: 'Nm³/h' },
      { label: 'PA Supply',       value: '8 200',  unit: 'Nm³/h' },
      { label: 'IA Dew Point',    value: '-40',    unit: '°C' },
      { label: 'Header Pressure', value: '7.2',    unit: 'bar' },
    ],
    consumers: [
      { name: 'Process Plant 1', value: 3800 },
      { name: 'Process Plant 2', value: 3200 },
      { name: 'Utilities Area',  value: 2600 },
      { name: 'Tankfarm',        value: 1900 },
      { name: 'Offsites',        value: 900 },
    ],
    trend: [
      { t: '00:00', v: 11800 }, { t: '04:00', v: 12000 }, { t: '08:00', v: 12400 },
      { t: '12:00', v: 12600 }, { t: '16:00', v: 12500 }, { t: '20:00', v: 12300 },
    ],
    sources: [
      { name: 'Air Compressor K-01A', capacity: 7000, actual: 6200, status: 'Running' },
      { name: 'Air Compressor K-01B', capacity: 7000, actual: 6200, status: 'Running' },
      { name: 'Air Compressor K-01C', capacity: 7000, actual: 0,    status: 'Standby' },
    ],
  },
}

function ChartTip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-card border border-border rounded-xl p-3 shadow-dropdown text-xs">
      <div className="font-semibold text-txt mb-1">{label}</div>
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.fill || p.stroke }} />
          <span className="text-txt-2">{typeof p.value === 'number' ? p.value.toLocaleString() : p.value}</span>
        </div>
      ))}
    </div>
  )
}

export default function Utilities() {
  const [activeTab, setActiveTab] = useState('nitrogen')
  const tab = TABS.find(t => t.key === activeTab)
  const data = DEMO[activeTab]
  const { color } = tab

  return (
    <div className="space-y-5 max-w-7xl">
      <div>
        <div className="text-xs text-txt-3 mb-0.5">Nitrogen · Fuel Gas · Fuel Oil · Instrument Air</div>
        <h1 className="text-2xl font-bold text-txt">Other Utilities</h1>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-2 flex-wrap">
        {TABS.map(t => {
          const Icon = t.icon
          const active = t.key === activeTab
          return (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-semibold transition-all ${
                active ? 'text-white border-transparent' : 'border-border text-txt-2 bg-card hover:border-border-strong'
              }`}
              style={active ? { background: t.color, borderColor: t.color } : {}}
            >
              <Icon size={14} />
              {t.label}
            </button>
          )
        })}
      </div>

      {/* KPI tiles */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {data.kpis.map(k => (
          <div key={k.label} className="card">
            <div className="text-xs text-txt-3 mb-1">{k.label}</div>
            <div className="text-2xl font-bold font-mono" style={{ color: k.pos === true ? '#16a34a' : k.pos === false ? '#dc2626' : color }}>
              {k.value}
            </div>
            <div className="text-xs text-txt-3">{k.unit}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Consumer bar chart */}
        <div className="card">
          <div className="mb-4">
            <div className="text-xs text-txt-3 mb-0.5">By asset</div>
            <div className="text-sm font-semibold text-txt">{tab.label} Consumers ({tab.unit})</div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data.consumers} layout="vertical" margin={{ left: 10, right: 10 }}>
              <CartesianGrid horizontal={false} stroke="#f0ede8" />
              <XAxis type="number" tick={{ fontSize: 10, fill: '#9b9b9b' }} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 10, fill: '#6b6b6b', fontFamily: 'monospace' }} width={80} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTip />} />
              <Bar dataKey="value" name={tab.unit} radius={[0, 4, 4, 0]}>
                {data.consumers.map((_, i) => (
                  <Cell key={i} fill={color} fillOpacity={0.85 - i * 0.04} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* 24h trend */}
        <div className="card">
          <div className="mb-4">
            <div className="text-xs text-txt-3 mb-0.5">24h history</div>
            <div className="text-sm font-semibold text-txt">{tab.label} Supply Trend</div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={data.trend}>
              <CartesianGrid vertical={false} stroke="#f0ede8" />
              <XAxis dataKey="t" tick={{ fontSize: 10, fill: '#9b9b9b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#9b9b9b' }} axisLine={false} tickLine={false} width={48} />
              <Tooltip content={<ChartTip />} />
              <Line type="monotone" dataKey="v" stroke={color} strokeWidth={2} dot={false} name={tab.unit} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Sources / equipment table */}
      <div className="card overflow-hidden p-0">
        <div className="px-5 py-4 border-b border-border">
          <div className="text-xs text-txt-3 mb-0.5">Supply equipment</div>
          <div className="text-sm font-semibold text-txt">{tab.label} Sources</div>
        </div>
        <table className="w-full text-xs">
          <thead className="bg-surface border-b border-border">
            <tr className="text-txt-3">
              <th className="text-left px-5 py-2.5 font-medium">Equipment</th>
              <th className="text-right px-5 py-2.5 font-medium">Capacity</th>
              <th className="text-right px-5 py-2.5 font-medium">Actual</th>
              <th className="text-right px-5 py-2.5 font-medium">Load</th>
              <th className="text-right px-5 py-2.5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.sources.map(s => {
              const pct = s.capacity > 0 ? Math.round((s.actual / s.capacity) * 100) : 0
              const isRunning = s.status === 'Running' || s.status === 'In Service'
              return (
                <tr key={s.name} className="hover:bg-surface transition-colors">
                  <td className="px-5 py-3 font-mono font-semibold text-txt">{s.name}</td>
                  <td className="px-5 py-3 text-right text-txt-2 font-mono">
                    {typeof s.capacity === 'number' ? s.capacity.toLocaleString() : s.capacity} {s.unit || tab.unit}
                  </td>
                  <td className="px-5 py-3 text-right font-mono font-semibold" style={{ color: isRunning ? color : '#9b9b9b' }}>
                    {typeof s.actual === 'number' ? s.actual.toLocaleString() : s.actual} {s.unit || tab.unit}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-16 h-1.5 bg-surface rounded-full overflow-hidden border border-border">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
                      </div>
                      <span className="font-mono text-txt-2 w-8 text-right">{pct}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                      isRunning
                        ? 'bg-green-50 text-green-700 border-green-200'
                        : 'bg-surface text-txt-3 border-border'
                    }`}>
                      {s.status}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
