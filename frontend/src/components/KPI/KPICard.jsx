import React from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'

const ICON_COLORS = {
  green:  { bg: '#f0fdf4', icon: '#16a34a' },
  red:    { bg: '#fef2f2', icon: '#dc2626' },
  orange: { bg: '#fff7ed', icon: '#ea580c' },
  blue:   { bg: '#eff6ff', icon: '#2563eb' },
  purple: { bg: '#faf5ff', icon: '#7c3aed' },
  amber:  { bg: '#fffbeb', icon: '#d97706' },
  teal:   { bg: '#f0fdfa', icon: '#0d9488' },
}

export default function KPICard({ title, value, unit = '', icon: Icon, color = 'green', trend, trendLabel, status = 'normal', spark }) {
  const c = ICON_COLORS[color] || ICON_COLORS.green
  const trendUp = trend > 0
  const trendNeutral = trend === undefined || trend === null

  return (
    <div className="card hover:shadow-card-hover transition-shadow fade-in flex flex-col gap-3">
      {/* Top row: icon + status dot */}
      <div className="flex items-start justify-between">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: c.bg }}
        >
          <Icon size={18} style={{ color: c.icon }} />
        </div>
        <span
          className={`w-2 h-2 rounded-full mt-1 flex-shrink-0 ${
            status === 'critical' ? 'bg-red-500 pulse-alarm'
            : status === 'warning' ? 'bg-amber-400'
            : 'bg-green-400'
          }`}
        />
      </div>

      {/* Value */}
      <div>
        <div className="text-xs text-txt-3 mb-1 font-medium">{title}</div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-bold text-txt leading-none tracking-tight">{value ?? '—'}</span>
          {unit && <span className="text-xs text-txt-3 font-medium">{unit}</span>}
        </div>
      </div>

      {/* Trend */}
      {!trendNeutral && (
        <div className="flex items-center gap-1.5">
          <span className={trendUp ? 'trend-up' : 'trend-down'}>
            {trendUp ? <TrendingUp size={10} className="inline mr-0.5" /> : <TrendingDown size={10} className="inline mr-0.5" />}
            {Math.abs(trend).toFixed(1)}%
          </span>
          {trendLabel && <span className="text-xs text-txt-3">{trendLabel}</span>}
        </div>
      )}

      {/* Sparkline */}
      {spark && (
        <svg viewBox="0 0 80 24" className="w-full h-6" preserveAspectRatio="none">
          <polyline
            points={spark.map((v, i) => {
              const max = Math.max(...spark), min = Math.min(...spark)
              const x = (i / (spark.length - 1)) * 80
              const y = 24 - ((v - min) / (max - min || 1)) * 20
              return `${x},${y}`
            }).join(' ')}
            fill="none"
            stroke={c.icon}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.7"
          />
        </svg>
      )}
    </div>
  )
}
