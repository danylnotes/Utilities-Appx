import React, { useEffect, useState } from 'react'
import { Share2, RefreshCw, AlertTriangle } from 'lucide-react'
import { network } from '../api/client'
import NetworkDiagram from '../components/Network/NetworkDiagram'

export default function NetworkView() {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [lastRefresh, setLastRefresh] = useState(new Date())

  const load = async () => {
    setLoading(true)
    try {
      const res = await network.getStatus()
      setStatus(res.data)
    } catch (e) {}
    setLoading(false)
    setLastRefresh(new Date())
  }

  useEffect(() => { load() }, [])

  const alarmedNodes = status?.nodes?.filter(n => n.alarm_count > 0) || []

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Utility Network Diagram</h1>
          <p className="text-xs text-slate-400 mt-0.5">Live steam distribution network — click any node for details</p>
        </div>
        <div className="flex items-center gap-3">
          {status?.total_alarms > 0 && (
            <span className="flex items-center gap-1.5 text-xs text-orange-400 bg-orange-900/20 border border-orange-800/30 px-2 py-1 rounded-lg">
              <AlertTriangle size={12} />
              {status.total_alarms} alarm{status.total_alarms > 1 ? 's' : ''} active
            </span>
          )}
          <button onClick={load} className="btn-secondary flex items-center gap-2 text-xs py-1.5">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Legend + alarmed nodes */}
      {alarmedNodes.length > 0 && (
        <div className="card border border-red-900/40 bg-red-950/10">
          <h3 className="text-xs font-semibold text-red-400 mb-2 flex items-center gap-1.5">
            <AlertTriangle size={12} /> Nodes with Active Alarms
          </h3>
          <div className="flex flex-wrap gap-2">
            {alarmedNodes.map(n => (
              <span key={n.asset_id} className="text-xs font-mono bg-red-900/30 border border-red-700/40 text-red-300 px-2 py-0.5 rounded">
                {n.asset_id} ({n.alarm_count})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Main diagram */}
      <div className="card overflow-hidden">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Steam network — HPS → MPS → LPS → T56 | Refreshed: {lastRefresh.toLocaleTimeString()}
          </span>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500 inline-block" /> Generators</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block" /> HPS</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500 inline-block" /> MPS</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 inline-block" /> LPS</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-lime-500 inline-block" /> T56</span>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16 text-slate-400 text-sm">Loading network...</div>
        ) : (
          <NetworkDiagram networkStatus={status} />
        )}
      </div>

      {/* Node status table */}
      <div className="card overflow-x-auto">
        <h3 className="text-sm font-semibold text-slate-300 mb-3">Asset Status Summary</h3>
        <table className="w-full text-xs">
          <thead>
            <tr className="text-slate-500 border-b border-ems-border">
              <th className="text-left pb-2">Asset</th>
              <th className="text-left pb-2">Type</th>
              <th className="text-left pb-2">Header</th>
              <th className="text-right pb-2">Flow (T/h)</th>
              <th className="text-right pb-2">Pressure (bar)</th>
              <th className="text-right pb-2">Alarms</th>
              <th className="text-right pb-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {(status?.nodes || []).slice(0, 20).map(n => (
              <tr key={n.asset_id} className="border-b border-ems-border/50 hover:bg-ems-muted/20">
                <td className="py-1.5 font-mono text-slate-300">{n.asset_id}</td>
                <td className="py-1.5 text-slate-500 capitalize">{n.asset_type}</td>
                <td className="py-1.5">
                  <span className="font-mono text-xs" style={{ color: { HPS: '#ef4444', MPS: '#f97316', LPS: '#22c55e', T56: '#a3e635' }[n.steam_header] }}>
                    {n.steam_header || '—'}
                  </span>
                </td>
                <td className="py-1.5 text-right font-mono text-slate-300">{n.current_flow_th ?? '—'}</td>
                <td className="py-1.5 text-right font-mono text-slate-400">{n.current_pressure_bar ?? '—'}</td>
                <td className="py-1.5 text-right">
                  {n.alarm_count > 0 ? (
                    <span className={`badge-${n.alarm_severity}`}>{n.alarm_count}</span>
                  ) : <span className="text-slate-600">—</span>}
                </td>
                <td className="py-1.5 text-right">
                  <span className={`font-mono ${n.is_operational ? 'text-green-400' : 'text-red-400'}`}>
                    {n.is_operational ? '● Online' : '● Offline'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
