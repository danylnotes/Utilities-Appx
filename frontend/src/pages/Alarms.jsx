import React, { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle, Bell, Filter } from 'lucide-react'
import { alarms as alarmsApi } from '../api/client'
import { format } from 'date-fns'

const SEV_ORDER = { critical: 0, high: 1, medium: 2, low: 3 }

export default function Alarms() {
  const [items, setItems] = useState([])
  const [summary, setSummary] = useState({ critical: 0, high: 0, medium: 0, low: 0, total: 0 })
  const [filter, setFilter] = useState('all')
  const [activeOnly, setActiveOnly] = useState(true)

  const load = () => {
    alarmsApi.getAll(activeOnly, filter === 'all' ? null : filter).then(r => {
      setItems(r.data.sort((a, b) => SEV_ORDER[a.severity] - SEV_ORDER[b.severity]))
    }).catch(() => {})
    alarmsApi.getSummary().then(r => setSummary(r.data)).catch(() => {})
  }

  useEffect(load, [filter, activeOnly])

  const handleAck = async (id) => {
    await alarmsApi.acknowledge(id).catch(() => {})
    load()
  }
  const handleResolve = async (id) => {
    await alarmsApi.resolve(id).catch(() => {})
    load()
  }

  const sevColor = { critical: 'text-red-400', high: 'text-orange-400', medium: 'text-yellow-400', low: 'text-green-400' }
  const sevBg = { critical: 'bg-red-950/30 border-red-900/50', high: 'bg-orange-950/30 border-orange-900/50', medium: 'bg-yellow-950/30 border-yellow-900/50', low: 'bg-green-950/30 border-green-900/50' }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Alarms & Red Flags</h1>
        <p className="text-xs text-slate-400 mt-0.5">Live operational anomalies and threshold violations</p>
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-5 gap-3">
        {[
          { key: 'all', label: 'Total', count: summary.total, color: 'text-slate-300' },
          { key: 'critical', label: 'Critical', count: summary.critical, color: 'text-red-400' },
          { key: 'high', label: 'High', count: summary.high, color: 'text-orange-400' },
          { key: 'medium', label: 'Medium', count: summary.medium, color: 'text-yellow-400' },
          { key: 'low', label: 'Low', count: summary.low, color: 'text-green-400' },
        ].map(s => (
          <button
            key={s.key}
            onClick={() => setFilter(s.key)}
            className={`card text-center border transition-all ${filter === s.key ? 'border-blue-700/60' : ''}`}
          >
            <div className={`text-2xl font-bold font-mono ${s.color} ${s.key === 'critical' && s.count > 0 ? 'pulse-alarm' : ''}`}>
              {s.count}
            </div>
            <div className="text-xs text-slate-500 mt-1">{s.label}</div>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
          <input type="checkbox" checked={activeOnly} onChange={e => setActiveOnly(e.target.checked)} className="rounded" />
          Active only
        </label>
        <button onClick={load} className="btn-secondary text-xs py-1 px-3">Refresh</button>
      </div>

      {/* Alarm list */}
      <div className="space-y-2">
        {items.length === 0 ? (
          <div className="card text-center py-10">
            <CheckCircle size={32} className="text-green-400 mx-auto mb-2" />
            <p className="text-sm text-slate-300">No alarms match the current filter.</p>
            <p className="text-xs text-slate-500">System operating within normal parameters.</p>
          </div>
        ) : items.map(a => (
          <div key={a.id} className={`card border ${sevBg[a.severity]}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <AlertTriangle size={16} className={`${sevColor[a.severity]} flex-shrink-0 mt-0.5 ${a.severity === 'critical' ? 'pulse-alarm' : ''}`} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-slate-200">{a.title}</span>
                    <span className={`badge-${a.severity}`}>{a.severity}</span>
                    {a.steam_header && (
                      <span className="text-xs font-mono text-slate-500">{a.steam_header}</span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-xs text-slate-500">
                    <span className="font-mono">{a.asset_id}</span>
                    {a.actual_value != null && (
                      <span>
                        {a.parameter}: <span className="text-slate-300 font-mono">{a.actual_value} {a.unit}</span>
                        {' '}/ Limit: <span className="font-mono">{a.threshold_value} {a.unit}</span>
                      </span>
                    )}
                    <span>{format(new Date(a.created_at), 'dd MMM HH:mm')}</span>
                  </div>
                  {a.recommended_action && (
                    <div className="mt-1.5 text-xs text-slate-400 bg-ems-muted/30 rounded px-2 py-1">
                      ➤ {a.recommended_action}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2 flex-shrink-0">
                {!a.acknowledged_at && (
                  <button onClick={() => handleAck(a.id)} className="text-xs btn-secondary py-1 px-2">Ack</button>
                )}
                <button onClick={() => handleResolve(a.id)} className="text-xs text-green-400 hover:text-green-300 py-1 px-2 border border-green-800/40 rounded transition-colors">
                  Resolve
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
