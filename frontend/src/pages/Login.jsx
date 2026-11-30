import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Flame, ChevronRight, Loader2, CheckCircle2 } from 'lucide-react'
import { auth } from '../api/client'
import useStore from '../store/useStore'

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
  const [designations, setDesignations] = useState([])
  const [selected, setSelected] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { setSession, sessionToken } = useStore()

  useEffect(() => {
    if (sessionToken) navigate('/', { replace: true })
    auth.getDesignations().then(r => setDesignations(r.data.designations)).catch(() => {})
  }, [])

  const handleLogin = async () => {
    if (!selected) { setError('Select a designation to continue.'); return }
    setLoading(true); setError('')
    try {
      const res = await auth.createSession(selected)
      setSession(res.data.session_token, res.data.designation)
      navigate('/', { replace: true })
    } catch {
      setError('Failed to create session. Please try again.')
    }
    setLoading(false)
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

          <div className="space-y-2 mb-6">
            {designations.map(d => (
              <button
                key={d}
                onClick={() => setSelected(d)}
                className={`w-full text-left px-4 py-3 rounded-xl border transition-all text-sm flex items-center justify-between group ${
                  selected === d
                    ? 'border-accent bg-accent-light text-accent'
                    : 'border-border bg-card text-txt hover:border-border-strong hover:shadow-card'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-base">{DESIGNATION_ICONS[d] || '👤'}</span>
                  <span className="font-medium">{d}</span>
                </div>
                {selected === d
                  ? <CheckCircle2 size={16} className="text-accent" />
                  : <ChevronRight size={15} className="text-txt-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                }
              </button>
            ))}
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
