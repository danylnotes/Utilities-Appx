import React, { useState } from 'react'

const HEADER_COLORS = { HPS: '#dc2626', MPS: '#ea580c', LPS: '#16a34a', T56: '#7c3aed' }

const GEN_NODES = [
  { id: '37-HRSG',   label: '37-HRSG',  x: 60,  y: 20,  flow: 196.5, type: 'hrsg' },
  { id: '36-B-001A', label: 'Boiler A', x: 160, y: 20,  flow: 164.0, type: 'boiler' },
  { id: '36-B-001B', label: 'Boiler B', x: 240, y: 20,  flow: 164.0, type: 'boiler' },
  { id: '36-B-001C', label: 'Boiler C', x: 320, y: 20,  flow: 167.0, type: 'boiler' },
]

const HPS_CONS = [
  { id: '33-CW',   label: '33-CW',   flow: 66.6, x: 30  },
  { id: '41-IPA',  label: '41-IPA',  flow: 53.0, x: 90  },
  { id: '06-DHT',  label: '06-DHT',  flow: 20.7, x: 150 },
  { id: '01-CDU',  label: '01-CDU',  flow: 2.3,  x: 210 },
  { id: '02-NHT',  label: '02-NHT',  flow: 25.2, x: 270 },
  { id: '03-ISOM', label: '03-ISOM', flow: 5.9,  x: 330 },
  { id: '52-Tank', label: '52-Tank', flow: 38.2, x: 390 },
  { id: '07-VGO',  label: '07-VGO',  flow: 24.4, x: 450 },
  { id: '09-PNU',  label: '09-PNU',  flow: 22.3, x: 510 },
  { id: 'SRU',     label: 'SRU',     flow: 24.6, x: 570 },
  { id: '10-ABU',  label: '10-ABU',  flow: 2.5,  x: 630 },
  { id: '53-ASL',  label: '53-ASL',  flow: 0.4,  x: 690 },
]
const MPS_CONS = [
  { id: '37-PGU',   label: '37-PGU',   flow: 9.4,  x: 30  },
  { id: '35-CCT',   label: '35-CCT',   flow: 9.4,  x: 110 },
  { id: '44-RFU',   label: '44-RFU',   flow: 0.0,  x: 190 },
  { id: '05-KHT',   label: '05-KHT',   flow: 8.0,  x: 270 },
  { id: '01-CDU-M', label: '01-CDU',   flow: 26.9, x: 350 },
  { id: '04-CCR',   label: '04-CCR',   flow: 58.5, x: 430 },
  { id: '02-NHT-M', label: '02-NHT',   flow: 46.9, x: 510 },
  { id: '03-ISOM-M',label: '03-ISOM',  flow: 33.6, x: 590 },
  { id: '50-FLARE', label: '50-FLARE', flow: 2.6,  x: 670 },
]
const LPS_CONS = [
  { id: '36-SGU',   label: '36-SGU',  flow: 116.5, x: 60  },
  { id: '33-CW-L',  label: '33-CW',   flow: 69.9,  x: 160 },
  { id: '09-PNU-L', label: '09-PNU',  flow: 7.9,   x: 260 },
  { id: '11-LPG',   label: '11-LPG',  flow: 13.1,  x: 360 },
]
const T56_CONS = [
  { id: '16-ARU',  label: '16-ARU',  flow: 72.6, x: 30  },
  { id: '17-SWS',  label: '17-SWS',  flow: 26.3, x: 120 },
  { id: 'SRU-56',  label: 'SRU',     flow: 7.4,  x: 210 },
  { id: '54-SSB',  label: '54-SSB',  flow: 39.0, x: 300 },
  { id: '52-Tk56', label: '52-Tank', flow: 32.0, x: 390 },
  { id: '61-HFO',  label: '61-HFO',  flow: 20.9, x: 480 },
  { id: '51-WWT',  label: '51-WWT',  flow: 0.1,  x: 570 },
]

const HEADER_Y = { HPS: 90, MPS: 200, LPS: 310, T56: 420 }
const SVG_W = 800
const SVG_H = 530

