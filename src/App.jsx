import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import Sidebar from './components/Sidebar'
import CommandPalette from './components/CommandPalette'
import Dashboard from './pages/Dashboard'
import Catalog from './pages/Catalog'
import Templates from './pages/Templates'
import ServiceDetail from './pages/ServiceDetail'
import Monitoring from './pages/Monitoring'
import Security from './pages/Security'
import Docs from './pages/Docs'
import FinOps from './pages/FinOps'

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setCommandOpen((prev) => !prev)
      }
      if (e.key === 'Escape') {
        setCommandOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <Router>
      <div className="flex h-screen overflow-hidden bg-background">
        <Toaster position="top-right" toastOptions={{ className: 'glass text-slate-200 border border-slate-800' }} />
        {/* Mobile Overlay */}
        {sidebarMobileOpen && (
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
            onClick={() => setSidebarMobileOpen(false)}
          />
        )}
        
        {/* Sidebar - Push model on desktop, Overlay on mobile */}
        <Sidebar 
          collapsed={sidebarCollapsed} 
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          mobileOpen={sidebarMobileOpen}
          onMobileClose={() => setSidebarMobileOpen(false)}
        />
        
        {/* Main Content */}
        <main className="flex-1 overflow-auto transition-all duration-300 min-w-0">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setSidebarMobileOpen(true)}
            className="md:hidden fixed top-4 left-4 z-30 p-2 rounded-lg glass border border-slate-800 hover:bg-slate-800/50 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/templates" element={<Templates />} />
            <Route path="/service/:id" element={<ServiceDetail />} />
            <Route path="/monitoring" element={<Monitoring />} />
            <Route path="/security" element={<Security />} />
            <Route path="/docs" element={<Docs />} />
            <Route path="/finops" element={<FinOps />} />
          </Routes>
        </main>
        <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
      </div>
    </Router>
  )
}

export default App
