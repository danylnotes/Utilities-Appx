import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import useStore from './store/useStore'
import Layout from './components/Layout/Layout'
import Login from './pages/Login'
import Overview from './pages/Overview'
import SteamManagement from './pages/SteamManagement'
import PowerManagement from './pages/PowerManagement'
import NetworkView from './pages/NetworkView'
import Consumption from './pages/Consumption'
import Trends from './pages/Trends'
import Alarms from './pages/Alarms'
import Simulation from './pages/Simulation'
import DataManagement from './pages/DataManagement'
import Utilities from './pages/Utilities'

function ProtectedRoute({ children }) {
  const sessionToken = useStore((s) => s.sessionToken)
  if (!sessionToken) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Overview />} />
          <Route path="steam" element={<SteamManagement />} />
          <Route path="power" element={<PowerManagement />} />
          <Route path="network" element={<NetworkView />} />
          <Route path="consumption" element={<Consumption />} />
          <Route path="trends" element={<Trends />} />
          <Route path="alarms" element={<Alarms />} />
          <Route path="simulation" element={<Simulation />} />
          <Route path="data" element={<DataManagement />} />
          <Route path="utilities" element={<Utilities />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
