import React, { useEffect, useState } from 'react'
import { FlaskConical, Play, FileText, AlertTriangle, Loader2, ChevronRight, Clock } from 'lucide-react'
import useStore from '../store/useStore'
import { format } from 'date-fns'

const SEV_BADGE = {
  critical: 'bg-red-50 text-red-700 border-red-200',
  high:     'bg-orange-50 text-orange-700 border-orange-200',
  medium:   'bg-amber-50 text-amber-700 border-amber-200',
  low:      'bg-green-50 text-green-700 border-green-200',
}

const DEMO_SCENARIOS = [
  {
    key: 'boiler_trip',
    name: 'Boiler Trip',
    severity: 'critical',
    description: 'Simulate sudden trip of one boiler unit and assess impact on HPS header pressure and steam balance.',
  },
  {
    key: 'hps_letdown_failure',
    name: 'HPS Letdown Valve Failure',
    severity: 'high',
    description: 'PRV between HPS and MPS fails closed — model impact on MPS consumers and emergency routing.',
  },
  {
    key: 'power_reduction',
    name: 'Power Demand Reduction',
    severity: 'medium',
    description: 'Planned 20% reduction in power generation and downstream effect on steam turbine extraction.',
  },
  {
    key: 'max_demand',
    name: 'Peak Demand Scenario',
    severity: 'high',
    description: 'All process units running at 110% capacity — assess steam and power system margins.',
  },
  {
    key: 'n2_compressor_trip',
    name: 'N₂ Compressor Trip',
    severity: 'medium',
    description: 'Single nitrogen compressor trips offline — assess header pressure drop and backup response.',
  },
  {
    key: 'fuel_gas_shortage',
    name: 'Fuel Gas Shortage',
    severity: 'high',
    description: 'Pipeline gas supply drops 40% — model impact on boiler firing and steam generation capacity.',
  },
]

