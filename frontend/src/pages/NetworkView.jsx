import React, { useEffect, useState } from 'react'
import { RefreshCw, AlertTriangle, Share2 } from 'lucide-react'
import { network } from '../api/client'
import NetworkDiagram from '../components/Network/NetworkDiagram'
import { format } from 'date-fns'

const HDR_COLORS = { HPS: '#dc2626', MPS: '#ea580c', LPS: '#16a34a', T56: '#7c3aed' }

export default function NetworkView() {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [lastRefresh, setLastRefresh] = useState(new Date())

  const load = async () => {
    setLoading(true)
    try {
      const res = await network.getStatus()
      setStatus(res.data)
    } catch {}
    setLoading(false)
    setLastRefresh(new Date())
  }

  useEffect(() => { load() }, [])

  const alarmedNodes = status?.nodes?.filter(n => n.alarm_count > 0) || []

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <div className="text-xs text-txt-3 mb-0.5">Live steam distribution — click any node for details</div>
          <h1 className="text-2xl font-bold text-txt">Network Diagram</h1>
        </div>
        <div className="flex items-center gap-2">
          {status?.total_alarms > 0 && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-full">
              <AlertTriangle size={12} />
              {status.total_alarms} alarm{status.total_alarms > 1 ? 's' : ''} active
            </span>
          )}
          <button onClick={load} className="btn-ghost flex items-center gap-1.5 h-8 px-3 text-xs">
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Alarmed nodes banner */}
      {alarmedNodes.length > 0 && (
        <div className="card border border-red-200 bg-red-50">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-lg bg-red-100 flex items-center justify-center">
              <AlertTriangle size={12} className="text-red-600" />
            </div>
            <span className="text-sm font-semibold text-red-700">Nodes with Active Alarms</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {alarmedNodes.map(n => (
              <span key={n.asset_id} className="text-xs font-mono bg-red-100 border border-red-200 text-red-700 px-2 py-0.5 rounded-lg">
                {n.asset_id} <span className="font-bold">({n.alarm_count})</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Main diagram card */}
      <div className="card overflow-hidden p-0">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between flex-wrap gap-3">
          <div className="text-xs text-txt-3">
            HPS → MPS → LPS → T56 &nbsp;·&nbsp; Refreshed: {format(lastRefresh, 'HH:mm:ss')}
          </div>
          <div className="flex items-center gap-4 text-xs text-txt-3">
            {[['Generators', '#2563eb'], ['HPS', HDR_COLORS.HPS], ['MPS', HDR_COLORS.MPS], ['LPS', HDR_COLORS.LPS], ['T56', HDR_COLORS.T56]].map(([label, color]) => (
              <span key={label} className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ background: color }} />
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="p-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="w-9 h-9 rounded-full border-2 border-accent/20 border-t-accent animate-spin" />
              <div className="text-sm text-txt-3">Loading network…</div>
            </div>
          ) : (
            <NetworkDiagram networkStatus={status} />
          )}
        </div>
      </div>

      {/* Asset status table */}
      <div className="card overflow-hidden p-0">
        <div className="px-5 py-4 border-b border-border">
          <div className="text-xs text-txt-3 mb-0.5">Live readings</div>
          <div className="text-sm font-semibold text-txt">Asset Status Summary</div>
        </div>
        <div className="overflow-auto max-h-[400px]">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-card border-b border-border">
              <tr className="text-txt-3">
                <th className="text-left px-5 py-2.5 font-medium">Asset</th>
                <th className="text-left px-5 py-2.5 font-medium">Type</th>
                <th className="text-left px-5 py-2.5 font-medium">Header</th>
                <th className="text-right px-5 py-2.5 font-medium">Flow (T/h)</th>
                <th className="text-right px-5 py-2.5 font-medium">Pressure (bar)</th>
                <th className="text-right px-5 py-2.5 font-medium">Alarms</th>
                <th className="text-right px-5 py-2.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(status?.nodes || []).slice(0, 20).map(n => {
                const hc = HDR_COLORS[n.steam_header]
                return (
                  <tr key={n.asset_id} className="hover:bg-surface transition-colors">
                    <td className="px-5 py-2.5 font-mono font-semibold text-txt">{n.asset_id}</td>
                    <td className="px-5 py-2.5 text-txt-3 capitalize">{n.asset_type}</td>
                    <td className="px-5 py-2.5">
                      {n.steam_header ? (
                        <span className="text-xs px-2 py-0.5 rounded-full border font-semibold" style={{ color: hc, borderColor: hc + '40', background: hc + '10' }}>
                          {n.steam_header}
                        </span>
                      ) : <span className="text-txt-3">—</span>}
                    </td>
                    <td className="px-5 py-2.5 text-right font-mono text-txt">{n.current_flow_th ?? '—'}</td>
                    <td className="px-5 py-2.5 text-right font-mono text-txt-2">{n.current_pressure_bar ?? '—'}</td>
                    <td className="px-5 py-2.5 text-right">
                      {n.alarm_count > 0 ? (
                        <span className="badge-critical">{n.alarm_count}</span>
                      ) : <span className="text-txt-3">—</span>}
                    </td>
                    <td className="px-5 py-2.5 text-right">
                      <span className={`text-xs font-semibold ${n.is_operational ? 'text-green-600' : 'text-red-600'}`}>
                        ● {n.is_operational ? 'Online' : 'Offline'}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
