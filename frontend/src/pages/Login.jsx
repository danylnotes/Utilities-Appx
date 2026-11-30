import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Flame, ChevronRight, Loader2, CheckCircle2 } from 'lucide-react'
import useStore from '../store/useStore'

const DESIGNATIONS = [
  'Operator', 'Utility Engineer', 'Energy Manager',
  'Maintenance Engineer', 'Plant Manager', 'Data Analyst', 'Administrator',
]

const DESIGNATION_ICONS = {
  'Operator':             '⚙️',
  'Utility Engineer':     '🔧',
  'Energy Manager':       '⚡',
  'Maintenance Engineer': '🛠️',
  'Plant Manager':        '🏭',
  'Data Analyst':         '📊',
  'Administrator':        '🔑',
}

export default function Login() {
  const [selected, setSelected] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { setSession, sessionToken } = useStore()

  useEffect(() => {
    if (sessionToken) navigate('/', { replace: true })
  }, [])

  const handleLogin = () => {
    if (!selected) { setError('Select a designation to continue.'); return }
    setLoading(true)
    setTimeout(() => {
      setSession('demo-token-' + Date.now(), selected)
      navigate('/', { replace: true })
    }, 400)
  }

  return (
    <div className="min-h-screen bg-surface flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex flex-col justify-between w-96 bg-sidebar p-10">
        <div>
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
              <Flame size={20} className="text-white" />
            </div>
            <div>
              <div className="text-white font-semibold text-sm">Utilities_Appx</div>
              <div className="text-[#888] text-xs">Energy Management System</div>
            </div>
          </div>
          <h2 className="text-white text-3xl font-bold leading-tight mb-4">
            Industrial energy<br />intelligence,<br />simplified.
          </h2>
          <p className="text-[#888] text-sm leading-relaxed">
            Monitor steam headers, power generation, distribution networks, and run scenario simulations — all in one place.
          </p>
        </div>
        <div className="space-y-3">
          {['Real-time steam balance monitoring', 'Power generation analytics', 'Scenario simulation engine', 'Live alarm management'].map(f => (
            <div key={f} className="flex items-center gap-2.5 text-[#aaa] text-sm">
              <CheckCircle2 size={14} className="text-accent flex-shrink-0" />
              {f}
            </div>
          ))}
        </div>
      </div>

      {/* Right login panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
              <Flame size={20} className="text-white" />
            </div>
            <div>
              <div className="text-txt font-semibold text-sm">Utilities_Appx</div>
              <div className="text-txt-3 text-xs">Energy Management System</div>
            </div>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-txt mb-1">Select your role</h1>
            <p className="text-txt-2 text-sm">No password required for trial access.</p>
          </div>

          <div className="mb-6">
            <label className="block text-xs font-medium text-txt-2 mb-1.5">Your role</label>
            <div className="relative">
              <select
                value={selected}
                onChange={e => setSelected(e.target.value)}
                className="w-full appearance-none px-4 py-3 rounded-xl border border-border bg-card text-txt text-sm font-medium focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all cursor-pointer"
              >
                <option value="" disabled>Select a designation…</option>
                {DESIGNATIONS.map(d => (
                  <option key={d} value={d}>{DESIGNATION_ICONS[d] || '👤'} {d}</option>
                ))}
              </select>
              <ChevronRight size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-txt-3 rotate-90 pointer-events-none" />
            </div>
          </div>

          {error && (
            <div className="mb-4 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          <button
            onClick={handleLogin}
            disabled={loading || !selected}
            className="w-full btn-primary flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : null}
            {loading ? 'Signing in…' : 'Access Dashboard'}
          </button>

          <div className="flex items-center justify-center gap-1.5 mt-6 text-xs text-txt-3">
            <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block" />
            System online · Trial mode · v1.0.0
          </div>
        </div>
      </div>
    </div>
  )
}