const DEMO_RESULTS = {
  boiler_trip: {
    impact_summary: { steam_delta_th: -164.0, power_delta_mw: -18.5, hps_pressure_simulated_bar: 38.1, demand_shortfall_th: 42.0, scenario_severity: 'critical' },
    key_findings: [
      'HPS header pressure drops from 40.5 to 38.1 bar — approaching low-pressure alarm threshold of 38.0 bar.',
      'Steam deficit of 164 T/h forces immediate load shedding on non-critical MPS consumers.',
      'T56 header collapses within 8 minutes without PRV re-routing from LPS.',
      'Power generation falls 18.5 MW as extraction steam to turbine is curtailed.',
      'Recommended action: initiate fast-start of standby boiler within 4 minutes to prevent header collapse.',
    ],
    report_text: `BOILER TRIP IMPACT ASSESSMENT\n\nScenario: Sudden trip of Boiler 36-B-001A (164 T/h capacity)\nTimestamp: Simulated against current operational dataset\n\nEXECUTIVE SUMMARY\nThe loss of Boiler 36-B-001A creates an immediate 164 T/h deficit in the HPS header. This represents approximately 33% of total generation capacity. The HPS header pressure is projected to decline from 40.5 bar to 38.1 bar within 6 minutes, approaching the low-pressure alarm setpoint of 38.0 bar.\n\nIMPACT ANALYSIS\nThe steam balance analysis shows the remaining two boilers (36-B-001B and 36-B-001C) can sustain 328 T/h combined, against a current demand of 450 T/h. The resulting 122 T/h shortfall must be managed through demand-side curtailment.\n\nPRIORITY LOAD SHEDDING SEQUENCE\n1. 33-CW (66.6 T/h) — cooling water pumps can sustain on reduced steam for 15 min\n2. 41-IPA (53.0 T/h) — temporary isolation acceptable\n3. Non-essential MPS consumers — reduce by 30%\n\nRECOVERY PATH\nFast-start the standby HRSG within 4 minutes. Full pressure recovery expected in 22 minutes assuming no secondary trips. Monitor T56 header closely as it has least buffering capacity.`,
  },
  hps_letdown_failure: {
    impact_summary: { steam_delta_th: -18.0, power_delta_mw: -4.0, hps_pressure_simulated_bar: 41.2, demand_shortfall_th: 18.0, scenario_severity: 'high' },
    key_findings: [
      'MPS header pressure rises to 17.8 bar as letdown supply is interrupted — safety valve lift risk.',
      'MPS consumer shortfall of 18 T/h affects 04-CCR (58.5 T/h) most critically.',
      'Emergency rerouting via bypass PRV can partially compensate within 3 minutes.',
      'HPS header pressure climbs to 41.2 bar — within normal range but trending high.',
      'Recommend immediate manual bypass opening and reduce HPS consumer loads by 10%.',
    ],
    report_text: `HPS LETDOWN VALVE FAILURE — IMPACT ASSESSMENT\n\nScenario: PRV between HPS (T52) and MPS (T54) fails in closed position.\n\nIMMEDIATE EFFECTS\nWith the primary letdown path blocked, MPS supply is reduced by approximately 18 T/h. The MPS header pressure drops from 16.5 bar toward 14.8 bar within 5 minutes. This triggers low-pressure alarms on 04-CCR and 02-NHT.\n\nMitigation options exist via two bypass routes — manual valve MV-5401 and the motorised bypass PRV-5402. Opening MV-5401 restores approximately 12 T/h within 90 seconds.\n\nSAFETY CONSIDERATIONS\nHPS header may see slight pressure rise (up to 41.5 bar) as the letdown demand disappears. This remains within safe operating range but should be monitored.`,
  },
  power_reduction: {
    impact_summary: { steam_delta_th: -12.0, power_delta_mw: -13.0, hps_pressure_simulated_bar: 40.3, demand_shortfall_th: 0, scenario_severity: 'medium' },
    key_findings: [
      'Power generation reduced to 52 MW — within acceptable minimum stable load limits.',
      'Steam extraction from turbines drops 12 T/h, slightly improving LPS header pressure.',
      'No demand shortfall expected — steam balance remains positive at all headers.',
      'Fuel gas consumption reduces by 0.37 MMSCFD — cost saving opportunity.',
      'Grid export capacity drops below contract minimum; notify grid operator 30 min in advance.',
    ],
    report_text: `POWER DEMAND REDUCTION — IMPACT ASSESSMENT\n\nScenario: Planned 20% reduction in power generation (from 65 MW to 52 MW).\n\nThis is a managed scenario with low system risk. The main considerations are contractual (grid export obligations) and thermal (maintaining boiler minimum firing rates).\n\nSTEAM SYSTEM EFFECTS\nTurbine extraction steam reduces by 12 T/h across LPS and MPS stages. This marginally increases header pressures — LPS from 4.2 to 4.4 bar — which is beneficial for downstream consumers.\n\nFUEL SAVINGS\nAt reduced load, estimated fuel gas saving of 0.37 MMSCFD corresponds to approximately $18,000 per day at current tariffs.\n\nRECOMMENDATIONS\nProceed with planned reduction. Notify grid operator. Monitor boiler flame stability at reduced firing rates.`,
  },
  max_demand: {
    impact_summary: { steam_delta_th: 45.0, power_delta_mw: 7.0, hps_pressure_simulated_bar: 39.2, demand_shortfall_th: 28.0, scenario_severity: 'high' },
    key_findings: [
      'Steam demand at 110% capacity reaches 495 T/h — exceeding current generation of 467 T/h.',
      'HPS header pressure projected to drop to 39.2 bar within 12 minutes.',
      'T56 and LPS headers show earliest shortfall risk — combined deficit 28 T/h.',
      'All three boilers must run at maximum continuous rating (MCR) simultaneously.',
      'Recommend pre-positioning standby HRSG and deferring any planned maintenance.',
    ],
    report_text: `PEAK DEMAND SCENARIO — IMPACT ASSESSMENT\n\nScenario: All process units operating at 110% of design capacity.\n\nAt peak demand, total steam consumption reaches approximately 495 T/h against a maximum generation capacity of 467 T/h (all boilers at MCR). This creates a structural shortfall of 28 T/h that cannot be resolved without additional generation.\n\nCRITICAL CONSTRAINTS\nBoilers are already operating near MCR. Any further demand increase or a single equipment trip in this scenario would result in rapid header collapse.\n\nMITIGATION OPTIONS\n1. Defer non-critical maintenance start-ups\n2. Activate standby HRSG (adds up to 200 T/h)\n3. Negotiate demand reduction with 33-CW and 41-IPA\n\nThis scenario is HIGH RISK and should trigger a formal management of change review before any planned peak demand event.`,
  },
  n2_compressor_trip: {
    impact_summary: { steam_delta_th: 0, power_delta_mw: -0.8, hps_pressure_simulated_bar: 40.5, demand_shortfall_th: 0, scenario_severity: 'medium' },
    key_findings: [
      'Nitrogen header pressure drops from 6.8 bar to 6.1 bar within 10 minutes.',
      'Remaining compressor N2 Generator B sustains 2,410 Nm³/h — 52% of demand.',
      'Backup cylinder supply activates automatically but limited to 4 hours autonomy.',
      'Non-critical N2 purging operations should be suspended immediately.',
      'No impact on steam or power systems. Recommend fast-start backup unit within 30 minutes.',
    ],
    report_text: `N₂ COMPRESSOR TRIP — IMPACT ASSESSMENT\n\nScenario: N2 Generator A (2,500 Nm³/h capacity) trips offline unexpectedly.\n\nThe nitrogen system has redundancy through N2 Generator B and a cylinder backup. However, combined remaining capacity (2,410 Nm³/h) is insufficient to meet peak demand of 4,820 Nm³/h.\n\nPRIORITY NITROGEN CONSUMERS\n1. Instrument purging (safety-critical) — maintain at all times\n2. Catalyst blanket (04-CCR) — reduce by 20% acceptable short-term\n3. Tank blanketing — reduce to minimum\n\nSteam and power systems are unaffected by this scenario.`,
  },
  fuel_gas_shortage: {
    impact_summary: { steam_delta_th: -98.0, power_delta_mw: -11.0, hps_pressure_simulated_bar: 38.8, demand_shortfall_th: 55.0, scenario_severity: 'high' },
    key_findings: [
      'Fuel gas supply drops 40% — boiler firing rate must be reduced proportionally.',
      'Steam generation capacity falls from 495 to 397 T/h against demand of 452 T/h.',
      'HPS header pressure projected to stabilise at 38.8 bar — just above alarm limit.',
      'Fuel oil backup firing can substitute up to 60% of fuel gas calorific demand.',
      'Immediate switch to dual-fuel firing recommended; notify fuel oil day tank team.',
    ],
    report_text: `FUEL GAS SHORTAGE — IMPACT ASSESSMENT\n\nScenario: Pipeline gas supply reduces by 40% (from 1.84 to 1.10 MMSCFD).\n\nThis is a medium-to-high severity scenario with a viable mitigation path via dual-fuel firing.\n\nSTEAM GENERATION IMPACT\nAt reduced fuel gas supply, boilers are constrained to approximately 60% of their thermal input rating on gas alone. Combined with fuel oil backup firing capability, effective generation capacity can be maintained at ~430 T/h — still below the 452 T/h demand, requiring 22 T/h of load shedding.\n\nFUEL OIL STRATEGY\nSwitch all three boilers to dual-fuel mode. Fuel oil consumption will increase by approximately 3.8 T/h. Confirm adequate fuel oil storage before committing to extended dual-fuel operation.\n\nDURATION MANAGEMENT\nIf shortage lasts >8 hours, review fuel oil tank inventory. At 74% (5,550 m³ available), autonomy is approximately 24 hours at increased firing rate.`,
  },
}

function runDemoSimulation(scenarioKey, scenarioName, designation) {
  const result = DEMO_RESULTS[scenarioKey]
  if (!result) return null
  return {
    ...result,
    id: Date.now(),
    scenario_name: scenarioName,
    scenario_type: scenarioKey,
    designation,
    created_at: new Date().toISOString(),
    dataset_version: 'demo-v1.0',
  }
}

export default function Simulation() {
  const [scenarios] = useState(DEMO_SCENARIOS)
  const [selected, setSelected] = useState('')
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const [viewSim, setViewSim] = useState(null)
  const { designation } = useStore()

  const runSim = () => {
    if (!selected) return
    setRunning(true); setResult(null); setViewSim(null)
    setTimeout(() => {
      const scenario = scenarios.find(s => s.key === selected)
      const res = runDemoSimulation(selected, scenario?.name || selected, designation)
      setResult(res)
      setHistory(prev => [res, ...prev].slice(0, 8))
      setRunning(false)
    }, 1800)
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
