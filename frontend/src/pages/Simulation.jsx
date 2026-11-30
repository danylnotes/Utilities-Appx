import React, { useEffect, useState } from 'react'
import { FlaskConical, Play, FileText, AlertTriangle, Loader2, ChevronRight, Clock } from 'lucide-react'
import { simulation } from '../api/client'
import useStore from '../store/useStore'
import { format } from 'date-fns'

const SEV_BADGE = {
  critical: 'bg-red-50 text-red-700 border-red-200',
  high:     'bg-orange-50 text-orange-700 border-orange-200',
  medium:   'bg-amber-50 text-amber-700 border-amber-200',
  low:      'bg-green-50 text-green-700 border-green-200',
}

export default function Simulation() {
  const [scenarios, setScenarios] = useState([])
  const [selected, setSelected] = useState('')
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const [viewSim, setViewSim] = useState(null)
  const { designation } = useStore()

  useEffect(() => {
    simulation.getScenarios().then(r => setScenarios(r.data)).catch(() => {})
    simulation.getAll().then(r => setHistory(r.data)).catch(() => {})
  }, [])

  const runSim = async () => {
    if (!selected) return
    setRunning(true); setResult(null); setViewSim(null)
    try {
      const res = await simulation.run({
        scenario_name: scenarios.find(s => s.key === selected)?.name || selected,
        scenario_type: selected,
        parameters: {},
        designation,
      })
      setResult(res.data)
      simulation.getAll().then(r => setHistory(r.data)).catch(() => {})
    } catch {
      setResult({ error: 'Simulation failed. Please try again.' })
    }
    setRunning(false)
  }

  const displaySim = viewSim || result

  return (
    <div className="space-y-5 max-w-7xl">
      <div>
        <div className="text-xs text-txt-3 mb-0.5">Scenario-based impact analysis</div>
        <h1 className="text-2xl font-bold text-txt">Simulation Workspace</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: controls */}
        <div className="space-y-4">
          <div className="card">
            <div className="text-xs text-txt-3 mb-0.5">Choose an event</div>
            <div className="text-sm font-semibold text-txt mb-4">Scenario Selection</div>
            <div className="space-y-2 mb-4">
              {scenarios.map(s => (
                <button
                  key={s.key}
                  onClick={() => setSelected(s.key)}
                  className={`w-full text-left p-3 rounded-xl border transition-all ${
                    selected === s.key
                      ? 'border-accent bg-accent-light'
                      : 'border-border bg-surface hover:border-border-strong hover:bg-card'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className={`text-sm font-semibold ${selected === s.key ? 'text-accent' : 'text-txt'}`}>{s.name}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${SEV_BADGE[s.severity] || SEV_BADGE.medium}`}>
                      {s.severity}
                    </span>
                  </div>
                  <p className="text-xs text-txt-3 leading-snug">{s.description}</p>
                </button>
              ))}
            </div>

            <button
              onClick={runSim}
              disabled={!selected || running}
              className="w-full btn-primary flex items-center justify-center gap-2 py-2.5 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {running ? <Loader2 size={15} className="animate-spin" /> : <Play size={15} />}
              {running ? 'Running…' : 'Run Simulation'}
            </button>
            {!selected && <p className="text-xs text-txt-3 text-center mt-2">Select a scenario above</p>}
          </div>

          {/* History */}
          <div className="card p-0 overflow-hidden">
            <div className="px-5 py-4 border-b border-border">
              <div className="text-sm font-semibold text-txt">Recent Simulations</div>
            </div>
            {history.length === 0 ? (
              <div className="px-5 py-6 text-xs text-txt-3 text-center">No simulations yet</div>
            ) : (
              <div className="divide-y divide-border">
                {history.slice(0, 8).map(s => (
                  <button
                    key={s.id}
                    onClick={() => { setViewSim(s); setResult(null) }}
                    className="w-full text-left px-5 py-3 hover:bg-surface transition-colors flex items-center gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-txt truncate">{s.scenario_name}</div>
                      <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-txt-3">
                        <Clock size={9} />
                        {format(new Date(s.created_at), 'dd MMM HH:mm')} · {s.designation}
                      </div>
                    </div>
                    <ChevronRight size={13} className="text-txt-3 flex-shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: report */}
        <div className="lg:col-span-2">
          {!displaySim && !running && (
            <div className="card flex flex-col items-center justify-center min-h-96 text-center">
              <div className="w-16 h-16 rounded-2xl bg-surface border border-border flex items-center justify-center mb-4">
                <FlaskConical size={28} className="text-txt-3" />
              </div>
              <div className="font-semibold text-txt mb-1">Select and run a scenario</div>
              <p className="text-sm text-txt-3 max-w-xs">Impact analysis reports include ~500 words, 5 key findings, and timestamped dataset version.</p>
            </div>
          )}

          {running && (
            <div className="card flex flex-col items-center justify-center min-h-96 text-center gap-4">
              <div className="w-14 h-14 rounded-full border-2 border-accent/20 border-t-accent animate-spin" />
              <div className="font-semibold text-txt">Running simulation…</div>
              <p className="text-sm text-txt-3">Computing impact against latest operational dataset</p>
            </div>
          )}

          {displaySim && !running && (
            <div className="space-y-4">
              {displaySim.error ? (
                <div className="card border border-red-200 bg-red-50">
                  <p className="text-red-700 text-sm">{displaySim.error}</p>
                </div>
              ) : (
                <>
                  {/* Report header */}
                  <div className="card border-l-4" style={{ borderLeftColor: '#7c3aed' }}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="text-base font-bold text-txt flex items-center gap-2 mb-1">
                          <FileText size={16} className="text-txt-3" />
                          {displaySim.scenario_name}
                        </h2>
                        <div className="flex flex-wrap gap-3 text-xs text-txt-3">
                          <span>By {displaySim.designation}</span>
                          <span>·</span>
                          <span>{format(new Date(displaySim.created_at), 'dd MMM yyyy HH:mm')}</span>
                          {displaySim.dataset_version && (
                            <span className="font-mono bg-surface border border-border px-2 py-0.5 rounded text-txt-2">{displaySim.dataset_version}</span>
                          )}
                        </div>
                      </div>
                      <span className={`text-xs px-3 py-1 rounded-full border font-semibold flex-shrink-0 ${SEV_BADGE[displaySim.impact_summary?.scenario_severity] || SEV_BADGE.medium}`}>
                        {(displaySim.impact_summary?.scenario_severity || 'medium').toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Impact numbers */}
                  {displaySim.impact_summary && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        { label: 'Steam Delta', val: `${displaySim.impact_summary.steam_delta_th > 0 ? '+' : ''}${displaySim.impact_summary.steam_delta_th} T/h`, neg: displaySim.impact_summary.steam_delta_th < 0 },
                        { label: 'Power Delta', val: `${displaySim.impact_summary.power_delta_mw > 0 ? '+' : ''}${displaySim.impact_summary.power_delta_mw} MW`, neg: displaySim.impact_summary.power_delta_mw < 0 },
                        { label: 'HPS Pressure', val: `${displaySim.impact_summary.hps_pressure_simulated_bar} bar`, neg: displaySim.impact_summary.hps_pressure_simulated_bar < 39.0 },
                        { label: 'Shortfall', val: `${displaySim.impact_summary.demand_shortfall_th} T/h`, neg: displaySim.impact_summary.demand_shortfall_th > 10 },
                      ].map(item => (
                        <div key={item.label} className="card text-center">
                          <div className={`text-lg font-bold font-mono ${item.neg ? 'text-red-600' : 'text-green-600'}`}>{item.val}</div>
                          <div className="text-xs text-txt-3 mt-0.5">{item.label}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Key findings */}
                  {displaySim.key_findings?.length > 0 && (
                    <div className="card">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-7 h-7 rounded-lg bg-amber-50 flex items-center justify-center">
                          <AlertTriangle size={14} className="text-amber-600" />
                        </div>
                        <div className="text-sm font-semibold text-txt">5 Key Findings</div>
                      </div>
                      <ol className="space-y-3">
                        {displaySim.key_findings.map((f, i) => (
                          <li key={i} className="flex gap-3">
                            <span className="w-5 h-5 rounded-full bg-accent-light text-accent text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                            <span className="text-sm text-txt-2 leading-relaxed">{f}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {/* Full report */}
                  {displaySim.report_text && (
                    <div className="card">
                      <div className="flex items-center gap-2 mb-4">
                        <FileText size={14} className="text-txt-3" />
                        <div className="text-sm font-semibold text-txt">Full Impact Report</div>
                        <span className="text-xs text-txt-3 ml-auto">~500 words</span>
                      </div>
                      <pre className="text-xs text-txt-2 whitespace-pre-wrap font-mono leading-relaxed bg-surface border border-border p-4 rounded-xl overflow-auto max-h-96">
                        {displaySim.report_text}
                      </pre>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
