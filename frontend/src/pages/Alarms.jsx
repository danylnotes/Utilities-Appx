import React, { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, Bell, RefreshCw, ChevronRight } from 'lucide-react'
import { alarms as alarmsApi } from '../api/client'
import { format } from 'date-fns'

const SEV_ORDER = { critical: 0, high: 1, medium: 2, low: 3 }
const SEV_STYLE = {
  critical: { dot: 'bg-red-500', badge: 'bg-red-50 text-red-700 border-red-200', row: 'border-red-100', label: 'Critical' },
  high:     { dot: 'bg-orange-500', badge: 'bg-orange-50 text-orange-700 border-orange-200', row: 'border-orange-100', label: 'High' },
  medium:   { dot: 'bg-amber-400', badge: 'bg-amber-50 text-amber-700 border-amber-200', row: 'border-amber-100', label: 'Medium' },
  low:      { dot: 'bg-green-500', badge: 'bg-green-50 text-green-700 border-green-200', row: 'border-border', label: 'Low' },
}

export default function Alarms() {
  const [items, setItems] = useState([])
  const [summary, setSummary] = useState({ critical: 0, high: 0, medium: 0, low: 0, total: 0 })
  const [filter, setFilter] = useState('all')
  const [activeOnly, setActiveOnly] = useState(true)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    await Promise.all([
      alarmsApi.getAll(activeOnly, filter === 'all' ? null : filter)
        .then(r => setItems(r.data.sort((a, b) => SEV_ORDER[a.severity] - SEV_ORDER[b.severity]))),
      alarmsApi.getSummary().then(r => setSummary(r.data)),
    ]).catch(() => {})
    setLoading(false)
  }

  useEffect(() => { load() }, [filter, activeOnly])

  const handleAck = async (id) => { await alarmsApi.acknowledge(id).catch(() => {}); load() }
  const handleResolve = async (id) => { await alarmsApi.resolve(id).catch(() => {}); load() }

  const filters = [
    { key: 'all',      label: 'Total',    count: summary.total,    color: 'text-txt' },
    { key: 'critical', label: 'Critical', count: summary.critical, color: 'text-red-600' },
    { key: 'high',     label: 'High',     count: summary.high,     color: 'text-orange-600' },
    { key: 'medium',   label: 'Medium',   count: summary.medium,   color: 'text-amber-600' },
    { key: 'low',      label: 'Low',      count: summary.low,      color: 'text-green-600' },
  ]

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs text-txt-3 mb-0.5">Live operational anomalies</div>
          <h1 className="text-2xl font-bold text-txt">Alarms & Red Flags</h1>
        </div>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm text-txt-2 cursor-pointer select-none">
            <input
              type="checkbox" checked={activeOnly}
              onChange={e => setActiveOnly(e.target.checked)}
              className="rounded border-border text-accent"
            />
            Active only
          </label>
          <button onClick={load} className="btn-ghost flex items-center gap-1.5 h-8 px-3 text-xs">
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Summary tiles */}
      <div className="grid grid-cols-5 gap-3">
        {filters.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`card text-center transition-all hover:shadow-card-hover ${filter === f.key ? 'ring-2 ring-accent' : ''}`}
          >
            <div className={`text-2xl font-bold ${f.color} ${f.key === 'critical' && f.count > 0 ? 'pulse-alarm' : ''}`}>
              {f.count}
            </div>
            <div className="text-xs text-txt-3 mt-1">{f.label}</div>
          </button>
        ))}
      </div>

      {/* Alarm list */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mb-3">
              <CheckCircle2 size={26} className="text-green-500" />
            </div>
            <div className="font-semibold text-txt">All clear</div>
            <div className="text-sm text-txt-3 mt-1">No alarms match the current filter.</div>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {items.map(a => {
              const s = SEV_STYLE[a.severity] || SEV_STYLE.low
              return (
                <div key={a.id} className={`flex items-start gap-4 px-5 py-4 hover:bg-surface transition-colors`}>
                  <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${s.dot} ${a.severity === 'critical' ? 'pulse-alarm' : ''}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-sm font-semibold text-txt">{a.title}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${s.badge}`}>{s.label}</span>
                      {a.steam_header && (
                        <span className="text-[10px] text-txt-3 font-mono bg-surface border border-border px-1.5 py-0.5 rounded">{a.steam_header}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-txt-3 flex-wrap">
                      <span className="font-mono font-medium">{a.asset_id}</span>
                      {a.actual_value != null && (
                        <span>{a.parameter}: <span className="text-txt font-medium font-mono">{a.actual_value} {a.unit}</span> / limit {a.threshold_value}</span>
                      )}
                      <span>{format(new Date(a.created_at), 'dd MMM HH:mm')}</span>
                    </div>
                    {a.recommended_action && (
                      <div className="mt-2 text-xs text-txt-2 bg-surface border border-border rounded-lg px-3 py-1.5">
                        <span className="text-accent font-medium">→ </span>{a.recommended_action}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 mt-0.5">
                    {!a.acknowledged_at && (
                      <button onClick={() => handleAck(a.id)} className="text-xs btn-ghost h-7 px-3">Ack</button>
                    )}
                    <button onClick={() => handleResolve(a.id)} className="text-xs text-green-600 hover:text-green-700 font-medium flex items-center gap-1 hover:bg-green-50 px-3 h-7 rounded-lg transition-colors">
                      Resolve <ChevronRight size={12} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
