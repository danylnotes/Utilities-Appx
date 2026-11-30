import React, { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'

export default function Layout() {
  const [activeTab, setActiveTab] = useState(0)
  const location = useLocation()

  // Reset active tab on route change
  React.useEffect(() => { setActiveTab(0) }, [location.pathname])

  return (
    <div className="flex h-screen overflow-hidden bg-surface">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Header activeTab={activeTab} onTabChange={setActiveTab} />
        <main className="flex-1 overflow-auto p-5 lg:p-6 fade-in">
          <Outlet context={{ activeTab }} />
        </main>
      </div>
    </div>
  )
}