function NodeBox({ x, y, label, flow, color, alarm, onClick }) {
  return (
    <g onClick={onClick} style={{ cursor: 'pointer' }}>
      <rect
        x={x - 28} y={y - 12} width={56} height={24} rx={5}
        fill={alarm ? '#fef2f2' : '#ffffff'}
        stroke={alarm ? '#dc2626' : color}
        strokeWidth={alarm ? 1.5 : 1}
      />
      <text x={x} y={y + 2} textAnchor="middle" fontSize={8} fill={alarm ? '#dc2626' : '#374151'} fontFamily="monospace" fontWeight="600">
        {label}
      </text>
      <text x={x} y={y + 12} textAnchor="middle" fontSize={7} fill={color} fontFamily="monospace">
        {flow != null ? `${typeof flow === 'number' ? flow.toFixed(1) : flow} T/h` : '---'}
      </text>
      {alarm && (
        <circle cx={x + 26} cy={y - 10} r={4} fill="#dc2626">
          <animate attributeName="opacity" values="1;0.3;1" dur="1.5s" repeatCount="indefinite" />
        </circle>
      )}
    </g>
  )
}

function FlowLine({ x1, y1, x2, y2, color, dashed }) {
  return (
    <line
      x1={x1} y1={y1} x2={x2} y2={y2}
      stroke={color}
      strokeWidth={dashed ? 1 : 1.5}
      strokeDasharray={dashed ? '4 4' : 'none'}
      opacity={0.5}
    />
  )
}

