import React from 'react'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

export default function KPICard({ title, value, unit, icon: Icon, trend, trendLabel, color = 'blue', status }) {
  const colorMap = {
    blue:   'text-blue-400  bg-blue-900/30  border-blue-700/40',
    red:    'text-red-400   bg-red-900/30   border-red-700/40',
    orange: 'text-orange-400 bg-orange-900/30 border-orange-700/40',
    green:  'text-green-400 bg-green-900/30 border-green-700/40',
    yellow: 'text-yellow-400 bg-yellow-900/30 border-yellow-700/40',
    purple: 'text-purple-400 bg-purple-900/30 border-purple-700/40',
  }

  const statusColor = {
    normal:   'bg-green-500',
    warning:  'bg-yellow-500',
    critical: 'bg-red-500 pulse-alarm',
    offline:  'bg-gray-500',
  }

  return (
    <div className={`card border ${colorMap[color]} relative overflow-hidden`}>
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2 rounded-lg border ${colorMap[color]}`}>
          {Icon && <Icon size={18} />}
        </div>
        {status && (
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${statusColor[status] || 'bg-gray-500'}`} />
            <span className="text-xs text-slate-500 capitalize">{status}</span>
          </div>
        )}
      </div>

      <div className="mb-1">
        <span className="text-2xl font-bold text-slate-100 font-mono">{value}</span>
        {unit && <span className="text-sm text-slate-400 ml-1">{unit}</span>}
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-400">{title}</span>
        {trend !== undefined && (
          <span className={`flex items-center gap-1 text-xs font-mono ${
            trend > 0 ? 'text-green-400' : trend < 0 ? 'text-red-400' : 'text-slate-500'
          }`}>
            {trend > 0 ? <TrendingUp size={12} /> : trend < 0 ? <TrendingDown size={12} /> : <Minus size={12} />}
            {trendLabel || `${Math.abs(trend)}%`}
          </span>
        )}
      </div>

      {/* Decorative corner */}
      <div className="absolute top-0 right-0 w-16 h-16 opacity-5 rounded-full bg-current transform translate-x-4 -translate-y-4" />
    </div>
  )
}
