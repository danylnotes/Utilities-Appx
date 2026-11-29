import React, { useEffect, useState } from 'react'
import { FlaskConical, Play, ChevronDown, FileText, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react'
import { simulation } from '../api/client'
import useStore from '../store/useStore'
import { format } from 'date-fns'

const SEV_COLOR = { critical: 'text-red-400 border-red-700/50', high: 'text-orange-400 border-orange-700/50', medium: 'text-yellow-400 border-yellow-700/50', low: 'text-green-400 border-green-700/50' }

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
    setRunning(true); setResult(null)
    try {
      const res = await simulation.run({
        scenario_name: scenarios.find(s => s.key === selected)?.name || selected,
        scenario_type: selected,
        parameters: {},
        designation,
      })
      setResult(res.data)
      simulation.getAll().then(r => setHistory(r.data)).catch(() => {})
    } catch (e) {
      setResult({ error: 'Simulation failed. Please try again.' })
    }
    setRunning(false)
  }

  const displaySim = viewSim || result

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Simulation Workspace</h1>
        <p className="text-xs text-slate-400 mt-0.5">Run scenario-based impact analysis against current operational data</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left panel: controls + history */}
        <div className="space-y-4">
          <div className="card">
            <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
              <FlaskConical size={14} className="text-purple-400" /> Scenario Selection
            </h3>
            <div className="space-y-2 mb-4">
              {scenarios.map(s => (
                <button
                  key={s.key}
                  onClick={() => setSelected(s.key)}
                  className={`w-full text-left p-3 rounded-lg border text-sm transition-all ${
                    selected === s.key
                      ? 'border-purple-700/60 bg-purple-900/15 text-purple-300'
                      : 'border-ems-border text-slate-400 hover:border-slate-600 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{s.name}</span>
                    <span className={`text-xs border px-1.5 py-0.5 rounded ${SEV_COLOR[s.severity] || 'text-slate-500 border-slate-700'}`}>
                      {s.severity}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{s.description}</p>
                </button>
              ))}
            </div>

            <button
              onClick={runSim}
              disabled={!selected || running}
              className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {running ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
              {running ? 'Running Simulation...' : 'Run Simulation'}
            </button>

            {!selected && (
              <p className="text-xs text-slate-600 text-center mt-2">Select a scenario above to begin</p>
            )}
          </div>

          {/* History */}
          <div className="card">
            <h3 className="text-sm font-semibold text-slate-300 mb-3">Recent Simulations</h3>
            <div className="space-y-2">
              {history.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-3">No simulations yet</p>
              ) : history.slice(0, 8).map(s => (
                <button
                  key={s.id}
                  onClick={() => setViewSim(s)}
                  className="w-full text-left p-2 rounded-lg border border-ems-border hover:border-slate-600 transition-all"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-300 truncate">{s.scenario_name}</span>
                    <span className="text-xs text-slate-600 font-mono flex-shrink-0">{format(new Date(s.created_at), 'dd MMM HH:mm')}</span>
                  </div>
                  <span className="text-xs text-slate-500 font-mono">{s.designation}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right panel: report */}
        <div className="lg:col-span-2">
          {!displaySim && !running && (
            <div className="card h-full flex items-center justify-center min-h-64">
              <div className="text-center">
                <FlaskConical size={40} className="text-purple-700/50 mx-auto mb-3" />
                <p className="text-sm text-slate-400">Select a scenario and run to generate an impact analysis report.</p>
                <p className="text-xs text-slate-600 mt-1">Reports include ~500 words and 5 key findings.</p>
              </div>
            </div>
          )}

          {running && (
            <div className="card h-full flex items-center justify-center min-h-64">
              <div className="text-center space-y-3">
                <Loader2 size={32} className="animate-spin text-purple-400 mx-auto" />
                <p className="text-sm text-slate-300">Running simulation against latest dataset...</p>
              </div>
            </div>
          )}

          {displaySim && !running && (
            <div className="space-y-4">
              {displaySim.error ? (
                <div className="card border border-red-900/40">
                  <p className="text-red-400 text-sm">{displaySim.error}</p>
                </div>
              ) : (
                <>
                  {/* Report header */}
                  <div className="card border border-purple-900/40 bg-purple-950/10">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="text-base font-bold text-white flex items-center gap-2">
                          <FileText size={16} className="text-purple-400" />
                          {displaySim.scenario_name}
                        </h2>
                        <div className="text-xs text-slate-500 mt-1 space-x-3 font-mono">
                          <span>By: {displaySim.designation}</span>
                          <span>|</span>
                          <span>Generated: {format(new Date(displaySim.created_at), 'dd MMM yyyy HH:mm')}</span>
                          {displaySim.data_timestamp && (
                            <><span>|</span><span>Data: {format(new Date(displaySim.data_timestamp), 'dd MMM yyyy HH:mm')}</span></>
                          )}
                        </div>
                        {displaySim.dataset_version && (
                          <span className="inline-block mt-1 text-xs font-mono bg-ems-muted/40 border border-ems-border px-2 py-0.5 rounded text-slate-400">
                            Dataset: {displaySim.dataset_version}
                          </span>
                        )}
                      </div>
                      <span className={`badge-${displaySim.impact_summary?.scenario_severity || 'medium'} flex-shrink-0`}>
                        {displaySim.impact_summary?.scenario_severity?.toUpperCase() || 'ANALYSIS'}
                      </span>
                    </div>
                  </div>

                  {/* Impact numbers */}
                  {displaySim.impact_summary && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        { label: 'Steam Δ', val: `${displaySim.impact_summary.steam_delta_th > 0 ? '+' : ''}${displaySim.impact_summary.steam_delta_th} T/h`, color: displaySim.impact_summary.steam_delta_th < 0 ? 'text-red-400' : 'text-green-400' },
                        { label: 'Power Δ', val: `${displaySim.impact_summary.power_delta_mw > 0 ? '+' : ''}${displaySim.impact_summary.power_delta_mw} MW`, color: displaySim.impact_summary.power_delta_mw < 0 ? 'text-red-400' : 'text-green-400' },
                        { label: 'HPS Pressure', val: `${displaySim.impact_summary.hps_pressure_simulated_bar} bar`, color: displaySim.impact_summary.hps_pressure_simulated_bar < 39.0 ? 'text-red-400' : 'text-orange-400' },
                        { label: 'Shortfall', val: `${displaySim.impact_summary.demand_shortfall_th} T/h`, color: displaySim.impact_summary.demand_shortfall_th > 10 ? 'text-red-400' : 'text-green-400' },
                      ].map(item => (
                        <div key={item.label} className="card text-center">
                          <div className={`text-lg font-bold font-mono ${item.color}`}>{item.val}</div>
                          <div className="text-xs text-slate-500 mt-0.5">{item.label}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Key findings */}
                  {displaySim.key_findings?.length > 0 && (
                    <div className="card border border-orange-900/30">
                      <h3 className="text-sm font-semibold text-orange-400 mb-3 flex items-center gap-2">
                        <AlertTriangle size={14} /> 5 Key Findings
                      </h3>
                      <ol className="space-y-2">
                        {displaySim.key_findings.map((f, i) => (
                          <li key={i} className="flex gap-3 text-xs text-slate-300">
                            <span className="text-orange-500 font-bold font-mono flex-shrink-0">{i + 1}.</span>
                            <span>{f}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {/* Full report */}
                  {displaySim.report_text && (
                    <div className="card">
                      <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
                        <FileText size={14} /> Full Impact Report (~500 words)
                      </h3>
                      <pre className="text-xs text-slate-400 whitespace-pre-wrap font-mono leading-relaxed bg-ems-muted/20 p-3 rounded-lg overflow-auto max-h-96">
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