export default function NetworkDiagram({ networkStatus }) {
  const [tooltip, setTooltip] = useState(null)

  const alarmSet = new Set(
    (networkStatus?.nodes || []).filter(n => n.alarm_count > 0).map(n => n.asset_id)
  )
  const statusMap = {}
  ;(networkStatus?.nodes || []).forEach(n => { statusMap[n.asset_id] = n })

  const renderHeader = (label, y, color) => (
    <g key={label}>
      <rect x={0} y={y - 12} width={SVG_W} height={22} rx={5}
        fill={color + '12'} stroke={color} strokeWidth={1} opacity={0.9}
      />
      <text x={8} y={y + 4} fontSize={9} fill={color} fontWeight="700" fontFamily="monospace">
        {label}
      </text>
    </g>
  )

  const renderConsumers = (consumers, headerY, color) =>
    consumers.map(c => {
      const liveData = statusMap[c.id]
      const liveFlow = liveData?.current_flow_th ?? c.flow
      return (
        <g key={c.id}>
          <FlowLine x1={c.x} y1={headerY + 10} x2={c.x} y2={headerY + 35} color={color} />
          <NodeBox
            x={c.x} y={headerY + 50}
            label={c.label} flow={liveFlow}
            color={color} alarm={alarmSet.has(c.id)}
            onClick={() => setTooltip({ ...c, liveData, header: color })}
          />
        </g>
      )
    })

  return (
    <div className="relative w-full overflow-x-auto">
      <svg width={SVG_W} height={SVG_H} style={{ background: 'transparent' }}>
        {/* Generator nodes */}
        {GEN_NODES.map(g => (
          <g key={g.id}>
            <rect x={g.x - 32} y={g.y} width={64} height={28} rx={5}
              fill="#eff6ff" stroke="#2563eb" strokeWidth={1.5}
            />
            <text x={g.x} y={g.y + 11} textAnchor="middle" fontSize={8} fill="#1d4ed8" fontFamily="monospace" fontWeight="600">
              {g.label}
            </text>
            <text x={g.x} y={g.y + 22} textAnchor="middle" fontSize={7} fill="#2563eb" fontFamily="monospace">
              {g.flow} T/h
            </text>
            <FlowLine x1={g.x} y1={g.y + 28} x2={g.x} y2={HEADER_Y.HPS - 12} color={HEADER_COLORS.HPS} />
          </g>
        ))}

        {renderHeader('HPS — High Pressure Steam  T52  ~40.5 bar', HEADER_Y.HPS, HEADER_COLORS.HPS)}
        {renderConsumers(HPS_CONS, HEADER_Y.HPS, HEADER_COLORS.HPS)}

        <FlowLine x1={748} y1={HEADER_Y.HPS + 10} x2={748} y2={HEADER_Y.MPS - 12} color={HEADER_COLORS.MPS} dashed />
        <text x={752} y={(HEADER_Y.HPS + HEADER_Y.MPS) / 2} fontSize={8} fill={HEADER_COLORS.MPS} fontFamily="monospace" opacity={0.8}>PRV</text>

        {renderHeader('MPS — Medium Pressure Steam  T54  ~16.5 bar', HEADER_Y.MPS, HEADER_COLORS.MPS)}
        {renderConsumers(MPS_CONS, HEADER_Y.MPS, HEADER_COLORS.MPS)}

        <FlowLine x1={748} y1={HEADER_Y.MPS + 10} x2={748} y2={HEADER_Y.LPS - 12} color={HEADER_COLORS.LPS} dashed />
        <text x={752} y={(HEADER_Y.MPS + HEADER_Y.LPS) / 2} fontSize={8} fill={HEADER_COLORS.LPS} fontFamily="monospace" opacity={0.8}>PRV</text>

        {renderHeader('LPS — Low Pressure Steam  T55  ~4.2 bar', HEADER_Y.LPS, HEADER_COLORS.LPS)}
        {renderConsumers(LPS_CONS, HEADER_Y.LPS, HEADER_COLORS.LPS)}

        <FlowLine x1={748} y1={HEADER_Y.LPS + 10} x2={748} y2={HEADER_Y.T56 - 12} color={HEADER_COLORS.T56} dashed />
        <text x={752} y={(HEADER_Y.LPS + HEADER_Y.T56) / 2} fontSize={8} fill={HEADER_COLORS.T56} fontFamily="monospace" opacity={0.8}>PRV</text>

        {renderHeader('T56 — Atmospheric Steam  ~2.0 bar', HEADER_Y.T56, HEADER_COLORS.T56)}
        {renderConsumers(T56_CONS, HEADER_Y.T56, HEADER_COLORS.T56)}

        {/* Legend */}
        <g transform="translate(10, 500)">
          {[['Generation', '#2563eb'], ['HPS Consumer', HEADER_COLORS.HPS], ['MPS Consumer', HEADER_COLORS.MPS], ['LPS Consumer', HEADER_COLORS.LPS], ['T56 Consumer', HEADER_COLORS.T56]].map(([label, color], i) => (
            <g key={label} transform={`translate(${i * 150}, 0)`}>
              <circle cx={6} cy={6} r={4} fill={color} />
              <text x={14} y={10} fontSize={8} fill="#6b6b6b" fontFamily="monospace">{label}</text>
            </g>
          ))}
        </g>
      </svg>

      {/* Node tooltip */}
      {tooltip && (
        <div
          className="fixed z-50 bg-card border border-border rounded-xl p-4 shadow-dropdown text-xs"
          style={{ top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="font-bold text-txt text-sm">{tooltip.label}</span>
            <button
              onClick={() => setTooltip(null)}
              className="w-6 h-6 rounded-lg bg-surface hover:bg-border text-txt-3 hover:text-txt flex items-center justify-center transition-colors ml-4"
            >✕</button>
          </div>
          <div className="space-y-1.5 text-txt-2">
            <div className="flex justify-between gap-6">
              <span className="text-txt-3">Flow</span>
              <span className="font-mono font-semibold text-txt">{typeof tooltip.flow === 'number' ? tooltip.flow.toFixed(1) : tooltip.flow} T/h</span>
            </div>
            {tooltip.liveData?.current_pressure_bar && (
              <div className="flex justify-between gap-6">
                <span className="text-txt-3">Pressure</span>
                <span className="font-mono font-semibold text-txt">{tooltip.liveData.current_pressure_bar} bar</span>
              </div>
            )}
            {tooltip.liveData?.alarm_count > 0 && (
              <div className="flex items-center gap-1.5 mt-2 text-red-600 font-semibold">
                <span>⚠</span>
                <span>{tooltip.liveData.alarm_count} active alarm(s)</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
