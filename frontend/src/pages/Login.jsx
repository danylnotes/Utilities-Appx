import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Flame, ChevronRight, Loader2 } from 'lucide-react'
import { auth } from '../api/client'
import useStore from '../store/useStore'

export default function Login() {
  const [designations, setDesignations] = useState([])
  const [selected, setSelected] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { setSession, loadSession } = useStore()

  useEffect(() => {
    if (loadSession()) navigate('/', { replace: true })
    auth.getDesignations().then(r => setDesignations(r.data.designations)).catch(() => {})
  }, [])

  const handleLogin = async () => {
    if (!selected) { setError('Please select a designation to continue.'); return }
    setLoading(true); setError('')
    try {
      const res = await auth.createSession(selected)
      setSession(res.data.session_token, res.data.designation)
      navigate('/', { replace: true })
    } catch (e) {
      setError('Failed to create session. Please try again.')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-ems-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600/20 border border-blue-700/40 rounded-2xl mb-4">
            <Flame size={32} className="text-blue-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">Utilities_Appx</h1>
          <p className="text-sm text-slate-400 mt-1">Energy Management System — Trial Access</p>
          <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-green-400 bg-green-900/20 border border-green-800/30 px-3 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
            System Online
          </div>
        </div>

        <div className="card border border-ems-border">
          <h2 className="text-sm font-semibold text-slate-300 mb-1">Select Your Designation</h2>
          <p className="text-xs text-slate-500 mb-4">No password required for trial access. Your designation is recorded for all actions.</p>

          <div className="space-y-2 mb-5">
            {designations.map(d => (
              <button
                key={d}
                onClick={() => setSelected(d)}
                className={`w-full text-left px-4 py-3 rounded-lg border transition-all text-sm ${
                  selected === d
                    ? 'border-blue-600 bg-blue-600/15 text-blue-300'
                    : 'border-ems-border bg-ems-muted/30 text-slate-300 hover:border-slate-500 hover:bg-ems-muted/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>{d}</span>
                  {selected === d && <ChevronRight size={16} className="text-blue-400" />}
                </div>
              </button>
            ))}
          </div>

          {error && <p className="text-xs text-red-400 mb-3">{error}</p>}

          <button
            onClick={handleLogin}
            disabled={loading || !selected}
            className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : null}
            {loading ? 'Signing in...' : 'Access Dashboard'}
          </button>
        </div>

        <p className="text-center text-xs text-slate-600 mt-6">
          Utilities_Appx v1.0.0 · Trial Mode · Role-based auth coming soon
        </p>
      </div>
    </div>
  )
}
