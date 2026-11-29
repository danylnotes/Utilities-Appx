import { create } from 'zustand'

const useStore = create((set) => ({
  designation: sessionStorage.getItem('ems_designation') || null,
  sessionToken: sessionStorage.getItem('ems_token') || null,
  alarmCount: 0,
  criticalCount: 0,
  kpi: null,
  lastDataTimestamp: null,

  setSession: (token, designation) => {
    sessionStorage.setItem('ems_token', token)
    sessionStorage.setItem('ems_designation', designation)
    set({ sessionToken: token, designation })
  },

  loadSession: () => {
    const token = sessionStorage.getItem('ems_token')
    const designation = sessionStorage.getItem('ems_designation')
    if (token && designation) {
      set({ sessionToken: token, designation })
      return true
    }
    return false
  },

  clearSession: () => {
    sessionStorage.removeItem('ems_token')
    sessionStorage.removeItem('ems_designation')
    set({ sessionToken: null, designation: null })
  },

  setAlarmCounts: (active, critical) => set({ alarmCount: active, criticalCount: critical }),
  setKPI: (kpi) => set({ kpi }),
  setLastDataTimestamp: (ts) => set({ lastDataTimestamp: ts }),
}))

export default useStore
